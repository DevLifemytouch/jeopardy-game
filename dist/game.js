"use strict";
class JeopardyGame {
    constructor() {
        this.categoriesByBoard = {
            1: [
                'Kulinarik',
                'Länder & Orte',
                'Mathematik',
                'Gaming-Welten',
                'Redensarten',
                'Um die Ecke gedacht',
            ],
            2: [
                'Geschichte',
                'Wissenschaft',
                'Kino & Serien',
                'Musik',
                'Sport & Rekorde',
                'Literatur',
            ],
        };
        this.values = [100, 200, 300, 500];
        this.questions = [
            // =========================
            // SPIELBRETT 1
            // =========================
            // KULINARIK
            {
                id: 'general-100',
                category: 'Kulinarik',
                points: 100,
                board: 1,
                prompt: 'Welches Gewürz verleiht einem klassischen Curry häufig seine gelbe Farbe?',
                answer: 'Kurkuma',
            },
            {
                id: 'general-200',
                category: 'Kulinarik',
                points: 200,
                board: 1,
                prompt: 'Aus welchem Land stammt das Gericht Paella ursprünglich?',
                answer: 'Spanien',
            },
            {
                id: 'general-300',
                category: 'Kulinarik',
                points: 300,
                board: 1,
                prompt: 'Wie nennt man die japanische Zubereitungsart, bei der Lebensmittel in einem leichten Teigmantel frittiert werden?',
                answer: 'Tempura',
            },
            {
                id: 'general-500',
                category: 'Kulinarik',
                points: 500,
                board: 1,
                prompt: 'Aus welchem Pflanzenteil wird das Gewürz Safran gewonnen?',
                answer: 'Aus den Blütennarben des Safrankrokus',
            },
            // LÄNDER & ORTE
            {
                id: 'kitchen-100',
                category: 'Länder & Orte',
                points: 100,
                board: 1,
                prompt: 'Durch welche europäische Hauptstadt fließt die Seine?',
                answer: 'Paris',
            },
            {
                id: 'kitchen-200',
                category: 'Länder & Orte',
                points: 200,
                board: 1,
                prompt: 'Welches Land besitzt die Form eines Stiefels und liegt am Mittelmeer?',
                answer: 'Italien',
            },
            {
                id: 'kitchen-300',
                category: 'Länder & Orte',
                points: 300,
                board: 1,
                prompt: 'Wie heißt die größte Insel der Erde, die kein Kontinent ist?',
                answer: 'Grönland',
            },
            {
                id: 'kitchen-500',
                category: 'Länder & Orte',
                points: 500,
                board: 1,
                prompt: 'Welcher kleine Staat liegt vollständig innerhalb des Staatsgebiets von Südafrika?',
                answer: 'Lesotho',
            },
            // Mathematik
            {
                id: 'geography-100',
                category: 'Mathematik',
                points: 100,
                board: 1,
                prompt: 'Wie viel ist die Hälfte von 250?',
                answer: '125',
            },
            {
                id: 'geography-200',
                category: 'Mathematik',
                points: 200,
                board: 1,
                prompt: 'Ein Produkt kostet 80 €. Es wird um 25 % reduziert. Wie viel kostet es danach?',
                answer: '60 €',
            },
            {
                id: 'geography-300',
                category: 'Mathematik',
                points: 300,
                board: 1,
                prompt: 'Ein Zug fährt mit 90 km/h. Wie weit kommt er in 40 Minuten?',
                answer: '60 Kilometer',
            },
            {
                id: 'geography-500',
                category: 'Mathematik',
                points: 500,
                board: 1,
                prompt: 'Ein fairer sechsseitiger Würfel wird zweimal geworfen. Wie groß ist die Wahrscheinlichkeit, dass die Augensumme genau 7 beträgt?',
                answer: '1/6 bzw. ungefähr 16,67 %',
            },
            // GAMING-WELTEN
            {
                id: 'brands-100',
                category: 'Gaming-Welten',
                points: 100,
                board: 1,
                prompt: 'Wie heißt der blaue Igel aus der gleichnamigen Videospielreihe von Sega?',
                answer: 'Sonic',
            },
            {
                id: 'brands-200',
                category: 'Gaming-Welten',
                points: 200,
                board: 1,
                prompt: 'Wie heißt die Welt, in der die meisten Abenteuer der Pokémon-Reihe beginnen und die unter anderem aus Städten und Routen besteht?',
                answer: 'Die Pokémon-Spielwelt / die jeweilige Region',
            },
            {
                id: 'brands-300',
                category: 'Gaming-Welten',
                points: 300,
                board: 1,
                prompt: 'Wie heißt der Protagonist der Spielreihe „The Legend of Zelda“?',
                answer: 'Link',
            },
            {
                id: 'brands-500',
                category: 'Gaming-Welten',
                points: 500,
                board: 1,
                prompt: 'Wie heißt die künstliche Intelligenz, die in der Spielreihe „Portal“ die Testkammern kontrolliert?',
                answer: 'GLaDOS',
            },
            // REDENSARTEN
            {
                id: 'flags-100',
                category: 'Redensarten',
                points: 100,
                board: 1,
                prompt: 'Vervollständige: „Morgenstund hat …“',
                answer: '… Gold im Mund.',
            },
            {
                id: 'flags-200',
                category: 'Redensarten',
                points: 200,
                board: 1,
                prompt: 'Vervollständige: „Der Apfel fällt nicht weit …“',
                answer: '… vom Stamm.',
            },
            {
                id: 'flags-300',
                category: 'Redensarten',
                points: 300,
                board: 1,
                prompt: 'Welches Sprichwort beschreibt, dass man eine Gelegenheit nutzen sollte, solange sie besteht?',
                answer: '„Man muss das Eisen schmieden, solange es heiß ist.“',
            },
            {
                id: 'flags-500',
                category: 'Redensarten',
                points: 500,
                board: 1,
                prompt: 'Welches Sprichwort warnt davor, sich zu früh über einen Erfolg zu freuen?',
                answer: '„Man soll das Fell des Bären nicht verteilen, bevor er erlegt ist.“',
            },
            // UM DIE ECKE GEDACHT
            {
                id: 'gaming-100',
                category: 'Um die Ecke gedacht',
                points: 100,
                board: 1,
                prompt: 'Gesucht ist ein Wort: Ich habe viele Zähne, kann aber nicht beißen. Was bin ich?',
                answer: 'Ein Kamm',
            },
            {
                id: 'gaming-200',
                category: 'Um die Ecke gedacht',
                points: 200,
                board: 1,
                prompt: 'Gesucht ist ein Wort: Ich habe Städte, aber keine Häuser, Wälder, aber keine Bäume und Flüsse, aber kein Wasser. Was bin ich?',
                answer: 'Eine Landkarte',
            },
            {
                id: 'gaming-300',
                category: 'Um die Ecke gedacht',
                points: 300,
                board: 1,
                prompt: 'Gesucht ist ein Wort: Je mehr man davon wegnimmt, desto größer wird es. Was ist gemeint?',
                answer: 'Ein Loch',
            },
            {
                id: 'gaming-500',
                category: 'Um die Ecke gedacht',
                points: 500,
                board: 1,
                prompt: 'Gesucht ist ein Wort: Es gehört dir, aber andere Menschen benutzen es häufiger als du selbst. Was ist es?',
                answer: 'Dein Name',
            },
            // =========================
            // SPIELBRETT 2
            // =========================
            // Geschichte
            {
                id: 'general-2-200',
                category: 'Geschichte',
                points: 200,
                board: 2,
                prompt: 'Welches antike Weltreich wurde von Julius Caesar entscheidend geprägt?',
                answer: 'Das Römische Reich',
            },
            {
                id: 'general-2-400',
                category: 'Geschichte',
                points: 400,
                board: 2,
                prompt: 'Wie hieß die ägyptische Königin, die mit Julius Caesar und Marcus Antonius verbunden war?',
                answer: 'Kleopatra VII.',
            },
            {
                id: 'general-2-600',
                category: 'Geschichte',
                points: 600,
                board: 2,
                prompt: 'In welchem Jahr begann der Erste Weltkrieg?',
                answer: '1914',
            },
            {
                id: 'general-2-1000',
                category: 'Geschichte',
                points: 1000,
                board: 2,
                prompt: 'Welcher Friedensschluss beendete 1648 den Dreißigjährigen Krieg und bestand aus zwei getrennten Friedensverträgen?',
                answer: 'Der Westfälische Frieden',
            },
            // Wissenschaft
            {
                id: 'kitchen-2-200',
                category: 'Wissenschaft',
                points: 200,
                board: 2,
                prompt: 'Welches chemische Element hat das Symbol „Fe“?',
                answer: 'Eisen',
            },
            {
                id: 'kitchen-2-400',
                category: 'Wissenschaft',
                points: 400,
                board: 2,
                prompt: 'Wie nennt man den Vorgang, bei dem Pflanzen mithilfe von Licht aus Wasser und Kohlenstoffdioxid Zucker herstellen?',
                answer: 'Photosynthese',
            },
            {
                id: 'kitchen-2-600',
                category: 'Wissenschaft',
                points: 600,
                board: 2,
                prompt: 'Wie nennt man die kleinste Einheit eines chemischen Elements, die noch dessen Eigenschaften besitzt?',
                answer: 'Atom',
            },
            {
                id: 'kitchen-2-1000',
                category: 'Wissenschaft',
                points: 1000,
                board: 2,
                prompt: 'Wie heißt das physikalische Prinzip, nach dem in einem abgeschlossenen System Energie weder erzeugt noch vernichtet, sondern nur umgewandelt werden kann?',
                answer: 'Der Energieerhaltungssatz',
            },
            // KINO & SERIEN
            {
                id: 'geography-2-200',
                category: 'Kino & Serien',
                points: 200,
                board: 2,
                prompt: 'Wie heißt der Löwe, der im Disney-Film „Der König der Löwen“ die Hauptrolle spielt?',
                answer: 'Simba',
            },
            {
                id: 'geography-2-400',
                category: 'Kino & Serien',
                points: 400,
                board: 2,
                prompt: 'Wie heißt die fiktive Stadt, in der Batman als Beschützer auftritt?',
                answer: 'Gotham City',
            },
            {
                id: 'geography-2-600',
                category: 'Kino & Serien',
                points: 600,
                board: 2,
                prompt: 'Welcher Regisseur ist für Filme wie „Inception“, „Interstellar“ und „Oppenheimer“ bekannt?',
                answer: 'Christopher Nolan',
            },
            {
                id: 'geography-2-1000',
                category: 'Kino & Serien',
                points: 1000,
                board: 2,
                prompt: 'Wie nennt man eine Filmaufnahme, die scheinbar ohne sichtbaren Schnitt aus einer einzigen ununterbrochenen Einstellung besteht?',
                answer: 'Eine Plansequenz (One-Shot)',
            },
            // Musik
            {
                id: 'brands-2-200',
                category: 'Musik',
                points: 200,
                board: 2,
                prompt: 'Welches Instrument besitzt normalerweise 88 Tasten?',
                answer: 'Das Klavier',
            },
            {
                id: 'brands-2-400',
                category: 'Musik',
                points: 400,
                board: 2,
                prompt: 'Wie nennt man den Abstand zwischen zwei musikalischen Tönen gleicher Tonhöhe, bei dem sich die Frequenz verdoppelt?',
                answer: 'Oktave',
            },
            {
                id: 'brands-2-600',
                category: 'Musik',
                points: 600,
                board: 2,
                prompt: 'Welcher Komponist wurde trotz zunehmender Taubheit zu einem der bedeutendsten Musiker der Wiener Klassik?',
                answer: 'Ludwig van Beethoven',
            },
            {
                id: 'brands-2-1000',
                category: 'Musik',
                points: 1000,
                board: 2,
                prompt: 'Welcher italienische Komponist schrieb den berühmten Zyklus „Die vier Jahreszeiten“?',
                answer: 'Antonio Vivaldi',
            },
            // SPORT & REKORDE
            {
                id: 'flags-2-200',
                category: 'Sport & Rekorde',
                points: 200,
                board: 2,
                prompt: 'Wie viele Ringe befinden sich auf dem olympischen Symbol?',
                answer: 'Fünf',
            },
            {
                id: 'flags-2-400',
                category: 'Sport & Rekorde',
                points: 400,
                board: 2,
                prompt: 'In welcher Sportart gibt es die Begriffe Birdie, Eagle und Bogey?',
                answer: 'Golf',
            },
            {
                id: 'flags-2-600',
                category: 'Sport & Rekorde',
                points: 600,
                board: 2,
                prompt: 'Wie heißt der berühmte Radwettbewerb, der jährlich durch Frankreich führt und mit einem Gelben Trikot verbunden ist?',
                answer: 'Die Tour de France',
            },
            {
                id: 'flags-2-1000',
                category: 'Sport & Rekorde',
                points: 1000,
                board: 2,
                prompt: 'Welche drei Disziplinen gehören zum olympischen Triathlon?',
                answer: 'Schwimmen, Radfahren und Laufen',
            },
            // Literatur
            {
                id: 'gaming-2-200',
                category: 'Literatur',
                points: 200,
                board: 2,
                prompt: 'Wie nennt man ein Wort, das vorwärts und rückwärts gelesen gleich bleibt, zum Beispiel „Lagerregal“?',
                answer: 'Palindrom',
            },
            {
                id: 'gaming-2-400',
                category: 'Literatur',
                points: 400,
                board: 2,
                prompt: 'Wie nennt man ein Wort, das gleich klingt wie ein anderes, aber eine andere Bedeutung und Schreibweise hat?',
                answer: 'Homophon',
            },
            {
                id: 'gaming-2-600',
                category: 'Literatur',
                points: 600,
                board: 2,
                prompt: 'Welcher Schriftsteller erschuf die literarische Figur Sherlock Holmes?',
                answer: 'Arthur Conan Doyle',
            },
            {
                id: 'gaming-2-1000',
                category: 'Literatur',
                points: 1000,
                board: 2,
                prompt: 'Wie nennt man eine Gedichtform mit 14 Versen, die traditionell aus zwei Quartetten und zwei Terzetten besteht?',
                answer: 'Sonett',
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
