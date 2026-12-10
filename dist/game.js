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
            { id: 'general-100', category: 'Allgemeinwissen', points: 100, prompt: 'Welches Vitamin kann der menschliche Körper mithilfe von Sonnenlicht in der Haut bilden?', answer: 'Vitamin D (vor allem Vitamin D3)' },
            { id: 'general-200', category: 'Allgemeinwissen', points: 200, prompt: 'Wie heißt der Punkt im Erdinneren, an dem ein Erdbeben seinen Ursprung hat?', answer: 'Hypozentrum (Erdbebenherd)' },
            { id: 'general-300', category: 'Allgemeinwissen', points: 300, prompt: 'Welcher englische Physiker formulierte die drei klassischen Bewegungsgesetze?', answer: 'Isaac Newton' },
            { id: 'general-500', category: 'Allgemeinwissen', points: 500, prompt: 'Welches chemische Element hat die Ordnungszahl 74 und das Symbol W?', answer: 'Wolfram' },
            { id: 'kitchen-100', category: 'In der Küche', points: 100, prompt: 'Welche Getreideart ist die Grundlage für ein klassisches Risotto?', answer: 'Reis (typischerweise Sorten wie Arborio oder Carnaroli)' },
            { id: 'kitchen-200', category: 'In der Küche', points: 200, prompt: 'Wie heißt die französische Mischung aus gewürfelten Zwiebeln, Möhren und Sellerie, die oft als aromatische Basis dient?', answer: 'Mirepoix' },
            { id: 'kitchen-300', category: 'In der Küche', points: 300, prompt: 'Wie heißt der Teig, der durch wiederholtes Ausrollen und Falten mit Butter seine vielen Schichten erhält?', answer: 'Blätterteig' },
            { id: 'kitchen-500', category: 'In der Küche', points: 500, prompt: 'Wie heißt die Reaktion, bei der Zucker beim Erhitzen braun wird und typische Karamellaromen entwickelt?', answer: 'Karamellisierung' },
            { id: 'geography-100', category: 'Geografie', points: 100, prompt: 'Welcher große Fluss fließt durch Budapest und teilt die Stadt in Buda und Pest?', answer: 'Die Donau' },
            { id: 'geography-200', category: 'Geografie', points: 200, prompt: 'Welches Binnenland im Himalaya hat Thimphu als Hauptstadt?', answer: 'Bhutan' },
            { id: 'geography-300', category: 'Geografie', points: 300, prompt: 'Wie heißt die Meerenge zwischen der Iberischen Halbinsel und Nordafrika?', answer: 'Straße von Gibraltar' },
            { id: 'geography-500', category: 'Geografie', points: 500, prompt: 'Zu welchem Staat gehört die Exklave Nachitschewan, die zwischen Armenien, Iran und der Türkei liegt?', answer: 'Aserbaidschan' },
            { id: 'brands-100', category: 'Marken und Logos', points: 100, prompt: 'Welche deutsche Automarke verwendet einen dreizackigen Stern in einem Kreis als Logo?', answer: 'Mercedes-Benz' },
            { id: 'brands-200', category: 'Marken und Logos', points: 200, prompt: 'Welche schwedische Modemarke wurde 1947 als „Hennes“ gegründet und erhielt ihren heutigen Namen nach der Übernahme des Jagdausstatters Mauritz Widforss?', answer: 'H&M (Hennes & Mauritz)' },
            { id: 'brands-300', category: 'Marken und Logos', points: 300, prompt: 'Welche Luxusmarke ist für ihr ineinandergreifendes Doppel-C-Logo bekannt und nach ihrer Gründerin Gabrielle benannt?', answer: 'Chanel' },
            { id: 'brands-500', category: 'Marken und Logos', points: 500, prompt: 'Welcher Kamerahersteller entstand 1917 in Japan als Nippon Kōgaku Kōgyō und nahm später den Namen seiner bekannten Marke an?', answer: 'Nikon' },
            { id: 'flags-100', category: 'Flaggen', points: 100, prompt: 'Die Flagge welches nordischen Landes zeigt ein weißes Kreuz auf rotem Grund?', answer: 'Dänemark' },
            { id: 'flags-200', category: 'Flaggen', points: 200, prompt: 'Welches Land zeigt auf seiner Flagge einen grünen Zedernbaum zwischen zwei roten Streifen?', answer: 'Libanon' },
            { id: 'flags-300', category: 'Flaggen', points: 300, prompt: 'Auf der Flagge welches Landes sind ein Buch, eine Hacke und ein AK-47-Gewehr abgebildet?', answer: 'Mosambik' },
            { id: 'flags-500', category: 'Flaggen', points: 500, prompt: 'Welche beiden souveränen Staaten haben jeweils eine quadratische Nationalflagge?', answer: 'Die Schweiz und die Vatikanstadt' },
            { id: 'gaming-100', category: 'Gaming', points: 100, prompt: 'Wie heißt das Königreich, in dem die meisten Spiele der The-Legend-of-Zelda-Reihe spielen?', answer: 'Hyrule' },
            { id: 'gaming-200', category: 'Gaming', points: 200, prompt: 'Welches polnische Studio entwickelte die Videospielreihe The Witcher?', answer: 'CD Projekt Red' },
            { id: 'gaming-300', category: 'Gaming', points: 300, prompt: 'Wie heißt die Währung in Elden Ring, mit der Figuren aufsteigen und Gegenstände gekauft werden?', answer: 'Runen' },
            { id: 'gaming-500', category: 'Gaming', points: 500, prompt: 'In welchem Jahr erschien die Magnavox Odyssey, die erste kommerzielle Heimvideospielkonsole?', answer: '1972' },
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
