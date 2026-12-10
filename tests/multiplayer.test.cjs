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
  await new Promise((resolve) => gameServer.server.listen(0, '127.0.0.1', resolve));
  const address = gameServer.server.address();
  const pageResponse = await fetch(`http://127.0.0.1:${address.port}/`);
  assert.equal(pageResponse.status, 200);
  assert.match(await pageResponse.text(), /Quiznacht — Spielauswahl/);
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
    players: [{ ...firstPlayer, score: 200 }, secondPlayer],
    activePlayerId: firstPlayer.id,
    currentQuestion: { id: 'general-2-200', category: 'Allgemeinwissen', points: 200, prompt: 'Hauptstadt von Frankreich?', answer: 'Paris' },
    currentBoard: 2,
    boardSetId: 'quizmix-3',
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
  assert.equal(deliveredState.state.boardSetId, 'quizmix-3');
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

test('only assigned ChatDuell team members can use the buzzer', async (t) => {
  const gameServer = createGameServer();
  await new Promise((resolve) => gameServer.server.listen(0, '127.0.0.1', resolve));
  const address = gameServer.server.address();
  const host = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  const redPlayer = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  const bluePlayer = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  const unassignedPlayer = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
  const sockets = [host, redPlayer, bluePlayer, unassignedPlayer];
  t.after(async () => {
    for (const socket of sockets) {
      if (socket.readyState === WebSocket.OPEN) socket.close();
    }
    await new Promise((resolve) => gameServer.webSocketServer.close(resolve));
    await new Promise((resolve) => gameServer.server.close(resolve));
  });

  await Promise.all(sockets.map((socket) => new Promise((resolve) => socket.once('open', resolve))));
  const created = receive(host, 'room-created');
  host.send(JSON.stringify({ type: 'create-room' }));
  const { roomId } = await created;
  const players = [];
  for (const [socket, name] of [[redPlayer, 'Ada'], [bluePlayer, 'Linus'], [unassignedPlayer, 'Grace']]) {
    const joined = receive(socket, 'room-joined');
    socket.send(JSON.stringify({ type: 'join-room', roomId, name }));
    players.push((await joined).player);
  }

  const hiddenAnswers = receive(redPlayer, 'state', (message) => message.state.gameMode === 'chatduell');
  host.send(JSON.stringify({
    type: 'sync',
    state: {
      gameMode: 'chatduell',
      players,
      currentQuestion: { id: 'orange', category: 'ChatDuell', points: 100, prompt: 'Nenne etwas Orangenes.' },
      currentBoard: 1,
      completedQuestionIds: [],
      buzzedPlayerIds: [],
      activePlayerId: '',
      buzzerIsOpen: true,
      canAnswer: false,
      publicAnswerVisible: false,
      timerDuration: 30,
      timerRemaining: 30,
      timerRunning: false,
      chatDuell: {
        phase: 'initial-buzz',
        question: { id: 'orange', prompt: 'Nenne etwas Orangenes.', answers: [{ id: 'orange-answer', text: 'Orange', points: 36 }] },
        teamAssignments: { [players[0].id]: 'red', [players[1].id]: 'blue' },
        allowedTeam: null,
        scores: { red: 0, blue: 0 },
        teamMembers: { red: ['Ada'], blue: ['Linus'] },
        activeTeam: null,
        activePlayerName: '',
        controlTeam: null,
        stealTeam: null,
        firstTeam: null,
        roundWinner: null,
        strikes: 0,
        revealedAnswerIds: [],
        revealedAnswerTeams: {},
        usedQuestionIds: ['orange'],
      },
    },
  }));
  const redState = await hiddenAnswers;
  assert.equal(Object.hasOwn(redState.state.chatDuell.question.answers[0], 'text'), false);

  const rejected = receive(unassignedPlayer, 'buzz-rejected');
  unassignedPlayer.send(JSON.stringify({ type: 'buzz' }));
  await rejected;
  const won = receive(host, 'buzzer-won');
  redPlayer.send(JSON.stringify({ type: 'buzz' }));
  assert.equal((await won).playerId, players[0].id);

  const challengeState = receive(bluePlayer, 'state', (message) => message.state.chatDuell?.phase === 'challenge-answer');
  const redRejected = receive(redPlayer, 'buzz-rejected');
  const blueRejected = receive(bluePlayer, 'buzz-rejected');
  const currentState = gameServer.rooms.get(roomId).state;
  host.send(JSON.stringify({
    type: 'sync',
    state: {
      ...currentState,
      buzzerIsOpen: false,
      buzzedPlayerIds: [],
      canAnswer: false,
      chatDuell: {
        ...currentState.chatDuell,
        phase: 'challenge-answer',
        allowedTeam: null,
        revealedAnswerIds: ['orange-answer'],
        revealedAnswerTeams: { 'orange-answer': 'red', invalid: 'green' },
      },
    },
  }));
  const challengeStateMessage = await challengeState;
  assert.deepEqual({ ...challengeStateMessage.state.chatDuell.revealedAnswerTeams }, { 'orange-answer': 'red' });
  redPlayer.send(JSON.stringify({ type: 'buzz' }));
  await redRejected;
  bluePlayer.send(JSON.stringify({ type: 'buzz' }));
  await blueRejected;
});