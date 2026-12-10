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

test('shares the first player buzzer and keeps the answer private until reveal', async (t) => {
  const gameServer = createGameServer();
  await new Promise((resolve) => gameServer.server.listen(0, '127.0.0.1', resolve));
  const address = gameServer.server.address();
  const pageResponse = await fetch(`http://127.0.0.1:${address.port}/`);
  assert.equal(pageResponse.status, 200);
  assert.match(await pageResponse.text(), /Quiznacht — Jeopardy Host/);
  const host = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  const playerOne = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  const playerTwo = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  t.after(async () => {
    for (const socket of [host, playerOne, playerTwo]) {
      if (socket.readyState === WebSocket.OPEN) socket.close();
    }
    await new Promise((resolve) => gameServer.webSocketServer.close(resolve));
    await new Promise((resolve) => gameServer.server.close(resolve));
  });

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
    players: [firstPlayer, secondPlayer],
    activePlayerId: '',
    currentQuestion: { id: 'general-100', category: 'Allgemeinwissen', points: 100, prompt: 'Hauptstadt von Frankreich?', answer: 'Paris' },
    completedQuestionIds: [],
    buzzedPlayerIds: [],
    buzzerIsOpen: true,
    canAnswer: false,
    publicAnswerVisible: false,
  };
  const privateState = receive(playerOne, 'state', (message) => message.state.currentQuestion?.id === 'general-100');
  host.send(JSON.stringify({ type: 'sync', state: questionState }));
  const deliveredState = await privateState;
  assert.equal(deliveredState.state.currentQuestion.answer, undefined);

  const wonAtHost = receive(host, 'buzzer-won');
  const playerOneState = receive(playerOne, 'state', (message) => [firstPlayer.id, secondPlayer.id].includes(message.state.activePlayerId));
  const playerTwoState = receive(playerTwo, 'state', (message) => [firstPlayer.id, secondPlayer.id].includes(message.state.activePlayerId));
  playerOne.send(JSON.stringify({ type: 'buzz' }));
  playerTwo.send(JSON.stringify({ type: 'buzz' }));
  const winnerId = (await wonAtHost).playerId;
  assert.ok([firstPlayer.id, secondPlayer.id].includes(winnerId));
  assert.deepEqual(gameServer.rooms.get(roomId).state.buzzedPlayerIds, [winnerId]);
  assert.equal((await playerOneState).state.activePlayerId, winnerId);
  assert.equal((await playerTwoState).state.buzzerIsOpen, false);

  const revealState = receive(playerOne, 'state', (message) => message.state.publicAnswerVisible);
  host.send(JSON.stringify({
    type: 'sync',
    state: { ...questionState, activePlayerId: winnerId, buzzerIsOpen: false, canAnswer: true, buzzedPlayerIds: [winnerId], publicAnswerVisible: true },
  }));
  assert.equal((await revealState).state.currentQuestion.answer, 'Paris');
});