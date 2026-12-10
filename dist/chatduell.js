"use strict";
class ChatDuellGame {
    constructor() {
        this.questions = [
            {
                id: 'orange',
                prompt: 'Nenne etwas Orangenes.',
                answers: [
                    { id: 'orange-fruit', text: 'Orange', points: 36 },
                    { id: 'pumpkin', text: 'Kürbis', points: 25 },
                    { id: 'carrot', text: 'Karotte', points: 17 },
                    { id: 'mandarin', text: 'Mandarine', points: 13 },
                    { id: 'sunset', text: 'Sonnenuntergang', points: 5 },
                    { id: 'traffic-cone', text: 'Verkehrskegel', points: 4 },
                ],
            },
            {
                id: 'fridge',
                prompt: 'Nenne etwas, das man im Kühlschrank aufbewahrt.',
                answers: [
                    { id: 'milk', text: 'Milch', points: 34 },
                    { id: 'cheese', text: 'Käse', points: 23 },
                    { id: 'vegetables', text: 'Gemüse', points: 19 },
                    { id: 'eggs', text: 'Eier', points: 14 },
                    { id: 'leftovers', text: 'Essensreste', points: 6 },
                    { id: 'juice', text: 'Saft', points: 4 },
                ],
            },
            {
                id: 'wedding',
                prompt: 'Nenne etwas, das man auf einer Hochzeit sieht.',
                answers: [
                    { id: 'wedding-dress', text: 'Brautkleid', points: 32 },
                    { id: 'rings', text: 'Ringe', points: 24 },
                    { id: 'cake', text: 'Hochzeitstorte', points: 19 },
                    { id: 'flowers', text: 'Blumen', points: 15 },
                    { id: 'dance-floor', text: 'Tanzfläche', points: 6 },
                    { id: 'champagne', text: 'Champagner', points: 4 },
                ],
            },
            {
                id: 'dogs',
                prompt: 'Nenne etwas, das Hunde gerne tun.',
                answers: [
                    { id: 'play', text: 'Spielen', points: 30 },
                    { id: 'walk', text: 'Spazieren gehen', points: 27 },
                    { id: 'eat', text: 'Fressen', points: 20 },
                    { id: 'sleep', text: 'Schlafen', points: 13 },
                    { id: 'bark', text: 'Bellen', points: 6 },
                    { id: 'cuddle', text: 'Kuscheln', points: 4 },
                ],
            },
        ];
        this.teamMembers = {
            red: ['Rot 1', 'Rot 2'],
            blue: ['Blau 1', 'Blau 2'],
        };
        this.teamMemberIds = {
            red: ['red-1', 'red-2'],
            blue: ['blue-1', 'blue-2'],
        };
        this.scores = { red: 0, blue: 0 };
        this.usedQuestionIds = new Set();
        this.revealedAnswerIds = [];
        this.revealedAnswerTeams = {};
        this.phase = 'setup';
        this.currentQuestion = null;
        this.activeTeam = null;
        this.firstTeam = null;
        this.firstAnswerId = null;
        this.firstPlayerName = '';
        this.firstPlayerId = '';
        this.activePlayerName = '';
        this.activePlayerId = '';
        this.controlTeam = null;
        this.stealTeam = null;
        this.roundWinner = null;
        this.strikes = 0;
        this.lastPlayerIndex = { red: -1, blue: -1 };
    }
    addQuestion(prompt, answers) {
        const cleanPrompt = prompt.trim().slice(0, 180);
        const cleanAnswers = answers.map((answer) => ({ text: answer.text.trim().slice(0, 60), points: answer.points }));
        if (this.phase !== 'setup' || !cleanPrompt || cleanAnswers.length !== 6)
            return false;
        if (cleanAnswers.some((answer) => !answer.text || !Number.isInteger(answer.points) || answer.points < 1 || answer.points > 100))
            return false;
        if (cleanAnswers.reduce((total, answer) => total + answer.points, 0) !== 100)
            return false;
        if (new Set(cleanAnswers.map((answer) => answer.text.toLocaleLowerCase('de-DE'))).size !== cleanAnswers.length)
            return false;
        this.questions.push({
            id: `custom-${Date.now()}-${this.questions.length}`,
            prompt: cleanPrompt,
            answers: cleanAnswers.map((answer, index) => (Object.assign(Object.assign({}, answer), { id: `custom-answer-${index + 1}` }))),
        });
        return true;
    }
    setTeamMembers(redNames, blueNames, redIds, blueIds) {
        if (this.phase !== 'setup')
            return;
        this.teamMembers.red = this.cleanTeamNames(redNames, ['Rot 1', 'Rot 2']);
        this.teamMembers.blue = this.cleanTeamNames(blueNames, ['Blau 1', 'Blau 2']);
        this.teamMemberIds.red = this.cleanTeamIds(redIds, 'red');
        this.teamMemberIds.blue = this.cleanTeamIds(blueIds, 'blue');
    }
    startRound(questionId) {
        const question = this.questions.find((item) => item.id === questionId);
        if (!question || this.usedQuestionIds.has(questionId) || (this.phase !== 'setup' && this.phase !== 'round-over'))
            return false;
        this.currentQuestion = question;
        this.usedQuestionIds.add(questionId);
        this.revealedAnswerIds.length = 0;
        for (const answerId of Object.keys(this.revealedAnswerTeams))
            delete this.revealedAnswerTeams[answerId];
        this.phase = 'initial-buzz';
        this.activeTeam = null;
        this.firstTeam = null;
        this.firstAnswerId = null;
        this.firstPlayerName = '';
        this.firstPlayerId = '';
        this.activePlayerName = '';
        this.activePlayerId = '';
        this.controlTeam = null;
        this.stealTeam = null;
        this.roundWinner = null;
        this.strikes = 0;
        this.lastPlayerIndex.red = -1;
        this.lastPlayerIndex.blue = -1;
        return true;
    }
    startNextRound() {
        const nextQuestion = this.questions.find((question) => !this.usedQuestionIds.has(question.id));
        return nextQuestion ? this.startRound(nextQuestion.id) : false;
    }
    buzz(team, playerName, playerId) {
        if (this.phase === 'initial-buzz') {
            this.firstTeam = team;
            this.activeTeam = team;
            this.activePlayerName = this.selectPlayer(team, playerName, playerId);
            this.phase = 'initial-answer';
            return true;
        }
        return false;
    }
    submitAnswer(answerId) {
        var _a;
        if (!this.currentQuestion)
            return false;
        const answer = answerId ? this.currentQuestion.answers.find((item) => item.id === answerId) : undefined;
        const isNewAnswer = Boolean(answer && !this.revealedAnswerIds.includes(answer.id));
        if (this.phase === 'initial-answer') {
            if (isNewAnswer && answer) {
                this.revealedAnswerIds.push(answer.id);
                if (this.activeTeam)
                    this.revealedAnswerTeams[answer.id] = this.activeTeam;
                this.firstAnswerId = answer.id;
                this.firstPlayerName = this.activePlayerName;
                this.firstPlayerId = this.activePlayerId;
                if (answer.id === ((_a = this.currentQuestion.answers[0]) === null || _a === void 0 ? void 0 : _a.id) && this.firstTeam) {
                    this.controlTeam = this.firstTeam;
                    this.phase = 'control';
                    this.strikes = 0;
                    return true;
                }
            }
            if (!this.firstTeam) {
                this.finishRound(null);
                return true;
            }
            this.activeTeam = this.otherTeam(this.firstTeam);
            this.activePlayerName = this.nextPlayer(this.activeTeam);
            this.phase = 'challenge-answer';
            return true;
        }
        if (this.phase === 'challenge-answer') {
            if (isNewAnswer && answer) {
                this.revealedAnswerIds.push(answer.id);
                if (this.activeTeam)
                    this.revealedAnswerTeams[answer.id] = this.activeTeam;
            }
            if (isNewAnswer && answer && (!this.firstAnswerId || answer.points > this.answerById(this.firstAnswerId).points)) {
                this.controlTeam = this.activeTeam;
                this.phase = 'control';
            }
            else if (this.firstAnswerId && this.firstTeam) {
                this.controlTeam = this.firstTeam;
                this.activeTeam = this.firstTeam;
                this.activePlayerName = this.firstPlayerName;
                this.activePlayerId = this.firstPlayerId;
                this.phase = 'control';
            }
            else {
                this.finishRound(null);
            }
            this.strikes = 0;
            return true;
        }
        if (this.phase === 'control') {
            if (isNewAnswer && answer) {
                this.revealedAnswerIds.push(answer.id);
                if (this.controlTeam)
                    this.revealedAnswerTeams[answer.id] = this.controlTeam;
                if (this.revealedAnswerIds.length === this.currentQuestion.answers.length)
                    this.finishRound(this.controlTeam);
                return true;
            }
            this.strikes += 1;
            if (this.strikes >= 3) {
                this.stealTeam = this.controlTeam ? this.otherTeam(this.controlTeam) : null;
                this.activeTeam = this.stealTeam;
                this.activePlayerName = this.stealTeam ? this.nextPlayer(this.stealTeam) : '';
                this.phase = 'steal';
            }
            else if (this.controlTeam) {
                this.activeTeam = this.controlTeam;
                this.activePlayerName = this.nextPlayer(this.controlTeam);
            }
            return true;
        }
        if (this.phase === 'steal') {
            if (isNewAnswer && answer) {
                this.revealedAnswerIds.push(answer.id);
                if (this.stealTeam)
                    this.revealedAnswerTeams[answer.id] = this.stealTeam;
            }
            this.finishRound(isNewAnswer ? this.stealTeam : this.controlTeam);
            return true;
        }
        return false;
    }
    skipChallenge() {
        if (this.phase !== 'challenge-answer' || !this.firstTeam)
            return false;
        this.strikes = 0;
        if (!this.firstAnswerId) {
            this.finishRound(null);
            return true;
        }
        this.controlTeam = this.firstTeam;
        this.activeTeam = this.firstTeam;
        this.activePlayerName = this.firstPlayerName;
        this.activePlayerId = this.firstPlayerId;
        this.phase = 'control';
        return true;
    }
    returnToSetup() {
        if (this.phase !== 'round-over')
            return false;
        this.currentQuestion = null;
        this.phase = 'setup';
        return true;
    }
    cleanTeamNames(names, defaults) {
        return defaults.map((fallback, index) => { var _a; return ((_a = names[index]) === null || _a === void 0 ? void 0 : _a.trim().slice(0, 28)) || fallback; });
    }
    cleanTeamIds(ids, team) {
        return [0, 1].map((index) => { var _a; return ((_a = ids === null || ids === void 0 ? void 0 : ids[index]) === null || _a === void 0 ? void 0 : _a.slice(0, 100)) || `${team}-${index + 1}`; });
    }
    nextPlayer(team) {
        const members = this.teamMembers[team];
        const index = (this.lastPlayerIndex[team] + 1) % members.length;
        this.lastPlayerIndex[team] = index;
        this.activePlayerId = this.teamMemberIds[team][index];
        return members[index];
    }
    selectPlayer(team, playerName, playerId) {
        const index = playerId ? this.teamMemberIds[team].indexOf(playerId) : playerName ? this.teamMembers[team].indexOf(playerName) : -1;
        if (index < 0)
            return this.nextPlayer(team);
        this.lastPlayerIndex[team] = index;
        this.activePlayerId = this.teamMemberIds[team][index];
        return this.teamMembers[team][index];
    }
    answerById(answerId) {
        var _a;
        return (_a = this.currentQuestion) === null || _a === void 0 ? void 0 : _a.answers.find((answer) => answer.id === answerId);
    }
    otherTeam(team) {
        return team === 'red' ? 'blue' : 'red';
    }
    finishRound(winner) {
        this.roundWinner = winner;
        if (winner && this.currentQuestion) {
            const revealedAnswers = new Set(this.revealedAnswerIds);
            this.scores[winner] += this.currentQuestion.answers
                .filter((answer) => revealedAnswers.has(answer.id))
                .reduce((total, answer) => total + answer.points, 0);
        }
        this.phase = 'round-over';
    }
}
