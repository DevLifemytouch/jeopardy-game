const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '../dist/game.js'), 'utf8');
const context = {};
vm.runInNewContext(`${source}\nglobalThis.JeopardyGameForTests = JeopardyGame;`, context);
const JeopardyGameForTests = context.JeopardyGameForTests;

test('awards the selected question value and marks its tile as completed', () => {
  const game = new JeopardyGameForTests();
  assert.equal(game.selectQuestion('general-200'), true);
  assert.equal(game.canAnswer, true);
  assert.equal(game.buzzerIsOpen, false);
  assert.equal(game.markCorrect(), null);
  assert.equal(game.revealAnswer(), true);
  assert.equal(game.markCorrect(), 200);
  assert.equal(game.players[0].score, 200);
  assert.equal(game.completedQuestionIds.has('general-200'), true);
  assert.equal(game.currentQuestion, null);
});

test('subtracts half the points for a wrong answer and lets another team buzz in', () => {
  const game = new JeopardyGameForTests();
  game.selectQuestion('general-300');

  assert.equal(game.buzzerIsOpen, false);
  assert.equal(game.buzzIn('player-2'), false);
  assert.equal(game.markIncorrect(), 150);
  assert.equal(game.players[0].score, -150);
  assert.equal(game.canAnswer, false);
  assert.equal(game.buzzerIsOpen, true);
  assert.equal(game.buzzIn('player-1'), false);
  assert.equal(game.buzzIn('player-2'), true);
  assert.equal(game.activePlayerId, 'player-2');
  assert.equal(game.canAnswer, true);
  assert.equal(game.buzzerIsOpen, false);
});

test('allows each team to try once before revealing and finishing the question', () => {
  const game = new JeopardyGameForTests();
  game.selectQuestion('general-100');

  assert.equal(game.markIncorrect(), 50);
  assert.equal(game.buzzIn('player-2'), true);
  assert.equal(game.markIncorrect(), 50);
  assert.equal(game.buzzerIsOpen, false);
  assert.equal(game.canAnswer, false);
  assert.equal(game.revealAnswer(), true);
  assert.equal(game.publicAnswerVisible, true);
  assert.equal(game.finishWithoutScore(), true);
  assert.equal(game.completedQuestionIds.has('general-100'), true);
  assert.equal(game.currentQuestion, null);
});

test('assigns the question to the selected team and only opens the online buzzer after a wrong answer', () => {
  const game = new JeopardyGameForTests();
  game.players = [];
  game.activePlayerId = '';

  assert.equal(game.addPlayer('Ada', 'remote-player'), true);
  assert.equal(game.activePlayerId, 'remote-player');
  assert.equal(game.selectQuestion('gaming-100'), true);
  assert.equal(game.buzzerIsOpen, false);
  assert.equal(game.canAnswer, true);
  assert.equal(game.markIncorrect(), 50);
  assert.equal(game.buzzerIsOpen, false);
  assert.equal(game.availableBuzzerPlayers.length, 0);
});