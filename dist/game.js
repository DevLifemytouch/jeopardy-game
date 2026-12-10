"use strict";
class JeopardyGame {
    constructor() {
        this.categories = [
            'Allgemeinwissen',
            'In der Küche',
            'Geografie',
            'Marken und Logos',
            'Flaggen',
            'Gaming',
        ];
        this.values = [100, 200, 300, 500];
        this.questions = [
            { id: 'general-100', category: 'Allgemeinwissen', points: 100, prompt: 'Wie heißt die Hauptstadt von Frankreich?', answer: 'Paris' },
            { id: 'general-200', category: 'Allgemeinwissen', points: 200, prompt: 'Wie viele Planeten kreisen in unserem Sonnensystem um die Sonne?', answer: 'Acht' },
            { id: 'general-300', category: 'Allgemeinwissen', points: 300, prompt: 'Wie heißt der größte Ozean der Erde?', answer: 'Der Pazifische Ozean' },
            { id: 'general-500', category: 'Allgemeinwissen', points: 500, prompt: 'Welches chemische Element hat das Symbol „Au“?', answer: 'Gold' },
            { id: 'kitchen-100', category: 'In der Küche', points: 100, prompt: 'Welches Küchenutensil benutzt man typischerweise, um einen Pfannkuchen zu wenden?', answer: 'Einen Pfannenwender' },
            { id: 'kitchen-200', category: 'In der Küche', points: 200, prompt: 'Welches Kraut ist die Hauptzutat in einem klassischen grünen Pesto alla genovese?', answer: 'Basilikum' },
            { id: 'kitchen-300', category: 'In der Küche', points: 300, prompt: 'Wie nennt man die Technik, bei der man eine heiße Pfanne mit Flüssigkeit ablöst, um daraus eine Sauce zu machen?', answer: 'Deglacieren (oder Ablöschen)' },
            { id: 'kitchen-500', category: 'In der Küche', points: 500, prompt: 'Bei welcher Temperatur kocht Wasser auf Meereshöhe?', answer: 'Bei 100 °C' },
            { id: 'geography-100', category: 'Geografie', points: 100, prompt: 'Wie heißt die Hauptstadt von Australien?', answer: 'Canberra' },
            { id: 'geography-200', category: 'Geografie', points: 200, prompt: 'Welches Land ist flächenmäßig das größte der Erde?', answer: 'Russland' },
            { id: 'geography-300', category: 'Geografie', points: 300, prompt: 'Wie heißt der höchste Berg der Erde über dem Meeresspiegel?', answer: 'Mount Everest' },
            { id: 'geography-500', category: 'Geografie', points: 500, prompt: 'Welcher souveräne Staat ist der kleinste der Welt?', answer: 'Vatikanstadt' },
            { id: 'brands-100', category: 'Marken und Logos', points: 100, prompt: 'Welches Unternehmen verwendet einen angebissenen Apfel als Logo?', answer: 'Apple' },
            { id: 'brands-200', category: 'Marken und Logos', points: 200, prompt: 'Zu welcher Sportmarke gehört der berühmte „Swoosh“?', answer: 'Nike' },
            { id: 'brands-300', category: 'Marken und Logos', points: 300, prompt: 'Welche deutsche Sportmarke ist für ihre drei Streifen bekannt?', answer: 'Adidas' },
            { id: 'brands-500', category: 'Marken und Logos', points: 500, prompt: 'Welche Fast-Food-Kette erkennt man an den goldenen Bögen?', answer: 'McDonald’s' },
            { id: 'flags-100', category: 'Flaggen', points: 100, prompt: 'Die Flagge welches Landes zeigt einen roten Kreis auf weißem Grund?', answer: 'Japan' },
            { id: 'flags-200', category: 'Flaggen', points: 200, prompt: 'Welches Land zeigt ein Ahornblatt auf seiner Flagge?', answer: 'Kanada' },
            { id: 'flags-300', category: 'Flaggen', points: 300, prompt: 'Auf welcher Flagge liegt ein gelbes Kreuz auf blauem Grund?', answer: 'Schweden' },
            { id: 'flags-500', category: 'Flaggen', points: 500, prompt: 'Wie viele Sterne sind auf der Flagge der Vereinigten Staaten zu sehen?', answer: '50' },
            { id: 'gaming-100', category: 'Gaming', points: 100, prompt: 'Wie heißt Nintendos berühmter Klempner mit roter Mütze?', answer: 'Mario' },
            { id: 'gaming-200', category: 'Gaming', points: 200, prompt: 'Wie heißt das grüne, explosive Monster aus Minecraft?', answer: 'Creeper' },
            { id: 'gaming-300', category: 'Gaming', points: 300, prompt: 'Welches gelbe Pokémon ist das bekannteste Maskottchen der Reihe?', answer: 'Pikachu' },
            { id: 'gaming-500', category: 'Gaming', points: 500, prompt: 'Welches Unternehmen brachte die erste PlayStation auf den Markt?', answer: 'Sony' },
        ];
        this.players = [
            { id: 'player-1', name: 'Team 1', score: 0 },
            { id: 'player-2', name: 'Team 2', score: 0 },
        ];
        this.activePlayerId = 'player-1';
        this.currentQuestion = null;
        this.completedQuestionIds = new Set();
        this.buzzedPlayerIds = new Set();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
    }
    get activePlayer() {
        return this.players.find((player) => player.id === this.activePlayerId);
    }
    get availableBuzzerPlayers() {
        return this.players.filter((player) => !this.buzzedPlayerIds.has(player.id));
    }
    selectQuestion(questionId) {
        const question = this.questions.find((item) => item.id === questionId);
        if (!question || this.completedQuestionIds.has(questionId) || this.currentQuestion)
            return false;
        this.currentQuestion = question;
        this.buzzedPlayerIds.clear();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
        return true;
    }
    selectActivePlayer(playerId) {
        if (this.currentQuestion || !this.players.some((player) => player.id === playerId))
            return false;
        this.activePlayerId = playerId;
        return true;
    }
    addPlayer(name, playerId) {
        const cleanName = name.trim();
        if (!cleanName || (playerId && this.players.some((player) => player.id === playerId)))
            return false;
        const id = playerId !== null && playerId !== void 0 ? playerId : `player-${Date.now()}-${this.players.length}`;
        this.players.push({ id, name: cleanName, score: 0 });
        if (!this.activePlayerId && !playerId)
            this.activePlayerId = id;
        return true;
    }
    openBuzzer() {
        if (!this.currentQuestion)
            return false;
        this.buzzerIsOpen = true;
        this.canAnswer = false;
        return true;
    }
    markCorrect() {
        if (!this.currentQuestion || !this.canAnswer || !this.activePlayer)
            return null;
        const points = this.currentQuestion.points;
        this.activePlayer.score += points;
        this.completeCurrentQuestion();
        return points;
    }
    markIncorrect() {
        if (!this.currentQuestion || !this.canAnswer || !this.activePlayer)
            return null;
        const penalty = Math.ceil(this.currentQuestion.points / 2);
        this.activePlayer.score -= penalty;
        this.buzzedPlayerIds.add(this.activePlayerId);
        this.canAnswer = false;
        this.buzzerIsOpen = this.availableBuzzerPlayers.length > 0;
        return penalty;
    }
    buzzIn(playerId) {
        if (!this.currentQuestion || !this.buzzerIsOpen || this.buzzedPlayerIds.has(playerId))
            return false;
        if (!this.players.some((player) => player.id === playerId))
            return false;
        this.activePlayerId = playerId;
        this.buzzedPlayerIds.add(playerId);
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        return true;
    }
    revealAnswer() {
        if (!this.currentQuestion)
            return false;
        this.publicAnswerVisible = true;
        return true;
    }
    finishWithoutScore() {
        if (!this.currentQuestion)
            return false;
        this.completeCurrentQuestion();
        return true;
    }
    cancelQuestion() {
        if (!this.currentQuestion)
            return false;
        this.currentQuestion = null;
        this.buzzedPlayerIds.clear();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
        return true;
    }
    completeCurrentQuestion() {
        if (this.currentQuestion)
            this.completedQuestionIds.add(this.currentQuestion.id);
        this.currentQuestion = null;
        this.buzzedPlayerIds.clear();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
    }
}
