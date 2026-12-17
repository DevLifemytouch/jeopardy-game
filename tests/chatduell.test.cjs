const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '../dist/chatduell.js'), 'utf8');
const context = {};
vm.runInNewContext(`${source}\nglobalThis.ChatDuellGameForTests = ChatDuellGame;`, context);
const ChatDuellGameForTests = context.ChatDuellGameForTests;

test('provides percentage boards that total 100 points and accepts two named players per team', () => {
  const game = new ChatDuellGameForTests();
  assert.ok(game.questions.every((question) => question.answers.length === 6));
  assert.ok(game.questions.every((question) => question.answers.reduce((sum, answer) => sum + answer.points, 0) === 100));

  game.setTeamMembers(['Ada', 'Grace'], ['Linus', 'Margaret']);
  assert.deepEqual(Array.from(game.teamMembers.red), ['Ada', 'Grace']);
  assert.deepEqual(Array.from(game.teamMembers.blue), ['Linus', 'Margaret']);
  assert.equal(game.startRound('orange'), true);
  assert.equal(game.startRound('orange'), false);
  assert.equal(game.phase, 'initial-buzz');
});

test('adds custom survey questions only when answers are distinct and percentages total 100', () => {
  const game = new ChatDuellGameForTests();
  const answers = [
    { text: 'Apfel', points: 40 },
    { text: 'Birne', points: 25 },
    { text: 'Banane', points: 20 },
    { text: 'Traube', points: 10 },
    { text: 'Pflaume', points: 3 },
    { text: 'Kirsche', points: 2 },
  ];

  assert.equal(game.addQuestion('Nenne eine Frucht.', answers), true);
  assert.equal(game.questions.at(-1).prompt, 'Nenne eine Frucht.');
  assert.equal(game.questions.at(-1).answers.reduce((sum, answer) => sum + answer.points, 0), 100);
  const fiveAnswers = [...answers.slice(0, 4), { ...answers[4], points: 5 }];
  assert.equal(game.addQuestion('Zu wenige Antworten', fiveAnswers), false);
  assert.equal(game.addQuestion('Ungültig', answers.map((answer) => ({ ...answer, points: 10 }))), false);
  assert.equal(game.addQuestion('Doppelt', answers.map((answer) => ({ ...answer, text: 'Frucht' }))), false);
});

test('automatically gives the challenge to the other team and control to the higher-ranked answer', () => {
  const game = new ChatDuellGameForTests();
  game.startRound('orange');

  assert.equal(game.buzz('red'), true);
  assert.equal(game.activePlayerName, 'Rot 1');
  assert.equal(game.submitAnswer('carrot'), true);
  assert.equal(game.buzz('red'), false);
  assert.equal(game.phase, 'challenge-answer');
  assert.equal(game.activeTeam, 'blue');
  assert.equal(game.activePlayerName, 'Blau 1');
  assert.equal(game.buzz('blue'), false);
  assert.equal(game.submitAnswer('orange-fruit'), true);
  assert.equal(game.controlTeam, 'blue');
  assert.equal(game.phase, 'control');
  assert.deepEqual(Array.from(game.revealedAnswerIds), ['carrot', 'orange-fruit']);
});

test('gives immediate control after the top answer and records which team revealed each answer', () => {
  const game = new ChatDuellGameForTests();
  game.startRound('orange');

  game.buzz('red');
  game.submitAnswer('orange-fruit');

  assert.equal(game.phase, 'control');
  assert.equal(game.controlTeam, 'red');
  assert.equal(game.buzz('blue'), false);
  assert.equal(game.revealedAnswerTeams['orange-fruit'], 'red');

  game.submitAnswer('carrot');
  assert.equal(game.revealedAnswerTeams.carrot, 'red');
});

test('colors the opening and challenge answers by the team that said them', () => {
  const game = new ChatDuellGameForTests();
  game.startRound('orange');

  game.buzz('red');
  game.submitAnswer('carrot');
  game.submitAnswer('orange-fruit');

  assert.equal(game.controlTeam, 'blue');
  assert.equal(game.revealedAnswerTeams.carrot, 'red');
  assert.equal(game.revealedAnswerTeams['orange-fruit'], 'blue');
});

