"use strict";
class JeopardyGame {
    constructor() {
        this.categoriesByBoard = {
            1: [
                'Alltagswissen',
                'Weltall & Universum',
                'Tiere & Pflanzen',
                'Technik & Erfindungen',
                'Mythen & Legenden',
                'Kopfnüsse',
            ],
            2: [
                'Berühmte Persönlichkeiten',
                'Weltgeschichte',
                'Körper & Gesundheit',
                'Marken & Unternehmen',
                'Kunst & Kultur',
                'Zahlen & Rekorde',
            ],
        };
        this.values = [100, 200, 300, 500];
        this.questions = [
            // =========================
            // SPIELBRETT 1
            // =========================
            // ALLTAGSWISSEN
            {
                id: 'general-100',
                category: 'Alltagswissen',
                points: 100,
                board: 1,
                prompt: 'Wie viele Minuten hat eine Stunde?',
                answer: '60 Minuten',
            },
            {
                id: 'general-200',
                category: 'Alltagswissen',
                points: 200,
                board: 1,
                prompt: 'Welche Farbe entsteht, wenn man Blau und Gelb miteinander mischt?',
                answer: 'Grün',
            },
            {
                id: 'general-300',
                category: 'Alltagswissen',
                points: 300,
                board: 1,
                prompt: 'Wie nennt man die Angst vor engen oder geschlossenen Räumen?',
                answer: 'Klaustrophobie',
            },
            {
                id: 'general-500',
                category: 'Alltagswissen',
                points: 500,
                board: 1,
                prompt: 'Wie heißt das Messgerät, mit dem man den Luftdruck bestimmt?',
                answer: 'Barometer',
            },
            // WELTALL & UNIVERSUM
            {
                id: 'kitchen-100',
                category: 'Weltall & Universum',
                points: 100,
                board: 1,
                prompt: 'Welcher Planet ist der Sonne am nächsten?',
                answer: 'Merkur',
            },
            {
                id: 'kitchen-200',
                category: 'Weltall & Universum',
                points: 200,
                board: 1,
                prompt: 'Wie heißt die Galaxie, in der sich unser Sonnensystem befindet?',
                answer: 'Milchstraße',
            },
            {
                id: 'kitchen-300',
                category: 'Weltall & Universum',
                points: 300,
                board: 1,
                prompt: 'Wie nennt man den Moment, wenn der Mond vollständig zwischen Erde und Sonne steht?',
                answer: 'Sonnenfinsternis',
            },
            {
                id: 'kitchen-500',
                category: 'Weltall & Universum',
                points: 500,
                board: 1,
                prompt: 'Wie heißt die Grenze eines Schwarzen Lochs, ab der nichts mehr entkommen kann?',
                answer: 'Ereignishorizont',
            },
            // TIERE & PFLANZEN
            {
                id: 'geography-100',
                category: 'Tiere & Pflanzen',
                points: 100,
                board: 1,
                prompt: 'Welches Tier wird auch als König der Tiere bezeichnet?',
                answer: 'Löwe',
            },
            {
                id: 'geography-200',
                category: 'Tiere & Pflanzen',
                points: 200,
                board: 1,
                prompt: 'Wie viele Beine hat eine Spinne?',
                answer: 'Acht',
            },
            {
                id: 'geography-300',
                category: 'Tiere & Pflanzen',
                points: 300,
                board: 1,
                prompt: 'Welches Säugetier kann als einziges aktiv fliegen?',
                answer: 'Die Fledermaus',
            },
            {
                id: 'geography-500',
                category: 'Tiere & Pflanzen',
                points: 500,
                board: 1,
                prompt: 'Wie heißt die Pflanze, die ihre Beute mit klebrigen Blättern fängt und verdaut?',
                answer: 'Sonnentau',
            },
            // TECHNIK & ERFINDUNGEN
            {
                id: 'brands-100',
                category: 'Technik & Erfindungen',
                points: 100,
                board: 1,
                prompt: 'Welches Gerät benutzt man, um Fotos aufzunehmen?',
                answer: 'Eine Kamera',
            },
            {
                id: 'brands-200',
                category: 'Technik & Erfindungen',
                points: 200,
                board: 1,
                prompt: 'Welche Erfindung von Johannes Gutenberg revolutionierte die Verbreitung von Büchern?',
                answer: 'Der Buchdruck mit beweglichen Lettern',
            },
            {
                id: 'brands-300',
                category: 'Technik & Erfindungen',
                points: 300,
                board: 1,
                prompt: 'Wie heißt die Technologie, mit der Geräte kabellos über kurze Entfernungen Daten austauschen können?',
                answer: 'Bluetooth',
            },
            {
                id: 'brands-500',
                category: 'Technik & Erfindungen',
                points: 500,
                board: 1,
                prompt: 'Welcher Wissenschaftler gilt als einer der Erfinder des modernen Wechselstromsystems?',
                answer: 'Nikola Tesla',
            },
            // MYTHEN & LEGENDEN
            {
                id: 'flags-100',
                category: 'Mythen & Legenden',
                points: 100,
                board: 1,
                prompt: 'Wie heißt der griechische Göttervater?',
                answer: 'Zeus',
            },
            {
                id: 'flags-200',
                category: 'Mythen & Legenden',
                points: 200,
                board: 1,
                prompt: 'Welches Fabelwesen hat den Körper eines Löwen und den Kopf eines Menschen?',
                answer: 'Die Sphinx',
            },
            {
                id: 'flags-300',
                category: 'Mythen & Legenden',
                points: 300,
                board: 1,
                prompt: 'Wie heißt der nordische Gott des Donners?',
                answer: 'Thor',
            },
            {
                id: 'flags-500',
                category: 'Mythen & Legenden',
                points: 500,
                board: 1,
                prompt: 'Wie heißt der Held der griechischen Mythologie, der den Minotaurus im Labyrinth besiegte?',
                answer: 'Theseus',
            },
            // KOPFNÜSSE
            {
                id: 'gaming-100',
                category: 'Kopfnüsse',
                points: 100,
                board: 1,
                prompt: 'Was wird nass, während es andere Dinge trocknet?',
                answer: 'Ein Handtuch',
            },
            {
                id: 'gaming-200',
                category: 'Kopfnüsse',
                points: 200,
                board: 1,
                prompt: 'Ein Vater und sein Sohn haben zusammen 36 Jahre. Der Vater ist 30 Jahre älter. Wie alt ist der Sohn?',
                answer: '3 Jahre',
            },
            {
                id: 'gaming-300',
                category: 'Kopfnüsse',
                points: 300,
                board: 1,
                prompt: 'Du überholst bei einem Rennen die Person auf dem zweiten Platz. Auf welchem Platz bist du jetzt?',
                answer: 'Auf dem zweiten Platz',
            },
            {
                id: 'gaming-500',
                category: 'Kopfnüsse',
                points: 500,
                board: 1,
                prompt: 'Du hast drei Lichtschalter außerhalb eines geschlossenen Raumes. Nur einer schaltet eine Glühbirne im Raum ein. Du darfst den Raum nur einmal betreten. Wie findest du den richtigen Schalter?',
                answer: 'Einen Schalter einige Minuten einschalten, dann ausschalten. Einen zweiten einschalten und den Raum betreten. Leuchtet die Lampe, ist es Schalter zwei. Ist sie aus, aber warm, ist es Schalter eins. Ist sie kalt, ist es Schalter drei.',
            },
            // =========================
            // SPIELBRETT 2
            // =========================
            // BERÜHMTE PERSÖNLICHKEITEN
            {
                id: 'general-2-200',
                category: 'Berühmte Persönlichkeiten',
                points: 200,
                board: 2,
                prompt: 'Welche Künstlerin ist für das Gemälde „Die Mona Lisa“ verantwortlich?',
                answer: 'Leonardo da Vinci',
            },
            {
                id: 'general-2-400',
                category: 'Berühmte Persönlichkeiten',
                points: 400,
                board: 2,
                prompt: 'Wer war die erste Frau im Weltall?',
                answer: 'Walentina Tereschkowa',
            },
            {
                id: 'general-2-600',
                category: 'Berühmte Persönlichkeiten',
                points: 600,
                board: 2,
                prompt: 'Welcher südafrikanische Politiker verbrachte 27 Jahre im Gefängnis und wurde später Präsident?',
                answer: 'Nelson Mandela',
            },
            {
                id: 'general-2-1000',
                category: 'Berühmte Persönlichkeiten',
                points: 1000,
                board: 2,
                prompt: 'Welcher Mathematiker und Informatiker gilt als einer der Begründer der theoretischen Informatik und entwickelte einen Test zur Beurteilung maschineller Intelligenz?',
                answer: 'Alan Turing',
            },
            // WELTGESCHICHTE
            {
                id: 'kitchen-2-200',
                category: 'Weltgeschichte',
                points: 200,
                board: 2,
                prompt: 'Welches Volk errichtete die berühmte Stadt Machu Picchu?',
                answer: 'Die Inka',
            },
            {
                id: 'kitchen-2-400',
                category: 'Weltgeschichte',
                points: 400,
                board: 2,
                prompt: 'Welche Stadt wurde im Jahr 79 nach Christus durch den Ausbruch des Vesuvs verschüttet?',
                answer: 'Pompeji',
            },
            {
                id: 'kitchen-2-600',
                category: 'Weltgeschichte',
                points: 600,
                board: 2,
                prompt: 'Wie hieß die Handelsroute, über die jahrhundertelang Waren zwischen Europa und Asien transportiert wurden?',
                answer: 'Die Seidenstraße',
            },
            {
                id: 'kitchen-2-1000',
                category: 'Weltgeschichte',
                points: 1000,
                board: 2,
                prompt: 'Welcher Vertrag von 1494 teilte die neu entdeckten Gebiete außerhalb Europas zwischen Spanien und Portugal auf?',
                answer: 'Der Vertrag von Tordesillas',
            },
            // KÖRPER & GESUNDHEIT
            {
                id: 'geography-2-200',
                category: 'Körper & Gesundheit',
                points: 200,
                board: 2,
                prompt: 'Welches Organ pumpt das Blut durch den menschlichen Körper?',
                answer: 'Das Herz',
            },
            {
                id: 'geography-2-400',
                category: 'Körper & Gesundheit',
                points: 400,
                board: 2,
                prompt: 'Wie viele Knochen hat ein erwachsener Mensch normalerweise?',
                answer: '206',
            },
            {
                id: 'geography-2-600',
                category: 'Körper & Gesundheit',
                points: 600,
                board: 2,
                prompt: 'Welcher Teil des Gehirns ist besonders für Gleichgewicht und Bewegungskoordination zuständig?',
                answer: 'Das Kleinhirn',
            },
            {
                id: 'geography-2-1000',
                category: 'Körper & Gesundheit',
                points: 1000,
                board: 2,
                prompt: 'Wie heißt der rote Blutfarbstoff, der Sauerstoff transportiert?',
                answer: 'Hämoglobin',
            },
            // MARKEN & UNTERNEHMEN
            {
                id: 'brands-2-200',
                category: 'Marken & Unternehmen',
                points: 200,
                board: 2,
                prompt: 'Welches Unternehmen stellt die Spielkonsole PlayStation her?',
                answer: 'Sony',
            },
            {
                id: 'brands-2-400',
                category: 'Marken & Unternehmen',
                points: 400,
                board: 2,
                prompt: 'Welcher Automobilhersteller produziert das Modell Mustang?',
                answer: 'Ford',
            },
            {
                id: 'brands-2-600',
                category: 'Marken & Unternehmen',
                points: 600,
                board: 2,
                prompt: 'Welches Unternehmen entwickelte das Betriebssystem Android ursprünglich?',
                answer: 'Android Inc. (später von Google übernommen)',
            },
            {
                id: 'brands-2-1000',
                category: 'Marken & Unternehmen',
                points: 1000,
                board: 2,
                prompt: 'Welches Unternehmen wurde 1975 von Bill Gates und Paul Allen gegründet?',
                answer: 'Microsoft',
            },
            // KUNST & KULTUR
            {
                id: 'flags-2-200',
                category: 'Kunst & Kultur',
                points: 200,
                board: 2,
                prompt: 'In welcher Stadt steht der berühmte Eiffelturm?',
                answer: 'Paris',
            },
            {
                id: 'flags-2-400',
                category: 'Kunst & Kultur',
                points: 400,
                board: 2,
                prompt: 'Wie heißt die Kunstrichtung, die unter anderem Salvador Dalí geprägt hat und Traumwelten darstellt?',
                answer: 'Surrealismus',
            },
            {
                id: 'flags-2-600',
                category: 'Kunst & Kultur',
                points: 600,
                board: 2,
                prompt: 'Welcher spanische Maler schuf das berühmte Gemälde „Guernica“?',
                answer: 'Pablo Picasso',
            },
            {
                id: 'flags-2-1000',
                category: 'Kunst & Kultur',
                points: 1000,
                board: 2,
                prompt: 'Wie heißt das traditionelle japanische Theater, das für seine stilisierten Bewegungen, aufwendigen Kostüme und Masken bekannt ist?',
                answer: 'Kabuki',
            },
            // ZAHLEN & REKORDE
            {
                id: 'gaming-2-200',
                category: 'Zahlen & Rekorde',
                points: 200,
                board: 2,
                prompt: 'Wie viele Nullen hat eine Million?',
                answer: 'Sechs',
            },
            {
                id: 'gaming-2-400',
                category: 'Zahlen & Rekorde',
                points: 400,
                board: 2,
                prompt: 'Wie viele Felder hat ein klassisches Schachbrett?',
                answer: '64',
            },
            {
                id: 'gaming-2-600',
                category: 'Zahlen & Rekorde',
                points: 600,
                board: 2,
                prompt: 'Wie viele Grad hat die Winkelsumme eines Dreiecks in der euklidischen Geometrie?',
                answer: '180 Grad',
            },
            {
                id: 'gaming-2-1000',
                category: 'Zahlen & Rekorde',
                points: 1000,
                board: 2,
                prompt: 'Wie lautet die kleinste Primzahl, die größer als 100 ist?',
                answer: '101',
            },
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
    get categories() {
        return this.categoriesByBoard[this.currentBoard];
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
