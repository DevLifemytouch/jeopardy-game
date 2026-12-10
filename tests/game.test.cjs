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

test('automatically rotates turns after completed questions, including after a buzzer win', () => {
  const game = new JeopardyGameForTests();
  game.addPlayer('Team 3', 'player-3');

  game.selectQuestion('general-100');
  game.revealAnswer();
  assert.equal(game.markCorrect(), 100);
  assert.equal(game.activePlayerId, 'player-2');

  game.selectQuestion('general-200');
  assert.equal(game.cancelQuestion(), true);
  assert.equal(game.activePlayerId, 'player-2');

  game.selectQuestion('general-200');
  game.markIncorrect();
  assert.equal(game.buzzIn('player-3'), true);
  game.revealAnswer();
  assert.equal(game.markCorrect(), 200);
  assert.equal(game.activePlayerId, 'player-1');

  game.selectQuestion('general-300');
  assert.equal(game.finishWithoutScore(), true);
  assert.equal(game.activePlayerId, 'player-2');
});

test('lets the host manually choose the next player when no question is open', () => {
  const game = new JeopardyGameForTests();
  game.addPlayer('Team 3', 'player-3');

  assert.equal(game.selectActivePlayer('player-3'), true);
  assert.equal(game.activePlayerId, 'player-3');
  assert.equal(game.selectQuestion('general-100'), true);
  assert.equal(game.selectActivePlayer('player-2'), false);
  assert.equal(game.activePlayerId, 'player-3');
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

test('switches to the double-points board only when selected and preserves round selection', () => {
  const game = new JeopardyGameForTests();

  assert.equal(game.currentBoard, 1);
  assert.deepEqual(Array.from(game.currentValues), [100, 200, 300, 500]);
  assert.equal(game.selectQuestion('general-2-200'), false);
  assert.equal(game.currentBoard, 1);
  assert.equal(game.selectBoard(2), true);
  assert.deepEqual(Array.from(game.currentValues), [200, 400, 600, 1000]);
  assert.equal(game.selectQuestion('general-2-200'), true);
  assert.equal(game.currentQuestion.points, 200);
  assert.equal(game.selectBoard(1), false);
  assert.equal(game.cancelQuestion(), true);
  assert.equal(game.currentBoard, 2);
  assert.equal(game.selectBoard(3), false);
  assert.equal(game.selectBoard(1), true);
  assert.equal(game.selectQuestion('general-100'), true);
});

test('provides six categories with four questions on each board and doubles every second-board value', () => {
  const game = new JeopardyGameForTests();

  for (const board of [1, 2]) {
    const questions = game.questions.filter((question) => question.board === board);
    const expectedValues = board === 1 ? [100, 200, 300, 500] : [200, 400, 600, 1000];
    assert.equal(questions.length, 24);
    for (const category of game.categoriesByBoard[board]) {
      const categoryValues = Array.from(questions.filter((question) => question.category === category), (question) => question.points).sort((a, b) => a - b);
      assert.deepEqual(categoryValues, expectedValues);
    }
  }
});

test('offers five linked Jeopardy board sets and keeps each set paired across both rounds', () => {
  const game = new JeopardyGameForTests();
  assert.equal(game.boardSetOptions.length, 5);
  const firstSet = game.boardSetOptions[0];
  const thirdSet = game.boardSetOptions[2];

  assert.deepEqual(Array.from(firstSet.categoriesByBoard[1]), Array.from(game.baseCategoriesByBoard[1]));
  assert.equal(game.selectBoardSet(thirdSet.id), true);
  assert.deepEqual(Array.from(game.categories), Array.from(thirdSet.categoriesByBoard[1]));
  assert.equal(game.selectBoard(2), true);
  assert.deepEqual(Array.from(game.categories), Array.from(thirdSet.categoriesByBoard[2]));

  for (const board of [1, 2]) {
    const categories = game.categoriesByBoard[board];
    const expectedValues = board === 1 ? [100, 200, 300, 500] : [200, 400, 600, 1000];
    assert.equal(categories.length, 6);
    for (const category of categories) {
      const points = Array.from(game.questions.filter((question) => question.category === category && question.board === board), (question) => question.points).sort((a, b) => a - b);
      assert.deepEqual(points, expectedValues);
    }
  }
  const nextQuestion = game.questions.find((question) => question.board === 2);
  assert.ok(nextQuestion);
  assert.equal(game.selectQuestion(nextQuestion.id), true);
  assert.equal(game.finishWithoutScore(), true);
  assert.equal(game.selectBoardSet(firstSet.id), false);
  assert.equal(game.selectBoardSet(thirdSet.id), true);
});

test('uses separate categories on the second board and keeps all question prompts distinct', () => {
  const game = new JeopardyGameForTests();
  assert.deepEqual(Array.from(game.categoriesByBoard[2]), [
    'Berühmte Persönlichkeiten',
    'Weltgeschichte',
    'Körper & Gesundheit',
    'Marken & Unternehmen',
    'Kunst & Kultur',
    'Zahlen & Rekorde',
  ]);
  assert.equal(new Set(game.questions.map((question) => question.prompt)).size, 48);

  assert.equal(game.categories.includes('Weltgeschichte'), false);
  game.selectBoard(2);
  assert.equal(game.categories.includes('Weltgeschichte'), true);
});

test('provides five distinct themed sets with complete, unique question boards', () => {
  const game = new JeopardyGameForTests();
  const allCategories = new Set();
  const allPrompts = new Set();
  const expectedValuesByBoard = {
    1: [100, 200, 300, 500],
    2: [200, 400, 600, 1000],
  };

  assert.equal(game.boardSetOptions.length, 5);
  for (const option of game.boardSetOptions) {
    assert.equal(game.selectBoardSet(option.id), true);
    const categories = [...option.categoriesByBoard[1], ...option.categoriesByBoard[2]];
    assert.equal(categories.length, 12);
    assert.equal(new Set(categories).size, 12);
    for (const category of categories) {
      assert.equal(allCategories.has(category), false, `${category} is repeated between sets`);
      allCategories.add(category);
    }

    assert.equal(game.questions.length, 48);
    for (const board of [1, 2]) {
      const boardQuestions = game.questions.filter((question) => question.board === board);
      assert.equal(boardQuestions.length, 24);
      for (const category of option.categoriesByBoard[board]) {
        const categoryQuestions = boardQuestions.filter((question) => question.category === category);
        assert.deepEqual(Array.from(categoryQuestions, (question) => question.points).sort((a, b) => a - b), expectedValuesByBoard[board]);
      }
    }

    for (const question of game.questions) {
      assert.equal(allPrompts.has(question.prompt), false, `${question.prompt} is repeated between sets`);
      allPrompts.add(question.prompt);
    }
  }

  assert.equal(allCategories.size, 60);
  assert.equal(allPrompts.size, 240);
  assert.ok(allCategories.has('Minecraft'));
  assert.ok(allCategories.has('Fortnite'));
});