test('tracks the individual buzzer winner and rotates to their teammate after a miss', () => {
  const game = new ChatDuellGameForTests();
  game.setTeamMembers(['Ada', 'Grace'], ['Linus', 'Margaret']);
  game.startRound('orange');

  assert.equal(game.buzz('red', 'Grace'), true);
  assert.equal(game.activePlayerName, 'Grace');
  game.submitAnswer('carrot');
  assert.equal(game.activePlayerName, 'Linus');
  game.submitAnswer('orange-fruit');
  assert.equal(game.activePlayerName, 'Linus');
  game.submitAnswer(null);
  assert.equal(game.activePlayerName, 'Margaret');
});

test('rotates teammates after three misses and awards revealed points to a successful steal', () => {
  const game = new ChatDuellGameForTests();
  game.startRound('orange');
  game.buzz('blue');
  game.submitAnswer('carrot');
  game.submitAnswer('orange-fruit');
  assert.equal(game.controlTeam, 'red');

  game.submitAnswer(null);
  assert.equal(game.activePlayerName, 'Rot 2');
  game.submitAnswer(null);
  assert.equal(game.activePlayerName, 'Rot 1');
  game.submitAnswer(null);
  assert.equal(game.phase, 'steal');
  assert.equal(game.stealTeam, 'blue');
  game.submitAnswer('pumpkin');

  assert.equal(game.roundWinner, 'blue');
  assert.equal(game.revealedAnswerTeams.pumpkin, 'blue');
  assert.equal(game.scores.blue, 78);
  assert.equal(game.scores.red, 0);
  assert.equal(game.phase, 'round-over');
});

test('returns control to the first team when the automatic challenge fails', () => {
  const game = new ChatDuellGameForTests();
  game.startRound('orange');
  game.buzz('red');
  game.submitAnswer('pumpkin');
  assert.equal(game.phase, 'challenge-answer');
  game.submitAnswer('carrot');

  assert.equal(game.phase, 'control');
  assert.equal(game.controlTeam, 'red');
  assert.equal(game.activeTeam, 'red');
  assert.equal(game.activePlayerName, 'Rot 1');
  assert.equal(game.roundWinner, null);
  assert.equal(game.scores.blue, 0);
});

test('awards revealed points to the controlling team when the steal misses', () => {
  const game = new ChatDuellGameForTests();
  game.startRound('orange');
  game.buzz('red');
  game.submitAnswer('carrot');
  game.submitAnswer('orange-fruit');
  assert.equal(game.controlTeam, 'blue');

  game.submitAnswer(null);
  game.submitAnswer(null);
  game.submitAnswer(null);
  assert.equal(game.phase, 'steal');
  game.submitAnswer(null);

  assert.equal(game.roundWinner, 'blue');
  assert.equal(game.scores.blue, 53);
  assert.equal(game.scores.red, 0);
});

test('ends without a winner if neither team names an answer during the showdown', () => {
  const game = new ChatDuellGameForTests();
  game.startRound('orange');
  game.buzz('red');
  game.submitAnswer(null);
  game.submitAnswer(null);

  assert.equal(game.phase, 'round-over');
  assert.equal(game.roundWinner, null);
  assert.deepEqual({ ...game.scores }, { red: 0, blue: 0 });
});

test('ends the round without control when the opponent declines after a missed opening answer', () => {
  const game = new ChatDuellGameForTests();
  game.startRound('orange');
  game.buzz('red');
  game.submitAnswer(null);

  assert.equal(game.phase, 'challenge-answer');
  assert.equal(game.skipChallenge(), true);
  assert.equal(game.phase, 'round-over');
  assert.equal(game.roundWinner, null);
});

test('starts questions in catalog order, one after another', () => {
  const game = new ChatDuellGameForTests();

  assert.equal(game.startNextRound(), true);
  assert.equal(game.currentQuestion.id, 'orange');
  game.buzz('red');
  game.submitAnswer(null);
  game.submitAnswer(null);

  assert.equal(game.phase, 'round-over');
  assert.equal(game.startNextRound(), true);
  assert.equal(game.currentQuestion.id, 'fridge');
  assert.equal(game.startRound('dogs'), false);
});