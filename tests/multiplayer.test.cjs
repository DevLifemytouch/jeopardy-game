const assert = require('node:assert/strict');
const test = require('node:test');
const WebSocket = require('ws');
const { createGameServer } = require('../server.cjs');

function receive(socket, expectedType, predicate = () => true) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Timed out waiting for ${expectedType}`)), 2000);
    const onMessage = (raw) => {
      const message = JSON.parse(raw.toString());
      if (message.type !== expectedType || !predicate(message)) return;
      clearTimeout(timeout);
      socket.off('message', onMessage);
      resolve(message);
    };
    socket.on('message', onMessage);
  });
}

test('assigns the question before opening the buzzer and keeps the answer private until reveal', async (t) => {
  const gameServer = createGameServer();
  const sockets = [];
  await new Promise((resolve) => gameServer.server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    for (const socket of sockets) {
      if (socket.readyState === WebSocket.OPEN) socket.close();
    }
    await new Promise((resolve) => gameServer.webSocketServer.close(resolve));
    await new Promise((resolve) => gameServer.server.close(resolve));
  });
  const address = gameServer.server.address();
  const pageResponse = await fetch(`http://127.0.0.1:${address.port}/`);
  assert.equal(pageResponse.status, 200);
  assert.match(await pageResponse.text(), /Quiznacht — Spielauswahl/);
  const catalogResponse = await fetch(`http://127.0.0.1:${address.port}/questions.json`);
  assert.equal(catalogResponse.status, 200);
  assert.match(catalogResponse.headers.get('content-type'), /application\/json/);
  assert.equal((await catalogResponse.json()).questions.length, 48);
  const host = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  const playerOne = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  const playerTwo = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  sockets.push(host, playerOne, playerTwo);

  await Promise.all([host, playerOne, playerTwo].map((socket) => new Promise((resolve) => socket.once('open', resolve))));
  const created = receive(host, 'room-created');
  host.send(JSON.stringify({ type: 'create-room' }));
  const { roomId } = await created;

  const joinedOne = receive(playerOne, 'room-joined');
  const hostSawOne = receive(host, 'player-joined');
  playerOne.send(JSON.stringify({ type: 'join-room', roomId, name: 'Ada' }));
  const firstPlayer = (await joinedOne).player;
  assert.equal((await hostSawOne).player.id, firstPlayer.id);

  const joinedTwo = receive(playerTwo, 'room-joined');
  const hostSawTwo = receive(host, 'player-joined');
  playerTwo.send(JSON.stringify({ type: 'join-room', roomId, name: 'Grace' }));
  const secondPlayer = (await joinedTwo).player;
  assert.equal((await hostSawTwo).player.id, secondPlayer.id);

  const questionState = {
    players: [{ ...firstPlayer, score: 200 }, secondPlayer],
    activePlayerId: firstPlayer.id,
    currentQuestion: { id: 'general-2-200', category: 'Allgemeinwissen', points: 200, prompt: 'Hauptstadt von Frankreich?', answer: 'Paris' },
    currentBoard: 2,
    completedQuestionIds: ['gaming-100'],
    buzzedPlayerIds: [],
    buzzerIsOpen: false,
    canAnswer: true,
    publicAnswerVisible: false,
    timerDuration: 30,
    timerRemaining: 21,
    timerRunning: true,
  };
  const privateState = receive(playerOne, 'state', (message) => message.state.currentQuestion?.id === 'general-2-200');
  host.send(JSON.stringify({ type: 'sync', state: questionState }));
  const deliveredState = await privateState;
  assert.equal(deliveredState.state.currentQuestion.answer, undefined);
  assert.equal(deliveredState.state.currentBoard, 2);
  assert.equal(deliveredState.state.activePlayerId, firstPlayer.id);
  assert.equal(deliveredState.state.buzzerIsOpen, false);
  assert.equal(deliveredState.state.canAnswer, true);
  assert.equal(deliveredState.state.timerDuration, 30);
  assert.equal(deliveredState.state.timerRemaining, 21);
  assert.equal(deliveredState.state.timerRunning, true);
  assert.deepEqual(deliveredState.state.completedQuestionIds, ['gaming-100']);
  assert.equal(deliveredState.state.players.find((player) => player.id === firstPlayer.id).score, 200);

  const prematureBuzzRejected = receive(playerTwo, 'buzz-rejected');
  playerTwo.send(JSON.stringify({ type: 'buzz' }));
  await prematureBuzzRejected;

  const playerOneSeesBuzzer = receive(playerOne, 'state', (message) => message.state.buzzerIsOpen);
  const playerTwoSeesBuzzer = receive(playerTwo, 'state', (message) => message.state.buzzerIsOpen);
  host.send(JSON.stringify({
    type: 'sync',
    state: {
      ...questionState,
      players: [{ ...firstPlayer, score: 150 }, secondPlayer],
      buzzedPlayerIds: [firstPlayer.id],
      buzzerIsOpen: true,
      canAnswer: false,
    },
  }));
  await Promise.all([playerOneSeesBuzzer, playerTwoSeesBuzzer]);

  const wonAtHost = receive(host, 'buzzer-won');
  const playerOneState = receive(playerOne, 'state', (message) => message.state.activePlayerId === secondPlayer.id);
  const playerTwoState = receive(playerTwo, 'state', (message) => message.state.activePlayerId === secondPlayer.id);
  playerTwo.send(JSON.stringify({ type: 'buzz' }));
  const winnerId = (await wonAtHost).playerId;
  assert.ok([firstPlayer.id, secondPlayer.id].includes(winnerId));
  assert.deepEqual(gameServer.rooms.get(roomId).state.buzzedPlayerIds, [firstPlayer.id, winnerId]);
  assert.equal((await playerOneState).state.activePlayerId, winnerId);
  assert.equal((await playerTwoState).state.buzzerIsOpen, false);

  const revealState = receive(playerOne, 'state', (message) => message.state.publicAnswerVisible);
  host.send(JSON.stringify({
    type: 'sync',
    state: { ...questionState, activePlayerId: winnerId, buzzerIsOpen: false, canAnswer: true, buzzedPlayerIds: [winnerId], publicAnswerVisible: true },
  }));
  assert.equal((await revealState).state.currentQuestion.answer, 'Paris');
});