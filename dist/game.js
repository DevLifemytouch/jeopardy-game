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
            { id: 'general-100', category: 'Allgemeinwissen', points: 100, board: 1, prompt: 'In welcher Schicht der Erdatmosphäre befindet sich der größte Teil der Ozonschicht?', answer: 'In der Stratosphäre' },
            { id: 'general-200', category: 'Allgemeinwissen', points: 200, board: 1, prompt: 'Welches chemische Element trägt das Symbol Sb?', answer: 'Antimon' },
            { id: 'general-300', category: 'Allgemeinwissen', points: 300, board: 1, prompt: 'Wie heißt die Theorie, nach der Mitochondrien aus ursprünglich frei lebenden Bakterien hervorgingen?', answer: 'Endosymbiontentheorie' },
            { id: 'general-500', category: 'Allgemeinwissen', points: 500, board: 1, prompt: 'Welcher Hauptsatz der Thermodynamik besagt, dass die Entropie eines abgeschlossenen Systems nicht abnimmt?', answer: 'Der zweite Hauptsatz der Thermodynamik' },
            { id: 'kitchen-100', category: 'In der Küche', points: 100, board: 1, prompt: 'Wie heißt die Schneidetechnik, bei der Gemüse in sehr feine, streichholzartige Streifen geschnitten wird?', answer: 'Julienne' },
            { id: 'kitchen-200', category: 'In der Küche', points: 200, board: 1, prompt: 'Wie heißt die französische Mischung aus Zwiebeln, Möhren und Sellerie, die oft als aromatische Saucenbasis dient?', answer: 'Mirepoix' },
            { id: 'kitchen-300', category: 'In der Küche', points: 300, board: 1, prompt: 'Welche klassische französische Grundsauce wird mit heller Mehlschwitze und Milch zubereitet?', answer: 'Béchamelsauce' },
            { id: 'kitchen-500', category: 'In der Küche', points: 500, board: 1, prompt: 'Wie heißt die japanische Würzpaste, die traditionell durch Fermentation von Sojabohnen mit Koji hergestellt wird?', answer: 'Miso' },
            { id: 'geography-100', category: 'Geografie', points: 100, board: 1, prompt: 'In welchem Staat entspringt der Rhein am Tomasee?', answer: 'In der Schweiz' },
            { id: 'geography-200', category: 'Geografie', points: 200, board: 1, prompt: 'Wie heißt die Hauptstadt Kirgisistans?', answer: 'Bischkek' },
            { id: 'geography-300', category: 'Geografie', points: 300, board: 1, prompt: 'Zu welchem Staat gehört die Exklave Nachitschewan zwischen Armenien, Iran und der Türkei?', answer: 'Aserbaidschan' },
            { id: 'geography-500', category: 'Geografie', points: 500, board: 1, prompt: 'Wie heißt die Abfolge von Meerengen, die das Schwarze Meer über das Marmarameer mit der Ägäis verbindet?', answer: 'Die Türkischen Meerengen: Bosporus und Dardanellen' },
            { id: 'brands-100', category: 'Marken und Logos', points: 100, board: 1, prompt: 'Welche japanische Unternehmensgruppe verwendet drei rautenförmige Elemente als Logo und wurde 1870 als Schifffahrtsunternehmen gegründet?', answer: 'Mitsubishi' },
            { id: 'brands-200', category: 'Marken und Logos', points: 200, board: 1, prompt: 'Welche Sportmarke trägt ein Krokodil als Logo und wurde vom Tennisspieler René Lacoste gegründet?', answer: 'Lacoste' },
            { id: 'brands-300', category: 'Marken und Logos', points: 300, board: 1, prompt: 'Welche Marke führte 1971 den von Carolyn Davidson entworfenen „Swoosh“ als Logo ein?', answer: 'Nike' },
            { id: 'brands-500', category: 'Marken und Logos', points: 500, board: 1, prompt: 'Welcher Kamerahersteller entstand 1917 in Japan als Nippon Kōgaku Kōgyō und nahm später den Namen seiner bekannten Marke an?', answer: 'Nikon' },
            { id: 'flags-100', category: 'Flaggen', points: 100, board: 1, prompt: 'Die Flagge welches nordischen Landes zeigt ein weißes Kreuz auf rotem Grund?', answer: 'Dänemark' },
            { id: 'flags-200', category: 'Flaggen', points: 200, board: 1, prompt: 'Welche Nationalflagge zeigt einen grünen Zedernbaum zwischen zwei roten Querstreifen?', answer: 'Libanon' },
            { id: 'flags-300', category: 'Flaggen', points: 300, board: 1, prompt: 'Auf der Flagge welches Landes sind ein Buch, eine Hacke und ein AK-47-Gewehr abgebildet?', answer: 'Mosambik' },
            { id: 'flags-500', category: 'Flaggen', points: 500, board: 1, prompt: 'Welche Nationalflagge ist als einzige nicht viereckig, sondern besteht aus zwei übereinanderliegenden Wimpeln?', answer: 'Nepal' },
            { id: 'gaming-100', category: 'Gaming', points: 100, board: 1, prompt: 'Welches unabhängige Studio aus Australien entwickelte das Spiel Hollow Knight?', answer: 'Team Cherry' },
            { id: 'gaming-200', category: 'Gaming', points: 200, board: 1, prompt: 'Wie heißt die künstliche Intelligenz, die in der Spielereihe Portal die Testkammern überwacht?', answer: 'GLaDOS' },
            { id: 'gaming-300', category: 'Gaming', points: 300, board: 1, prompt: 'Wie heißt die fiktive Forschungsanlage, in der die Handlung des ersten Half-Life beginnt?', answer: 'Black Mesa' },
            { id: 'gaming-500', category: 'Gaming', points: 500, board: 1, prompt: 'Wie heißt der Antagonist der ersten beiden Spiele der System-Shock-Reihe, eine künstliche Intelligenz?', answer: 'SHODAN' },
            { id: 'general-2-200', category: 'Allgemeinwissen', points: 200, board: 2, prompt: 'Welches Eichboson vermittelt im Standardmodell die starke Wechselwirkung zwischen Quarks?', answer: 'Das Gluon' },
            { id: 'general-2-400', category: 'Allgemeinwissen', points: 400, board: 2, prompt: 'Welcher Physiker formulierte die nach ihm benannte Unschärferelation?', answer: 'Werner Heisenberg' },
            { id: 'general-2-600', category: 'Allgemeinwissen', points: 600, board: 2, prompt: 'Welcher Satz besagt, dass jede endliche Schiefkörperstruktur tatsächlich kommutativ ist?', answer: 'Der kleine Satz von Wedderburn' },
            { id: 'general-2-1000', category: 'Allgemeinwissen', points: 1000, board: 2, prompt: 'Welcher deutsche Physiker führte 1865 den Begriff „Entropie“ ein?', answer: 'Rudolf Clausius' },
            { id: 'kitchen-2-200', category: 'In der Küche', points: 200, board: 2, prompt: 'Was bezeichnet beim Brotbacken die Autolyse?', answer: 'Eine Ruhephase aus Mehl und Wasser vor der Zugabe von Salz und Sauerteig oder Hefe' },
            { id: 'kitchen-2-400', category: 'In der Küche', points: 400, board: 2, prompt: 'Welche nichtenzymatische Bräunungsreaktion zwischen Aminosäuren und reduzierenden Zuckern sorgt beim Erhitzen für Röstaromen?', answer: 'Die Maillard-Reaktion' },
            { id: 'kitchen-2-600', category: 'In der Küche', points: 600, board: 2, prompt: 'Welches Enzym im Speichel beginnt, Stärke in kleinere Zuckerbausteine zu spalten?', answer: 'Alpha-Amylase (Speichelamylase)' },
            { id: 'kitchen-2-1000', category: 'In der Küche', points: 1000, board: 2, prompt: 'Wie heißt die französische Buttersauce aus einer Reduktion von Weißwein, Essig und Schalotten, die mit kalter Butter aufmontiert wird?', answer: 'Beurre blanc' },
            { id: 'geography-2-200', category: 'Geografie', points: 200, board: 2, prompt: 'Welcher souveräne Staat ist vollständig von Südafrika umschlossen?', answer: 'Lesotho' },
            { id: 'geography-2-400', category: 'Geografie', points: 400, board: 2, prompt: 'Wie heißt das Meeresgebiet im Nordatlantik, dessen Grenzen durch Meeresströmungen statt durch Küsten gebildet werden?', answer: 'Sargassosee' },
            { id: 'geography-2-600', category: 'Geografie', points: 600, board: 2, prompt: 'Zu welchem Staat gehört die Exklave Cabinda an der Atlantikküste Zentralafrikas?', answer: 'Angola' },
            { id: 'geography-2-1000', category: 'Geografie', points: 1000, board: 2, prompt: 'Wie heißt die Hauptstadt von Palau, die seit 2006 den Regierungssitz des Inselstaates bildet?', answer: 'Ngerulmud' },
            { id: 'brands-2-200', category: 'Marken und Logos', points: 200, board: 2, prompt: 'Unter welchem Firmennamen wurde Sony 1946 in Tokio zunächst gegründet?', answer: 'Tokyo Tsushin Kogyo K.K. (Tokyo Telecommunications Engineering Corporation)' },
            { id: 'brands-2-400', category: 'Marken und Logos', points: 400, board: 2, prompt: 'Welche deutsche Chemiefirma wurde 1865 von Friedrich Engelhorn als Badische Anilin- und Sodafabrik gegründet?', answer: 'BASF' },
            { id: 'brands-2-600', category: 'Marken und Logos', points: 600, board: 2, prompt: 'Welches Automarkenlogo mit vier Ringen steht für den Zusammenschluss von Audi, DKW, Horch und Wanderer?', answer: 'Audi (Auto Union)' },
            { id: 'brands-2-1000', category: 'Marken und Logos', points: 1000, board: 2, prompt: 'Welche Designerin entwarf 1971 den „Swoosh“ für die damals noch Blue Ribbon Sports genannte Firma?', answer: 'Carolyn Davidson; die Firma wurde später in Nike umbenannt' },
            { id: 'flags-2-200', category: 'Flaggen', points: 200, board: 2, prompt: 'Welches zentralasiatische Land zeigt auf seiner grünen Flagge einen Halbmond, fünf Sterne und ein Ornamentband am linken Rand?', answer: 'Turkmenistan' },
            { id: 'flags-2-400', category: 'Flaggen', points: 400, board: 2, prompt: 'Welche südostasiatische Nationalflagge zeigt im roten oberen Feld einen weißen Halbmond und fünf Sterne?', answer: 'Singapur' },
            { id: 'flags-2-600', category: 'Flaggen', points: 600, board: 2, prompt: 'Auf der Flagge welches Inselstaates sind die Umrisse des eigenen Staatsgebiets und zwei Olivenzweige abgebildet?', answer: 'Zypern' },
            { id: 'flags-2-1000', category: 'Flaggen', points: 1000, board: 2, prompt: 'Welches Land zeigt auf seiner Flagge einen goldenen Drachen namens Druk auf diagonal geteiltem gelb-orangen Grund?', answer: 'Bhutan' },
            { id: 'gaming-2-200', category: 'Gaming', points: 200, board: 2, prompt: 'Wie heißt der namenlose Protagonist des Rollenspiels Planescape: Torment von 1999?', answer: 'The Nameless One (der Namenlose)' },
            { id: 'gaming-2-400', category: 'Gaming', points: 400, board: 2, prompt: 'Welches Studio entwickelte zusammen mit LookingGlass Studios das Rollenspiel System Shock 2?', answer: 'Irrational Games' },
            { id: 'gaming-2-600', category: 'Gaming', points: 600, board: 2, prompt: 'Welcher britische Autor und Programmierer schrieb 1976 das ursprüngliche Textadventure Colossal Cave Adventure?', answer: 'Will Crowther' },
            { id: 'gaming-2-1000', category: 'Gaming', points: 1000, board: 2, prompt: 'Welcher Spieleentwickler schuf Akalabeth und die Ultima-Reihe und gilt als „Vater der Computer-Rollenspiele“?', answer: 'Richard Garriott (Lord British)' },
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
        this.currentQuestion = null;
        this.buzzedPlayerIds.clear();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
    }
}
