"use strict";
class JeopardyGame {
    constructor() {
        this.categories = [
            'Essen und Trinken',
            'Geographie',
            'Mathematik',
            'Gaming',
            'Sprichwörter',
            'Was ist die Frage',
        ];
        this.values = [100, 200, 300, 500];
        this.questions = [
            { id: 'general-100', category: 'Essen und Trinken', points: 100, board: 1, prompt: 'Welche Hülsenfrucht wird zu Tofu verarbeitet?', answer: 'Sojabohnen' },
            { id: 'general-200', category: 'Essen und Trinken', points: 200, board: 1, prompt: 'Welcher Zucker kommt von Natur aus in Milch vor?', answer: 'Laktose' },
            { id: 'general-300', category: 'Essen und Trinken', points: 300, board: 1, prompt: 'Welcher Bestandteil sorgt hauptsächlich für den sauren Geschmack von Zitronensaft?', answer: 'Zitronensäure' },
            { id: 'general-500', category: 'Essen und Trinken', points: 500, board: 1, prompt: 'Was bedeutet bei Nudeln die italienische Bezeichnung „al dente“?', answer: 'Noch bissfest gekocht' },
            { id: 'kitchen-100', category: 'Geographie', points: 100, board: 1, prompt: 'Welcher Berg ist der höchste Afrikas?', answer: 'Der Kilimandscharo' },
            { id: 'kitchen-200', category: 'Geographie', points: 200, board: 1, prompt: 'Welche europäische Hauptstadt liegt an der Moldau?', answer: 'Prag' },
            { id: 'kitchen-300', category: 'Geographie', points: 300, board: 1, prompt: 'Wie heißt die Meerenge zwischen Spanien und Marokko?', answer: 'Die Straße von Gibraltar' },
            { id: 'kitchen-500', category: 'Geographie', points: 500, board: 1, prompt: 'Welcher Gebirgszug bildet einen großen Teil der Grenze zwischen Frankreich und Spanien?', answer: 'Die Pyrenäen' },
            { id: 'geography-100', category: 'Mathematik', points: 100, board: 1, prompt: 'Was sind 15 Prozent von 240?', answer: '36' },
            { id: 'geography-200', category: 'Mathematik', points: 200, board: 1, prompt: 'Ein Dreieck hat Winkel von 50° und 60°. Wie groß ist der dritte Winkel?', answer: '70°' },
            { id: 'geography-300', category: 'Mathematik', points: 300, board: 1, prompt: 'Welche positive Zahl ist die Quadratwurzel von 196?', answer: '14' },
            { id: 'geography-500', category: 'Mathematik', points: 500, board: 1, prompt: 'Ein Pullover kostet 80 Euro und wird um 15 Prozent reduziert. Wie viel kostet er danach?', answer: '68 Euro' },
            { id: 'brands-100', category: 'Gaming', points: 100, board: 1, prompt: 'In welchem Spiel kann man mit Blöcken bauen, craften und gegen den Enderdrachen kämpfen?', answer: 'Minecraft' },
            { id: 'brands-200', category: 'Gaming', points: 200, board: 1, prompt: 'Welche Firma entwickelt die PlayStation?', answer: 'Sony' },
            { id: 'brands-300', category: 'Gaming', points: 300, board: 1, prompt: 'In welcher Nintendo-Spielreihe reist Link durch das Königreich Hyrule?', answer: 'The Legend of Zelda' },
            { id: 'brands-500', category: 'Gaming', points: 500, board: 1, prompt: 'Wie heißt der Hexer, den Spielende in „The Witcher 3“ steuern?', answer: 'Geralt von Riva' },
            { id: 'flags-100', category: 'Sprichwörter', points: 100, board: 1, prompt: 'Vervollständige das Sprichwort: „Wer rastet, …“', answer: '„… der rostet.“' },
            { id: 'flags-200', category: 'Sprichwörter', points: 200, board: 1, prompt: 'Vervollständige das Sprichwort: „Übung macht …“', answer: '„… den Meister.“' },
            { id: 'flags-300', category: 'Sprichwörter', points: 300, board: 1, prompt: 'Welches Sprichwort warnt davor, andere für Fehler zu kritisieren, die man selbst macht?', answer: '„Wer im Glashaus sitzt, soll nicht mit Steinen werfen.“' },
            { id: 'flags-500', category: 'Sprichwörter', points: 500, board: 1, prompt: 'Vervollständige das Sprichwort: „Stille Wasser sind …“', answer: '„… tief.“' },
            { id: 'gaming-100', category: 'Was ist die Frage', points: 100, board: 1, prompt: 'Gesuchtes Wort: „Sauerstoff“. Formuliere eine passende Frage.', answer: 'Welches Gas benötigen die meisten Menschen für die Zellatmung?' },
            { id: 'gaming-200', category: 'Was ist die Frage', points: 200, board: 1, prompt: 'Gesuchtes Wort: „Äquator“. Formuliere eine passende Frage.', answer: 'Wie heißt die gedachte Linie, die die Erde in Nord- und Südhalbkugel teilt?' },
            { id: 'gaming-300', category: 'Was ist die Frage', points: 300, board: 1, prompt: 'Gesuchtes Wort: „Verdunstung“. Formuliere eine passende Frage.', answer: 'Wie nennt man den Vorgang, bei dem eine Flüssigkeit in den gasförmigen Zustand übergeht?' },
            { id: 'gaming-500', category: 'Was ist die Frage', points: 500, board: 1, prompt: 'Gesuchtes Wort: „Pythagoras“. Formuliere eine passende Frage.', answer: 'Welcher griechische Mathematiker ist Namensgeber des Satzes über die Seiten eines rechtwinkligen Dreiecks?' },
            { id: 'general-2-200', category: 'Essen und Trinken', points: 200, board: 2, prompt: 'Welches Vitamin wird auch Ascorbinsäure genannt und steckt besonders in Zitrusfrüchten?', answer: 'Vitamin C' },
            { id: 'general-2-400', category: 'Essen und Trinken', points: 400, board: 2, prompt: 'Aus welcher Getreideart wird traditionell Couscous hergestellt?', answer: 'Hartweizen' },
            { id: 'general-2-600', category: 'Essen und Trinken', points: 600, board: 2, prompt: 'Wie heißt der herzhafte Geschmack, der neben süß, sauer, salzig und bitter als fünfte Grundqualität gilt?', answer: 'Umami' },
            { id: 'general-2-1000', category: 'Essen und Trinken', points: 1000, board: 2, prompt: 'Wie heißt die Reaktion zwischen Aminosäuren und Zucker, die beim Braten Röstaromen und eine braune Farbe erzeugt?', answer: 'Die Maillard-Reaktion' },
            { id: 'kitchen-2-200', category: 'Geographie', points: 200, board: 2, prompt: 'Wie heißt die Hauptstadt Portugals?', answer: 'Lissabon' },
            { id: 'kitchen-2-400', category: 'Geographie', points: 400, board: 2, prompt: 'Welche zwei Staaten teilen sich die Karibikinsel Hispaniola?', answer: 'Haiti und die Dominikanische Republik' },
            { id: 'kitchen-2-600', category: 'Geographie', points: 600, board: 2, prompt: 'Welcher Fluss fließt durch Wien, Bratislava, Budapest und Belgrad?', answer: 'Die Donau' },
            { id: 'kitchen-2-1000', category: 'Geographie', points: 1000, board: 2, prompt: 'Welcher unabhängige Staat ist vollständig von Südafrika umschlossen?', answer: 'Lesotho' },
            { id: 'geography-2-200', category: 'Mathematik', points: 200, board: 2, prompt: 'Wie viel Prozent sind drei Achtel?', answer: '37,5 Prozent' },
            { id: 'geography-2-400', category: 'Mathematik', points: 400, board: 2, prompt: 'Löse die Gleichung: 3x + 5 = 26. Wie groß ist x?', answer: '7' },
            { id: 'geography-2-600', category: 'Mathematik', points: 600, board: 2, prompt: 'Wie lautet die Formel für die Fläche eines Kreises mit Radius r?', answer: 'A = πr²' },
            { id: 'geography-2-1000', category: 'Mathematik', points: 1000, board: 2, prompt: 'Welche Lösungen hat die Gleichung x² − 5x + 6 = 0?', answer: 'x = 2 und x = 3' },
            { id: 'brands-2-200', category: 'Gaming', points: 200, board: 2, prompt: 'Wie heißt Nintendos Konsole mit abnehmbaren Joy-Con-Controllern?', answer: 'Nintendo Switch' },
            { id: 'brands-2-400', category: 'Gaming', points: 400, board: 2, prompt: 'Wie heißt die fiktive Welt, in der Spiele wie „The Elder Scrolls V: Skyrim“ spielen?', answer: 'Tamriel' },
            { id: 'brands-2-600', category: 'Gaming', points: 600, board: 2, prompt: 'Wie heißt das Genre, zu dem Spiele wie „Dark Souls“ und „Elden Ring“ zählen?', answer: 'Soulslike' },
            { id: 'brands-2-1000', category: 'Gaming', points: 1000, board: 2, prompt: 'Welcher japanische Spielehersteller entwickelte „Shadow of the Colossus“ und „The Last Guardian“?', answer: 'Team Ico (bei Sony Interactive Entertainment)' },
            { id: 'flags-2-200', category: 'Sprichwörter', points: 200, board: 2, prompt: 'Vervollständige das Sprichwort: „Was du heute kannst besorgen, …“', answer: '„… das verschiebe nicht auf morgen.“' },
            { id: 'flags-2-400', category: 'Sprichwörter', points: 400, board: 2, prompt: 'Vervollständige das Sprichwort: „Der frühe Vogel fängt …“', answer: '„… den Wurm.“' },
            { id: 'flags-2-600', category: 'Sprichwörter', points: 600, board: 2, prompt: 'Welches Sprichwort rät, einen Erfolg erst zu feiern, wenn er sicher erreicht ist?', answer: '„Man soll den Tag nicht vor dem Abend loben.“' },
            { id: 'flags-2-1000', category: 'Sprichwörter', points: 1000, board: 2, prompt: 'Vervollständige das Sprichwort: „Was du nicht willst, das man dir tu, …“', answer: '„… das füg auch keinem andern zu.“' },
            { id: 'gaming-2-200', category: 'Was ist die Frage', points: 200, board: 2, prompt: 'Gesuchtes Wort: „Mittelmeer“. Formuliere eine passende Frage.', answer: 'Wie heißt das Meer zwischen Südeuropa und Nordafrika?' },
            { id: 'gaming-2-400', category: 'Was ist die Frage', points: 400, board: 2, prompt: 'Gesuchtes Wort: „Inflation“. Formuliere eine passende Frage.', answer: 'Wie nennt man einen anhaltenden allgemeinen Anstieg der Preise?' },
            { id: 'gaming-2-600', category: 'Was ist die Frage', points: 600, board: 2, prompt: 'Gesuchtes Wort: „Photosynthese“. Formuliere eine passende Frage.', answer: 'Wie heißt der Prozess, bei dem Pflanzen Lichtenergie nutzen, um aus Wasser und Kohlenstoffdioxid Zucker zu bilden?' },
            { id: 'gaming-2-1000', category: 'Was ist die Frage', points: 1000, board: 2, prompt: 'Gesuchtes Wort: „Isotop“. Formuliere eine passende Frage.', answer: 'Wie nennt man Atome desselben Elements, die sich in der Zahl ihrer Neutronen unterscheiden?' },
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
    selectActivePlayer(playerId) {
        if (this.currentQuestion || !this.players.some((player) => player.id === playerId))
            return false;
        this.activePlayerId = playerId;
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
