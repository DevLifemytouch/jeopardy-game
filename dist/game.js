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
            { id: 'general-100', category: 'Allgemeinwissen', points: 100, board: 1, prompt: 'Wie heißt der Stern, der tagsüber am Himmel scheint?', answer: 'Die Sonne' },
            { id: 'general-200', category: 'Allgemeinwissen', points: 200, board: 1, prompt: 'Welches Gas brauchen Menschen zum Atmen?', answer: 'Sauerstoff' },
            { id: 'general-300', category: 'Allgemeinwissen', points: 300, board: 1, prompt: 'Wie viele Beine hat eine Spinne?', answer: 'Acht' },
            { id: 'general-500', category: 'Allgemeinwissen', points: 500, board: 1, prompt: 'Welcher Planet wird wegen seiner rötlichen Oberfläche „Roter Planet“ genannt?', answer: 'Der Mars' },
            { id: 'kitchen-100', category: 'In der Küche', points: 100, board: 1, prompt: 'Welche lange, gelbe Frucht ist ein beliebter Snack?', answer: 'Die Banane' },
            { id: 'kitchen-200', category: 'In der Küche', points: 200, board: 1, prompt: 'Was streicht man oft aufs Brot und wird aus Sahne gemacht?', answer: 'Butter' },
            { id: 'kitchen-300', category: 'In der Küche', points: 300, board: 1, prompt: 'Welche Zutat lässt klassischen Hefeteig aufgehen?', answer: 'Hefe' },
            { id: 'kitchen-500', category: 'In der Küche', points: 500, board: 1, prompt: 'Wie heißen die langen italienischen Nudeln, die oft mit Tomatensoße gegessen werden?', answer: 'Spaghetti' },
            { id: 'geography-100', category: 'Geografie', points: 100, board: 1, prompt: 'Wie heißt die Hauptstadt von Deutschland?', answer: 'Berlin' },
            { id: 'geography-200', category: 'Geografie', points: 200, board: 1, prompt: 'Welcher Fluss fließt durch Köln?', answer: 'Der Rhein' },
            { id: 'geography-300', category: 'Geografie', points: 300, board: 1, prompt: 'Wie heißt die Hauptstadt von Spanien?', answer: 'Madrid' },
            { id: 'geography-500', category: 'Geografie', points: 500, board: 1, prompt: 'Auf welchem Kontinent liegt Ägypten?', answer: 'Afrika' },
            { id: 'brands-100', category: 'Marken und Logos', points: 100, board: 1, prompt: 'Welche Fast-Food-Kette erkennt man an den goldenen Bögen?', answer: 'McDonald’s' },
            { id: 'brands-200', category: 'Marken und Logos', points: 200, board: 1, prompt: 'Welche Sportmarke ist für ihre drei Streifen bekannt?', answer: 'Adidas' },
            { id: 'brands-300', category: 'Marken und Logos', points: 300, board: 1, prompt: 'Welche bekannte Technikmarke hat einen angebissenen Apfel als Logo?', answer: 'Apple' },
            { id: 'brands-500', category: 'Marken und Logos', points: 500, board: 1, prompt: 'Welche Video-Plattform erkennt man an einem weißen Play-Dreieck in einem roten Rechteck?', answer: 'YouTube' },
            { id: 'flags-100', category: 'Flaggen', points: 100, board: 1, prompt: 'Welche drei Farben hat die Flagge Deutschlands?', answer: 'Schwarz, Rot und Gold' },
            { id: 'flags-200', category: 'Flaggen', points: 200, board: 1, prompt: 'Auf der Flagge welches Landes sieht man einen roten Kreis auf weißem Grund?', answer: 'Japan' },
            { id: 'flags-300', category: 'Flaggen', points: 300, board: 1, prompt: 'Welches Land zeigt ein rotes Ahornblatt in der Mitte seiner Flagge?', answer: 'Kanada' },
            { id: 'flags-500', category: 'Flaggen', points: 500, board: 1, prompt: 'Welche Flagge zeigt mehrere rote und weiße Kreuze auf blauem Grund?', answer: 'Die Flagge des Vereinigten Königreichs' },
            { id: 'gaming-100', category: 'Gaming', points: 100, board: 1, prompt: 'Wie heißt der berühmte Nintendo-Klempner mit roter Mütze?', answer: 'Mario' },
            { id: 'gaming-200', category: 'Gaming', points: 200, board: 1, prompt: 'In welchem Spiel baut man mit Blöcken Häuser und ganze Welten?', answer: 'Minecraft' },
            { id: 'gaming-300', category: 'Gaming', points: 300, board: 1, prompt: 'Wie heißt das gelbe Pokémon, das Blitze erzeugen kann?', answer: 'Pikachu' },
            { id: 'gaming-500', category: 'Gaming', points: 500, board: 1, prompt: 'Wie heißt das Rennspiel mit Mario, Luigi und Peach?', answer: 'Mario Kart' },
            { id: 'general-2-200', category: 'Allgemeinwissen', points: 200, board: 2, prompt: 'Welcher Planet ist der größte in unserem Sonnensystem?', answer: 'Jupiter' },
            { id: 'general-2-400', category: 'Allgemeinwissen', points: 400, board: 2, prompt: 'Welches Gas nehmen Pflanzen bei der Fotosynthese aus der Luft auf?', answer: 'Kohlendioxid (CO₂)' },
            { id: 'general-2-600', category: 'Allgemeinwissen', points: 600, board: 2, prompt: 'Wie heißt die Galaxie, in der sich unser Sonnensystem befindet?', answer: 'Die Milchstraße' },
            { id: 'general-2-1000', category: 'Allgemeinwissen', points: 1000, board: 2, prompt: 'Welcher Planet ist für seine auffälligen Ringe bekannt?', answer: 'Saturn' },
            { id: 'kitchen-2-200', category: 'In der Küche', points: 200, board: 2, prompt: 'Welches Pulver gibt heißer Milch einen schokoladigen Geschmack?', answer: 'Kakao' },
            { id: 'kitchen-2-400', category: 'In der Küche', points: 400, board: 2, prompt: 'Wie heißt die italienische grüne Sauce aus Basilikum, Öl und Käse?', answer: 'Pesto' },
            { id: 'kitchen-2-600', category: 'In der Küche', points: 600, board: 2, prompt: 'Wie heißen kleine italienische Teigtaschen, die oft mit Käse oder Fleisch gefüllt sind?', answer: 'Ravioli' },
            { id: 'kitchen-2-1000', category: 'In der Küche', points: 1000, board: 2, prompt: 'Wie nennt man starken italienischen Kaffee, der in einer kleinen Tasse serviert wird?', answer: 'Espresso' },
            { id: 'geography-2-200', category: 'Geografie', points: 200, board: 2, prompt: 'Wie heißt die Hauptstadt von Frankreich?', answer: 'Paris' },
            { id: 'geography-2-400', category: 'Geografie', points: 400, board: 2, prompt: 'In welchem Land liegt die Hauptstadt Rom?', answer: 'Italien' },
            { id: 'geography-2-600', category: 'Geografie', points: 600, board: 2, prompt: 'Wie heißt das Meer zwischen Europa und Afrika?', answer: 'Das Mittelmeer' },
            { id: 'geography-2-1000', category: 'Geografie', points: 1000, board: 2, prompt: 'In welchem Land stehen die berühmten Pyramiden von Gizeh?', answer: 'Ägypten' },
            { id: 'brands-2-200', category: 'Marken und Logos', points: 200, board: 2, prompt: 'Welche Sportmarke hat einen bekannten Haken als Logo und stellt auch viele Sneaker her?', answer: 'Nike' },
            { id: 'brands-2-400', category: 'Marken und Logos', points: 400, board: 2, prompt: 'Welche Marke stellt die Galaxy-Smartphones her?', answer: 'Samsung' },
            { id: 'brands-2-600', category: 'Marken und Logos', points: 600, board: 2, prompt: 'Welcher deutsche Autohersteller verwendet vier miteinander verbundene Ringe als Logo?', answer: 'Audi' },
            { id: 'brands-2-1000', category: 'Marken und Logos', points: 1000, board: 2, prompt: 'Welche Kaffeekette hat eine grüne Meerjungfrau als Logo?', answer: 'Starbucks' },
            { id: 'flags-2-200', category: 'Flaggen', points: 200, board: 2, prompt: 'Welche Flagge hat drei senkrechte Streifen in Blau, Weiß und Rot?', answer: 'Frankreich' },
            { id: 'flags-2-400', category: 'Flaggen', points: 400, board: 2, prompt: 'Welche Flagge hat drei senkrechte Streifen in Grün, Weiß und Rot?', answer: 'Italien' },
            { id: 'flags-2-600', category: 'Flaggen', points: 600, board: 2, prompt: 'Welche Flagge zeigt einen roten Kreis auf grünem Grund?', answer: 'Bangladesch' },
            { id: 'flags-2-1000', category: 'Flaggen', points: 1000, board: 2, prompt: 'Welche Flagge ist quadratisch und zeigt ein weißes Kreuz auf rotem Grund?', answer: 'Die Flagge der Schweiz' },
            { id: 'gaming-2-200', category: 'Gaming', points: 200, board: 2, prompt: 'Welcher blaue Videospiel-Igel ist das Maskottchen von Sega?', answer: 'Sonic' },
            { id: 'gaming-2-400', category: 'Gaming', points: 400, board: 2, prompt: 'In welchem beliebten Battle-Royale-Spiel bauen Spielende manchmal während des Kampfes Wände und Rampen?', answer: 'Fortnite' },
            { id: 'gaming-2-600', category: 'Gaming', points: 600, board: 2, prompt: 'In welcher Spielreihe erlebt Link Abenteuer im Königreich Hyrule?', answer: 'The Legend of Zelda' },
            { id: 'gaming-2-1000', category: 'Gaming', points: 1000, board: 2, prompt: 'Wie heißt die bekannte Spielkonsole von Sony?', answer: 'PlayStation' },
        ];
        this.players = [
            { id: 'player-1', name: 'Team 1', score: 0 },
            { id: 'player-2', name: 'Team 2', score: 0 },
        ];
        this.activePlayerId = 'player-1';
        this.currentBoard = 1;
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
    get currentValues() {
        return this.currentBoard === 2 ? this.values.map((value) => value * 2) : this.values;
    }
    selectQuestion(questionId) {
        const question = this.questions.find((item) => item.id === questionId && item.board === this.currentBoard);
        if (!question || this.completedQuestionIds.has(questionId) || this.currentQuestion)
            return false;
        this.currentQuestion = question;
        this.buzzedPlayerIds.clear();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
        return true;
    }
    selectBoard(board) {
        if ((board !== 1 && board !== 2) || this.currentQuestion || board === this.currentBoard)
            return false;
        this.currentBoard = board;
        return true;
    }
    addPlayer(name, playerId) {
        const cleanName = name.trim();
        if (!cleanName || (playerId && this.players.some((player) => player.id === playerId)))
            return false;
        const id = playerId !== null && playerId !== void 0 ? playerId : `player-${Date.now()}-${this.players.length}`;
        this.players.push({ id, name: cleanName, score: 0 });
        if (!this.activePlayerId)
            this.activePlayerId = id;
        return true;
    }
    openBuzzer() {
        if (!this.currentQuestion || this.canAnswer || this.availableBuzzerPlayers.length === 0)
            return false;
        this.buzzerIsOpen = true;
        return true;
    }
    markCorrect() {
        if (!this.currentQuestion || !this.canAnswer || !this.publicAnswerVisible || !this.activePlayer)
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
        this.advanceActivePlayer();
        this.currentQuestion = null;
        this.buzzedPlayerIds.clear();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
    }
    advanceActivePlayer() {
        if (this.players.length === 0) {
            this.activePlayerId = '';
            return;
        }
        const currentIndex = this.players.findIndex((player) => player.id === this.activePlayerId);
        this.activePlayerId = this.players[(currentIndex + 1 + this.players.length) % this.players.length].id;
    }
}
