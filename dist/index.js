"use strict";
let game;
const app = document.querySelector('#app');
const roomFromUrl = new URLSearchParams(window.location.search).get('room');
const isGuestView = Boolean(roomFromUrl);
let selectedGame = null;
const chatDuellGame = new ChatDuellGame();
let timerInterval = null;
let timerDuration = 30;
let timerRemaining = timerDuration;
let timerRunning = false;
let toastMessage = '';
let toastTimeout = null;
let hostToolsOpen = false;
let multiplayerSocket = null;
let queuedMessages = [];
let multiplayerRoomId = null;
let inviteUrl = '';
let guestPlayerId = null;
let guestPlayerName = '';
let guestStatus = 'Bitte gib deinen Namen ein.';
let guestError = '';
let sharedGameState = null;
let chatDuellTeamAssignments = {};
let guestBuzzPending = false;
let lastHostQuestionId = null;
let lastGuestQuestionId = null;
let lastRenderedChatDuellQuestionId = null;
let lastRenderedChatDuellAnswerIds = new Set();
let chatDuellAudioContext = null;
if (!app)
    throw new Error('Die App-Oberfläche konnte nicht geladen werden.');
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => {
        const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
        return entities[character];
    });
}
function formatPoints(points) {
    return new Intl.NumberFormat('de-DE').format(points);
}
function chatDuellRoundPoints(question, revealedAnswerIds) {
    const revealed = new Set(revealedAnswerIds);
    return question.answers
        .filter((answer) => revealed.has(answer.id))
        .reduce((total, answer) => total + answer.points, 0);
}
function unlockChatDuellAudio() {
    try {
        if (typeof window.AudioContext !== 'function')
            return null;
        chatDuellAudioContext !== null && chatDuellAudioContext !== void 0 ? chatDuellAudioContext : (chatDuellAudioContext = new window.AudioContext());
        if (chatDuellAudioContext.state === 'suspended')
            void chatDuellAudioContext.resume().catch(() => undefined);
        return chatDuellAudioContext;
    }
    catch (_a) {
        return null;
    }
}
function playChatDuellBuzzer() {
    const audioContext = unlockChatDuellAudio();
    if (!audioContext)
        return;
    try {
        const startTime = audioContext.currentTime;
        const filter = audioContext.createBiquadFilter();
        const volume = audioContext.createGain();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1500, startTime);
        volume.gain.setValueAtTime(0.0001, startTime);
        volume.gain.exponentialRampToValueAtTime(0.32, startTime + 0.025);
        volume.gain.setValueAtTime(0.32, startTime + 0.34);
        volume.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55);
        filter.connect(volume);
        volume.connect(audioContext.destination);
        for (const frequency of [410, 480]) {
            const oscillator = audioContext.createOscillator();
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(frequency, startTime);
            oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.92, startTime + 0.4);
            oscillator.connect(filter);
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.56);
        }
    }
    catch (_a) {
        // Audio ist optional; ohne Browser-Audio bleibt das Spiel spielbar.
    }
}
function showToast(message) {
    toastMessage = message;
    if (toastTimeout !== null)
        window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
        toastMessage = '';
        render();
    }, 2800);
    render();
}
function stopTimer() {
    if (timerInterval !== null)
        window.clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;
}
function resetTimer() {
    stopTimer();
    timerRemaining = timerDuration;
}
function sendNetworkMessage(message) {
    const serialized = JSON.stringify(message);
    if (!multiplayerSocket || multiplayerSocket.readyState === WebSocket.CLOSED) {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        multiplayerSocket = new WebSocket(`${protocol}//${window.location.host}/ws`);
        multiplayerSocket.addEventListener('open', () => {
            for (const queuedMessage of queuedMessages)
                multiplayerSocket === null || multiplayerSocket === void 0 ? void 0 : multiplayerSocket.send(queuedMessage);
            queuedMessages = [];
            render();
        });
        multiplayerSocket.addEventListener('message', (event) => handleNetworkMessage(event.data));
        multiplayerSocket.addEventListener('close', () => {
            if (isGuestView && guestPlayerId) {
                guestError = 'Die Verbindung zum Host wurde unterbrochen.';
                render();
            }
        });
        multiplayerSocket.addEventListener('error', () => {
            guestError = 'Keine Verbindung zum Spielserver. Bitte versuche es erneut.';
            if (isGuestView && !guestPlayerId)
                guestStatus = 'Bitte versuche den Beitritt erneut.';
            render();
        });
    }
    if (multiplayerSocket.readyState === WebSocket.OPEN)
        multiplayerSocket.send(serialized);
    else
        queuedMessages.push(serialized);
}
function createSharedGameState() {
    const question = game.currentQuestion;
    return {
        gameMode: 'jeopardy',
        boardSetId: game.selectedBoardSetId,
        players: game.players.map(({ id, name, score }) => ({ id, name, score })),
        currentQuestion: question ? Object.assign({ id: question.id, category: question.category, points: question.points, prompt: question.prompt }, (game.publicAnswerVisible ? { answer: question.answer } : {})) : null,
        currentBoard: game.currentBoard,
        completedQuestionIds: [...game.completedQuestionIds],
        buzzedPlayerIds: [...game.buzzedPlayerIds],
        activePlayerId: game.activePlayerId,
        buzzerIsOpen: game.buzzerIsOpen,
        canAnswer: game.canAnswer,
        publicAnswerVisible: game.publicAnswerVisible,
        timerDuration,
        timerRemaining,
        timerRunning,
    };
}
function syncGameState() {
    if (!multiplayerRoomId)
        return;
    if (selectedGame === 'chatduell') {
        const question = chatDuellGame.currentQuestion;
        const currentBuzzerPlayer = chatDuellGame.phase === 'initial-answer'
            ? chatDuellGame.activePlayerId
            : '';
        const state = {
            gameMode: 'chatduell',
            players: game.players.map(({ id, name, score }) => ({ id, name, score })),
            currentQuestion: question ? { id: question.id, category: 'ChatDuell', points: 100, prompt: question.prompt } : null,
            currentBoard: 1,
            completedQuestionIds: [...chatDuellGame.usedQuestionIds],
            buzzedPlayerIds: currentBuzzerPlayer ? [currentBuzzerPlayer] : [],
            activePlayerId: chatDuellGame.activePlayerId,
            buzzerIsOpen: chatDuellGame.phase === 'initial-buzz',
            canAnswer: false,
            publicAnswerVisible: false,
            timerDuration: 30,
            timerRemaining: 30,
            timerRunning: false,
            chatDuell: {
                phase: chatDuellGame.phase,
                question: question ? {
                    id: question.id,
                    prompt: question.prompt,
                    answers: question.answers.map(({ id, text, points }) => ({ id, text, points })),
                } : null,
                teamAssignments: Object.assign({}, chatDuellTeamAssignments),
                allowedTeam: null,
                scores: Object.assign({}, chatDuellGame.scores),
                teamMembers: {
                    red: [...chatDuellGame.teamMembers.red],
                    blue: [...chatDuellGame.teamMembers.blue],
                },
                activeTeam: chatDuellGame.activeTeam,
                activePlayerName: chatDuellGame.activePlayerName,
                activePlayerId: chatDuellGame.activePlayerId,
                controlTeam: chatDuellGame.controlTeam,
                stealTeam: chatDuellGame.stealTeam,
                firstTeam: chatDuellGame.firstTeam,
                roundWinner: chatDuellGame.roundWinner,
                strikes: chatDuellGame.strikes,
                revealedAnswerIds: [...chatDuellGame.revealedAnswerIds],
                revealedAnswerTeams: Object.assign({}, chatDuellGame.revealedAnswerTeams),
                usedQuestionIds: [...chatDuellGame.usedQuestionIds],
            },
        };
        sendNetworkMessage({ type: 'sync', state });
        return;
    }
    sendNetworkMessage({ type: 'sync', state: createSharedGameState() });
}
function handleNetworkMessage(rawMessage) {
    var _a, _b, _c, _d, _e, _f;
    let message;
    try {
        message = JSON.parse(rawMessage);
    }
    catch (_g) {
        return;
    }
    switch (message.type) {
        case 'room-created': {
            multiplayerRoomId = message.roomId;
            game.players = [];
            game.activePlayerId = '';
            chatDuellTeamAssignments = {};
            const link = new URL(window.location.href);
            link.search = '';
            link.hash = '';
            link.searchParams.set('room', multiplayerRoomId !== null && multiplayerRoomId !== void 0 ? multiplayerRoomId : '');
            inviteUrl = link.toString();
            syncGameState();
            render();
            break;
        }
        case 'player-joined': {
            const player = message.player;
            if (player && game.addPlayer(player.name, player.id)) {
                syncGameState();
                render();
                showToast(`${player.name} ist beigetreten.`);
            }
            break;
        }
        case 'room-joined':
            guestPlayerId = message.player.id;
            guestPlayerName = message.player.name;
            sharedGameState = message.state;
            if (sharedGameState.boardSetId)
                game.selectBoardSet(sharedGameState.boardSetId);
            guestStatus = 'Du bist dabei. Warte auf die nächste Frage.';
            guestError = '';
            render();
            break;
        case 'state':
            if (isGuestView) {
                const previousPhase = (_a = sharedGameState === null || sharedGameState === void 0 ? void 0 : sharedGameState.chatDuell) === null || _a === void 0 ? void 0 : _a.phase;
                sharedGameState = message.state;
                if (sharedGameState.boardSetId)
                    game.selectBoardSet(sharedGameState.boardSetId);
                if (previousPhase === 'initial-buzz' && ((_b = sharedGameState.chatDuell) === null || _b === void 0 ? void 0 : _b.phase) === 'initial-answer')
                    playChatDuellBuzzer();
                if (guestBuzzPending && (!sharedGameState.buzzerIsOpen || sharedGameState.buzzedPlayerIds.includes(guestPlayerId !== null && guestPlayerId !== void 0 ? guestPlayerId : ''))) {
                    guestBuzzPending = false;
                }
                render();
            }
            break;
        case 'buzzer-won':
            if (!isGuestView && selectedGame === 'chatduell') {
                const player = game.players.find((item) => item.id === message.playerId);
                const team = player ? chatDuellTeamAssignments[player.id] : undefined;
                if (player && team && chatDuellGame.buzz(team, player.name, player.id)) {
                    playChatDuellBuzzer();
                    showToast(`${player.name} aus Team ${team === 'red' ? 'Rot' : 'Blau'} buzzert zuerst!`);
                    syncGameState();
                }
            }
            else if (!isGuestView && game.buzzIn(message.playerId)) {
                showToast(`${(_d = (_c = game.activePlayer) === null || _c === void 0 ? void 0 : _c.name) !== null && _d !== void 0 ? _d : 'Ein Spieler'} war zuerst am Buzzer!`);
                syncGameState();
            }
            render();
            break;
        case 'buzz-rejected':
            guestBuzzPending = false;
            guestStatus = 'Zu spät – der Buzzer ist bereits vergeben.';
            render();
            break;
        case 'room-closed':
            guestError = 'Der Host hat den Spielraum geschlossen.';
            sharedGameState = null;
            render();
            break;
        case 'error':
            if (isGuestView) {
                guestError = String((_e = message.message) !== null && _e !== void 0 ? _e : 'Ein Verbindungsfehler ist aufgetreten.');
                if (!guestPlayerId)
                    guestStatus = 'Bitte prüfe den Link und versuche es erneut.';
            }
            else
                showToast(String((_f = message.message) !== null && _f !== void 0 ? _f : 'Ein Verbindungsfehler ist aufgetreten.'));
            render();
            break;
        default:
            break;
    }
}
function renderScoreboard() {
    const cards = game.players.map((player, index) => {
        const isActive = player.id === game.activePlayerId;
        const isCurrent = Boolean(game.currentQuestion && isActive);
        return `
      <button class="player-card ${isActive ? 'is-active' : ''} ${isCurrent ? 'is-current' : ''}" data-action="select-active-player" data-player-id="${escapeHtml(player.id)}" ${isActive || game.currentQuestion ? 'disabled' : ''} aria-pressed="${isActive}" title="${isActive ? 'Aktuell am Zug' : 'Als Nächstes auswählen'}">
        <span class="player-marker marker-${index % 4}">${String(index + 1).padStart(2, '0')}</span>
        <span class="player-info"><span class="player-name">${escapeHtml(player.name)}</span><span class="player-caption">${isActive ? 'Am Zug' : 'Team'}</span></span>
        <strong class="player-score">${formatPoints(player.score)}<small> Pkt.</small></strong>
        ${isActive ? '<span class="active-dot" aria-label="Aktives Team"></span>' : ''}
      </button>`;
    }).join('');
    const emptyState = multiplayerRoomId && game.players.length === 0
        ? '<div class="empty-teams">Noch keine Mitspielenden – teile den Einladungslink.</div>'
        : '';
    const addPlayerButton = multiplayerRoomId ? '' : '<button class="add-player" data-action="add-player" aria-label="Team hinzufügen"><span>＋</span><small>Team</small></button>';
    return `<section class="scoreboard" aria-label="Spielstand">${cards}${emptyState}${addPlayerButton}</section>`;
}
function renderInvitePanel() {
    if (isGuestView)
        return '';
    if (!multiplayerRoomId) {
        return '<section class="invite-panel invite-prompt"><div><strong>Gemeinsam spielen?</strong><span>Erstelle einen Link, damit alle direkt auf ihren Geräten buzzern können.</span></div><button class="invite-button" data-action="create-room">↗ Multiplayer starten</button></section>';
    }
    return `<section class="invite-panel"><div class="invite-copy"><span class="section-kicker">SPIELRAUM ${escapeHtml(multiplayerRoomId)}</span><strong>Teile den Link mit den Mitspielenden</strong><span>${game.players.length} ${game.players.length === 1 ? 'Spieler' : 'Spieler'} verbunden</span></div><input class="invite-link" aria-label="Einladungslink" readonly value="${escapeHtml(inviteUrl)}"><button class="invite-button" data-action="copy-link">Link kopieren</button></section>`;
}
function renderBoardSwitcher() {
    const options = [1, 2].map((board) => {
        const isSelected = game.currentBoard === board;
        const points = board === 1 ? game.values : game.values.map((value) => value * 2);
        const pointsRange = `${formatPoints(points[0])}–${formatPoints(points[points.length - 1])} Punkte`;
        const description = board === 1 ? 'Ausgewogene Fragen' : 'Neue Kategorien · doppelte Werte';
        return `<button class="round-option ${isSelected ? 'is-selected' : ''}" data-action="select-board" data-board="${board}" ${isSelected || game.currentQuestion ? 'disabled' : ''} aria-pressed="${isSelected}"><strong>Runde ${board}</strong><span>${pointsRange}</span><small>${description}</small></button>`;
    }).join('');
    return `<section class="round-switcher" aria-label="Spielrunde auswählen"><div class="section-heading"><div><span class="section-kicker">SPIELRUNDE</span><h2>Board wählen</h2></div></div><div class="round-options">${options}</div></section>`;
}
function renderHostTools() {
    if (game.currentQuestion)
        return '';
    return `<button class="host-tools-toggle" data-action="toggle-host-tools" aria-label="Runden, Teams und Einladungslink" aria-expanded="${hostToolsOpen}" title="Runden, Teams und Einladungslink">☰</button>${hostToolsOpen ? `<aside class="host-tools-panel"><div class="host-tools-heading"><span class="section-kicker">HOST-STEUERUNG</span><button class="icon-button" data-action="toggle-host-tools" aria-label="Menü schließen">×</button></div>${renderBoardSwitcher()}<section class="teams-section"><div class="section-heading"><div><span class="section-kicker">PUNKTESTAND</span><h2>Nächsten Zug wählen</h2></div></div>${renderScoreboard()}</section>${renderInvitePanel()}<button class="mode-switch-button" data-action="back-to-games">Zur Spielauswahl</button></aside>` : ''}`;
}
function renderGameSelection() {
    if (!app)
        return;
    const jeopardyOptions = game.boardSetOptions.map((option, index) => {
        const roundOne = option.categoriesByBoard[1].join(' · ');
        const roundTwo = option.categoriesByBoard[2].join(' · ');
        return `<button class="game-mode-card game-mode-jeopardy game-mode-set" data-action="select-jeopardy" data-board-set="${option.id}">
        <span class="game-mode-topline"><span class="game-mode-number">${String(index + 1).padStart(2, '0')}</span><span class="game-mode-status">2 RUNDEN VERKNÜPFT</span></span>
        <span class="game-mode-art jeopardy-art" aria-hidden="true"><span>100</span><span>↔</span><span>200</span></span>
        <span class="game-mode-copy"><strong>JEOPARDY <small>${option.name}</small></strong><span class="game-mode-round-preview"><b>RUNDE 1</b> ${escapeHtml(roundOne)}</span><span class="game-mode-round-preview"><b>RUNDE 2</b> ${escapeHtml(roundTwo)}</span></span>
        <span class="game-mode-link">Set spielen <span aria-hidden="true">↗</span></span>
      </button>`;
    }).join('');
    app.innerHTML = `<main class="selection-shell">
    <header class="topbar"><a class="brand" href="/" aria-label="Quiznacht Startseite"><span class="brand-mark"><span></span><span></span><span></span><span></span></span><span class="brand-name">QUIZ<span>NACHT</span></span></a><span class="game-status"><span class="status-pulse"></span>SPIELMODI</span></header>
    <section class="selection-intro"><span class="section-kicker">WILLKOMMEN BEI QUIZNACHT</span><h1>Wählt euren <span>Spielmodus</span><span class="title-period">.</span></h1><p>Wählt ein Jeopardy-Set mit zwei fest verbundenen Runden oder startet ChatDuell.</p></section>
    <section class="game-mode-grid" aria-label="Spielmodus auswählen">
      ${jeopardyOptions}
      <button class="game-mode-card game-mode-chat" data-action="select-chatduell">
        <span class="game-mode-topline"><span class="game-mode-number">02</span><span class="game-mode-status">JETZT SPIELEN</span></span>
        <span class="game-mode-art chat-art" aria-hidden="true"><span>…</span><span>✦</span></span>
        <span class="game-mode-copy"><strong>CHATDUELL</strong><span>Erratet die beliebtesten Antworten, holt euch die Kontrolle und gewinnt den Steal.</span></span>
        <span class="game-mode-link">Duell starten <span aria-hidden="true">↗</span></span>
      </button>
    </section>
    <footer class="selection-footer"><span>FINDET EUREN FAVORITEN</span><span>QUIZNACHT <i>·</i> GEMEINSAM SPIELEN</span></footer>
  </main>`;
}
function renderChatDuellTeamAssignment() {
    if (!multiplayerRoomId) {
        return `<section class="invite-panel invite-prompt"><div><strong>Multiplayer-Lobby</strong><span>Erstelle einen Einladungslink, damit die vier Teammitglieder beitreten können.</span></div><button class="invite-button" data-action="create-room">↗ Lobby verbinden</button></section>`;
    }
    const teams = ['red', 'blue'];
    const teamCounts = {
        red: Object.values(chatDuellTeamAssignments).filter((team) => team === 'red').length,
        blue: Object.values(chatDuellTeamAssignments).filter((team) => team === 'blue').length,
    };
    const players = game.players.map((player) => {
        const assignedTeam = chatDuellTeamAssignments[player.id];
        const choices = teams.map((team) => `<button class="chatduell-assign-button team-${team} ${assignedTeam === team ? 'is-selected' : ''}" data-action="assign-chatduell-team" data-team="${team}" data-player-id="${escapeHtml(player.id)}" ${assignedTeam !== team && teamCounts[team] >= 2 ? 'disabled' : ''}>${team === 'red' ? 'Rot' : 'Blau'}</button>`).join('');
        return `<article class="chatduell-player-assignment"><div><strong>${escapeHtml(player.name)}</strong><span>${assignedTeam ? `Team ${assignedTeam === 'red' ? 'Rot' : 'Blau'}` : 'Noch nicht zugeteilt'}</span></div><div class="chatduell-assign-actions">${choices}<button class="chatduell-assign-button" data-action="assign-chatduell-team" data-team="none" data-player-id="${escapeHtml(player.id)}" ${assignedTeam ? '' : 'disabled'}>×</button></div></article>`;
    }).join('');
    const emptyState = players || '<p class="chatduell-lobby-empty">Noch keine Mitspielenden – teile den Einladungslink.</p>';
    const teamCards = teams.map((team) => {
        const members = game.players.filter((player) => chatDuellTeamAssignments[player.id] === team);
        return `<article class="chatduell-team-setup team-${team}"><span class="section-kicker">${team === 'red' ? 'TEAM ROT' : 'TEAM BLAU'} · ${members.length}/2</span><strong>${members.length ? members.map((player) => escapeHtml(player.name)).join(' · ') : 'Warte auf Zuteilung'}</strong></article>`;
    }).join('');
    const canStart = teamCounts.red === 2 && teamCounts.blue === 2 && chatDuellGame.questions.length > 0;
    return `<section class="chatduell-lobby">
    <div class="chatduell-lobby-heading"><div><span class="section-kicker">SPIELRAUM ${escapeHtml(multiplayerRoomId)}</span><h2>Teams zuteilen</h2></div><span class="teams-hint">Je zwei Personen pro Team</span></div>
    <div class="chatduell-invite-row"><input class="invite-link" aria-label="Einladungslink" readonly value="${escapeHtml(inviteUrl)}"><button class="invite-button" data-action="copy-link">Link kopieren</button></div>
    <div class="chatduell-assignment-grid"><section class="chatduell-player-list"><span class="section-kicker">BEITRETENDE SPIELER · ${game.players.length}</span>${emptyState}</section><div class="chatduell-team-slots">${teamCards}</div></div>
    <button class="invite-button chatduell-start-button" data-action="start-chatduell-round" ${canStart ? '' : 'disabled'}>Erste Frage starten <span aria-hidden="true">↗</span></button>
  </section>`;
}
function renderChatDuellSetup() {
    return `<main class="app-shell board-only chatduell-shell chatduell-setup">
    <header class="chatduell-topline"><a class="brand" href="/" aria-label="Quiznacht Startseite"><span class="brand-mark"><span></span><span></span><span></span><span></span></span><span class="brand-name">QUIZ<span>NACHT</span></span><span class="brand-divider"></span><span class="brand-mode">CHATDUELL</span></a><button class="host-tools-toggle" data-action="back-to-games" aria-label="Zur Spielauswahl">↶</button></header>
    ${renderChatDuellTeamAssignment()}
    <section class="chatduell-custom-editor"><div class="section-heading"><div><span class="section-kicker">FRAGENKATALOG</span><h2>Umfrage hinzufügen</h2></div><span class="teams-hint">${chatDuellGame.questions.length} Fragen · werden nacheinander gespielt</span></div>
      <form id="chatduell-question-form" class="chatduell-question-form"><label class="chatduell-prompt-input">Frage<input name="prompt" maxlength="180" required placeholder="z. B. Nenne etwas Orangenes."></label>
        <div class="chatduell-custom-answers">${Array.from({ length: 6 }, (_, index) => `<div class="chatduell-custom-answer"><label>Antwort ${index + 1}<input name="answer-${index + 1}" maxlength="60" required placeholder="Antwort"></label><label>Prozent<input name="points-${index + 1}" type="number" min="1" max="100" step="1" required placeholder="0–100"></label></div>`).join('')}</div>
        <p class="chatduell-custom-feedback" role="alert"></p><button class="invite-button" type="submit">Frage zum Katalog hinzufügen</button>
      </form>
    </section>
  </main>`;
}
function renderChatDuellAnswerBoard(question, revealedAnswerIds, revealedAnswerTeams) {
    if (lastRenderedChatDuellQuestionId !== question.id) {
        lastRenderedChatDuellQuestionId = question.id;
        lastRenderedChatDuellAnswerIds = new Set();
    }
    const revealed = new Set(revealedAnswerIds);
    const newlyRevealed = new Set(revealedAnswerIds.filter((answerId) => !lastRenderedChatDuellAnswerIds.has(answerId)));
    for (const answerId of revealedAnswerIds)
        lastRenderedChatDuellAnswerIds.add(answerId);
    const answerSlots = question.answers.map((answer, index) => {
        var _a, _b;
        return `<div class="chatduell-answer-slot ${revealed.has(answer.id) ? `is-revealed team-${(_a = revealedAnswerTeams[answer.id]) !== null && _a !== void 0 ? _a : 'none'} ${newlyRevealed.has(answer.id) ? 'is-newly-revealed' : ''}` : ''}">
    <span class="chatduell-answer-rank">${index + 1}</span><strong>${revealed.has(answer.id) ? escapeHtml((_b = answer.text) !== null && _b !== void 0 ? _b : '') : '???'}</strong>${revealed.has(answer.id) ? `<span>${answer.points}%</span>` : ''}
  </div>`;
    }).join('');
    return `<section class="chatduell-board" aria-label="Antwort-Rangliste">${answerSlots}</section>`;
}
function renderChatDuellTeamScoreboard(scores, members) {
    return `<section class="chatduell-scoreboard" aria-label="Punktestand">
    <article class="chatduell-team-score team-red"><span>TEAM ROT</span><strong>${formatPoints(scores.red)}</strong><small>${members.red.map(escapeHtml).join(' · ') || 'Noch nicht zugeteilt'}</small></article>
    <article class="chatduell-team-score team-blue"><span>TEAM BLAU</span><strong>${formatPoints(scores.blue)}</strong><small>${members.blue.map(escapeHtml).join(' · ') || 'Noch nicht zugeteilt'}</small></article>
  </section>`;
}
function chatDuellFocusTeam(state) {
    if (state.phase === 'initial-answer' || state.phase === 'challenge-answer')
        return state.activeTeam;
    if (state.phase === 'control')
        return state.controlTeam;
    if (state.phase === 'steal')
        return state.stealTeam;
    if (state.phase === 'round-over')
        return state.roundWinner;
    return null;
}
function renderChatDuellTeamRail(team, scores, members, state, focusTeam) {
    const isRed = team === 'red';
    const teamName = isRed ? 'ROT' : 'BLAU';
    let teamStatus = 'BEREIT';
    if (state.phase === 'initial-buzz')
        teamStatus = '⚡ FACE-OFF';
    else if (state.phase === 'steal')
        teamStatus = team === state.stealTeam ? 'STEAL-CHANCE' : 'IN CONTROL';
    else if (team === state.controlTeam || team === state.roundWinner || team === focusTeam)
        teamStatus = 'IN CONTROL';
    const lives = state.phase === 'steal'
        ? team === state.stealTeam ? 1 : 0
        : team === state.controlTeam ? Math.max(0, 3 - state.strikes) : 3;
    const playerCards = Array.from({ length: 2 }, (_, index) => {
        const name = members[team][index];
        if (!name)
            return `<div class="chatduell-player-card is-empty"><span class="chatduell-player-avatar">+</span><strong>Spieler wartet</strong></div>`;
        const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => { var _a; return (_a = part[0]) !== null && _a !== void 0 ? _a : ''; }).join('').toLocaleUpperCase('de-DE');
        const isActive = name === state.activePlayerName && focusTeam === team;
        return `<div class="chatduell-player-card ${isActive ? 'is-active' : ''}"><span class="chatduell-player-avatar">${escapeHtml(initials)}</span><strong>${escapeHtml(name)}</strong>${isActive ? '<small>AM ZUG</small>' : ''}</div>`;
    }).join('');
    return `<aside class="chatduell-team-rail team-${team} ${focusTeam === team ? 'is-focused' : ''}" aria-label="Team ${teamName}">
    <section class="chatduell-team-score team-${team} ${focusTeam === team ? 'is-focused' : ''}">
      <span class="chatduell-team-name">TEAM ${teamName}</span><strong>${formatPoints(scores[team])}<small>PTS</small></strong>
      <div class="chatduell-team-state"><span>${teamStatus}</span><span class="chatduell-lives"><small>LIVES:</small>${Array.from({ length: 3 }, (_, index) => `<i class="${index < lives ? 'is-alive' : ''}" aria-hidden="true">♥</i>`).join('')}</span></div>
    </section>
    <div class="chatduell-team-players">${playerCards}</div>
  </aside>`;
}
function renderChatDuellActivePlayer(name, team) {
    const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => { var _a; return (_a = part[0]) !== null && _a !== void 0 ? _a : ''; }).join('').toLocaleUpperCase('de-DE');
    return `<div class="chatduell-active-player ${team ? `team-${team}` : 'is-waiting'}"><span class="chatduell-active-avatar">${name ? escapeHtml(initials) : '↗'}</span><span><small>${name && team ? `TEAM ${team === 'red' ? 'ROT' : 'BLAU'} · AM ZUG` : 'BUZZER'}</small><strong>${name ? escapeHtml(name) : 'Warte auf den Buzzer'}</strong></span></div>`;
}
function renderChatDuellRound() {
    const question = chatDuellGame.currentQuestion;
    if (!question)
        return renderChatDuellSetup();
    const teamLabel = (team) => team === 'red' ? 'Team Rot' : team === 'blue' ? 'Team Blau' : 'Noch offen';
    const revealedAnswers = new Set(chatDuellGame.revealedAnswerIds);
    const sharedQuestion = {
        id: question.id,
        prompt: question.prompt,
        answers: question.answers.map(({ id, text, points }) => ({ id, text, points })),
    };
    const answerButtons = question.answers.filter((answer) => !revealedAnswers.has(answer.id)).map((answer) => `<button class="chatduell-answer-choice" data-action="chatduell-answer" data-answer-id="${escapeHtml(answer.id)}">
    <span>PLATZ ${question.answers.indexOf(answer) + 1}</span><strong>${escapeHtml(answer.text)}</strong><small>${answer.points}%</small>
  </button>`).join('');
    let turnMessage = '';
    let controls = '';
    if (chatDuellGame.phase === 'initial-buzz') {
        turnMessage = 'Der Buzzer ist offen. Beide Teams können buzzern.';
    }
    else if (chatDuellGame.phase === 'initial-answer') {
        turnMessage = `${chatDuellGame.activePlayerName} aus ${teamLabel(chatDuellGame.activeTeam)} nennt eine Antwort.`;
        controls = `<div class="chatduell-answer-choices">${answerButtons}<button class="chatduell-miss-button" data-action="chatduell-miss">Nicht auf der Liste</button></div>`;
    }
    else if (chatDuellGame.phase === 'challenge-answer') {
        const firstAnswer = question.answers.find((answer) => answer.id === chatDuellGame.firstAnswerId);
        turnMessage = firstAnswer
            ? `${chatDuellGame.activePlayerName} aus ${teamLabel(chatDuellGame.activeTeam)} ist automatisch dran und kann ${firstAnswer.text} (${firstAnswer.points}%) überbieten.`
            : `${chatDuellGame.activePlayerName} aus ${teamLabel(chatDuellGame.activeTeam)} kann direkt eine Antwort auf der Liste nennen.`;
        controls = `<div class="chatduell-answer-choices">${answerButtons}<button class="chatduell-miss-button" data-action="chatduell-miss">Nicht auf der Liste</button><button class="chatduell-miss-button" data-action="chatduell-skip-challenge">Team ${chatDuellGame.activeTeam === 'red' ? 'Rot' : 'Blau'} verzichtet</button></div>`;
    }
    else if (chatDuellGame.phase === 'control') {
        turnMessage = `${chatDuellGame.activePlayerName} aus ${teamLabel(chatDuellGame.controlTeam)} hat die Kontrolle. Fehler: ${chatDuellGame.strikes}/3.`;
        controls = `<div class="chatduell-answer-choices">${answerButtons}<button class="chatduell-miss-button" data-action="chatduell-miss">Nicht auf der Liste · Fehler ${chatDuellGame.strikes + 1}/3</button></div>`;
    }
    else if (chatDuellGame.phase === 'steal') {
        turnMessage = `${chatDuellGame.activePlayerName} aus ${teamLabel(chatDuellGame.stealTeam)} hat einen Steal-Versuch.`;
        controls = `<div class="chatduell-answer-choices">${answerButtons}<button class="chatduell-miss-button" data-action="chatduell-miss">Steal verfehlt</button></div>`;
    }
    else if (chatDuellGame.phase === 'round-over') {
        const roundPoints = chatDuellRoundPoints(sharedQuestion, chatDuellGame.revealedAnswerIds);
        turnMessage = chatDuellGame.roundWinner
            ? `${teamLabel(chatDuellGame.roundWinner)} gewinnt die Runde und erhält ${formatPoints(roundPoints)} Punkte.`
            : 'Beide Teams verfehlen die Tafel – in dieser Runde gibt es keine Punkte.';
        const hasNextQuestion = chatDuellGame.questions.some((item) => !chatDuellGame.usedQuestionIds.has(item.id));
        controls = `<div class="chatduell-round-result ${chatDuellGame.roundWinner ? `team-${chatDuellGame.roundWinner}` : ''}"><strong>${chatDuellGame.roundWinner ? `${teamLabel(chatDuellGame.roundWinner)} gewinnt!` : 'Keine Punkte in dieser Runde'}</strong>${hasNextQuestion ? '<button class="invite-button" data-action="start-chatduell-round">Nächste Frage starten</button>' : '<strong>Alle Fragen gespielt</strong>'}</div>`;
    }
    const questionNumber = chatDuellGame.usedQuestionIds.size;
    const viewState = {
        phase: chatDuellGame.phase,
        question: sharedQuestion,
        teamAssignments: chatDuellTeamAssignments,
        allowedTeam: null,
        scores: chatDuellGame.scores,
        teamMembers: chatDuellGame.teamMembers,
        activeTeam: chatDuellGame.activeTeam,
        activePlayerName: chatDuellGame.activePlayerName,
        activePlayerId: chatDuellGame.activePlayerId,
        controlTeam: chatDuellGame.controlTeam,
        stealTeam: chatDuellGame.stealTeam,
        firstTeam: chatDuellGame.firstTeam,
        roundWinner: chatDuellGame.roundWinner,
        strikes: chatDuellGame.strikes,
        revealedAnswerIds: chatDuellGame.revealedAnswerIds,
        revealedAnswerTeams: chatDuellGame.revealedAnswerTeams,
        usedQuestionIds: Array.from(chatDuellGame.usedQuestionIds),
    };
    const focusTeam = chatDuellFocusTeam(viewState);
    return `<main class="app-shell board-only chatduell-shell chatduell-playing team-focus-${focusTeam !== null && focusTeam !== void 0 ? focusTeam : 'none'}">
    <header class="chatduell-topline"><span class="chatduell-round-marker">ROUND ${questionNumber}</span><button class="host-tools-toggle" data-action="back-to-games" aria-label="Zur Spielauswahl">↶</button></header>
    <section class="chatduell-arena">
      ${renderChatDuellTeamRail('red', chatDuellGame.scores, chatDuellGame.teamMembers, viewState, focusTeam)}
      <div class="chatduell-center">
        <section class="chatduell-prompt-card"><h1>${escapeHtml(question.prompt)}</h1></section>
        <section class="chatduell-board-frame"><h2>ANSWERS</h2>${renderChatDuellAnswerBoard(sharedQuestion, chatDuellGame.revealedAnswerIds, chatDuellGame.revealedAnswerTeams)}</section>
        ${renderChatDuellActivePlayer(chatDuellGame.activePlayerName, focusTeam)}
        <section class="chatduell-host-panel"><div class="chatduell-turn-status"><span class="section-kicker">${chatDuellGame.phase === 'round-over' ? 'RUNDE BEENDET' : 'HOST-STEUERUNG'}</span><p role="status">${escapeHtml(turnMessage)}</p></div>${controls}</section>
      </div>
      ${renderChatDuellTeamRail('blue', chatDuellGame.scores, chatDuellGame.teamMembers, viewState, focusTeam)}
    </section>
  </main>`;
}
function renderChatDuellGuest() {
    if (!app || !(sharedGameState === null || sharedGameState === void 0 ? void 0 : sharedGameState.chatDuell))
        return;
    const state = sharedGameState.chatDuell;
    const question = state.question;
    const team = guestPlayerId ? state.teamAssignments[guestPlayerId] : undefined;
    const canBuzz = Boolean(guestPlayerId && team && sharedGameState.buzzerIsOpen && (!state.allowedTeam || state.allowedTeam === team)
        && !sharedGameState.buzzedPlayerIds.includes(guestPlayerId) && !guestBuzzPending);
    let status = !team ? 'Warte, bis der Host dich einem Team zuteilt.' : 'Warte auf die nächste Aktion.';
    if (canBuzz)
        status = 'Der Buzzer ist offen – jetzt buzzern!';
    else if (sharedGameState.buzzerIsOpen && team && state.allowedTeam && team !== state.allowedTeam)
        status = 'Das andere Team ist jetzt am Buzzer.';
    else if (guestBuzzPending)
        status = 'Buzzer wird gesendet …';
    else if (guestStatus.startsWith('Zu spät'))
        status = guestStatus;
    else if (state.phase === 'initial-answer' || state.phase === 'challenge-answer')
        status = `${state.activePlayerName} antwortet gerade.`;
    else if (state.phase === 'control')
        status = `${state.activePlayerName} aus Team ${state.controlTeam === 'red' ? 'Rot' : 'Blau'} hat die Kontrolle.`;
    else if (state.phase === 'steal')
        status = `${state.activePlayerName} versucht den Steal.`;
    else if (state.phase === 'round-over') {
        const roundPoints = question ? chatDuellRoundPoints(question, state.revealedAnswerIds) : 0;
        const winner = state.roundWinner ? `Team ${state.roundWinner === 'red' ? 'Rot' : 'Blau'} gewinnt die Runde und erhält ${formatPoints(roundPoints)} Punkte.` : 'In dieser Runde gibt es keine Punkte.';
        status = `${winner} Der Host startet gleich die nächste Frage.`;
    }
    else if (state.phase === 'initial-buzz')
        status = 'Beide Teams warten auf den ersten Buzzer.';
    if (!question) {
        app.innerHTML = `<main class="app-shell board-only chatduell-shell chatduell-guest"><header class="chatduell-topline"><span class="brand"><span class="brand-mark"><span></span><span></span><span></span><span></span></span><span class="brand-name">QUIZ<span>NACHT</span></span><span class="brand-divider"></span><span class="brand-mode">CHATDUELL</span></span></header>${renderChatDuellTeamScoreboard(state.scores, state.teamMembers)}<section class="chatduell-prompt-card"><span class="section-kicker">SPIELLOBBY</span><h1>Warte auf die erste Frage</h1><p>${escapeHtml(team ? `Du spielst in Team ${team === 'red' ? 'Rot' : 'Blau'}.` : status)}</p></section><section class="chatduell-host-panel"><p role="status">${escapeHtml(status)}</p></section></main>`;
        return;
    }
    const questionNumber = state.usedQuestionIds.length;
    const focusTeam = chatDuellFocusTeam(state);
    const activePlayerName = state.activePlayerName;
    app.innerHTML = `<main class="app-shell board-only chatduell-shell chatduell-playing chatduell-guest team-focus-${focusTeam !== null && focusTeam !== void 0 ? focusTeam : 'none'}">
    <header class="chatduell-topline"><span class="chatduell-round-marker">ROUND ${questionNumber}</span></header>
    <section class="chatduell-arena">
      ${renderChatDuellTeamRail('red', state.scores, state.teamMembers, state, focusTeam)}
      <div class="chatduell-center">
        <section class="chatduell-prompt-card"><h1>${escapeHtml(question.prompt)}</h1></section>
        <section class="chatduell-board-frame"><h2>ANSWERS</h2>${renderChatDuellAnswerBoard(question, state.revealedAnswerIds, state.revealedAnswerTeams)}</section>
        ${renderChatDuellActivePlayer(activePlayerName, focusTeam)}
        <section class="chatduell-host-panel chatduell-guest-controls"><div class="chatduell-turn-status"><span class="section-kicker">${canBuzz ? 'BUZZER FREIGEGEBEN' : 'SPIELSTATUS'}</span><p role="status">${escapeHtml(status)}</p></div>${canBuzz ? `<button class="player-buzzer chatduell-player-buzzer team-${team}" data-action="player-buzz">BUZZERN<span>${team === 'red' ? 'TEAM ROT' : 'TEAM BLAU'} · JETZT DRÜCKEN</span></button>` : ''}</section>
      </div>
      ${renderChatDuellTeamRail('blue', state.scores, state.teamMembers, state, focusTeam)}
    </section>
  </main>`;
}
function renderChatDuell() {
    if (!app)
        return;
    if (isGuestView) {
        renderChatDuellGuest();
        return;
    }
    app.innerHTML = chatDuellGame.phase === 'setup' ? renderChatDuellSetup() : renderChatDuellRound();
}
function updateChatDuellTeamMembers() {
    const playersForTeam = (team) => game.players.filter((player) => chatDuellTeamAssignments[player.id] === team);
    const redPlayers = playersForTeam('red');
    const bluePlayers = playersForTeam('blue');
    chatDuellGame.setTeamMembers(redPlayers.map((player) => player.name), bluePlayers.map((player) => player.name), redPlayers.map((player) => player.id), bluePlayers.map((player) => player.id));
}
function renderPlayerStrip(players, activePlayerId, currentPlayerId) {
    const cards = players.map((player, index) => {
        const isActive = player.id === activePlayerId;
        const isCurrent = player.id === currentPlayerId;
        const initials = player.name.trim().split(/\s+/).slice(0, 2).map((part) => { var _a; return (_a = part[0]) !== null && _a !== void 0 ? _a : ''; }).join('').toLocaleUpperCase('de-DE');
        return `<article class="player-tile player-tone-${index % 3} ${isActive ? 'is-active' : ''} ${isCurrent ? 'is-self' : ''}" ${isActive ? 'aria-current="true"' : ''}>
      <strong class="player-tile-score">${formatPoints(player.score)} <small>Pkt.</small></strong>
      <span class="player-tile-avatar" aria-hidden="true">${escapeHtml(initials)}</span>
      <span class="player-tile-name">${escapeHtml(player.name)}</span>
      <span class="player-tile-caption">${isCurrent ? 'DU' : isActive ? 'AM ZUG' : 'MITSPIELER'}</span>
    </article>`;
    }).join('');
    const emptyState = players.length ? '' : '<div class="player-strip-empty">Warte auf Mitspielende …</div>';
    return `<section class="player-strip" aria-label="Mitspielende und Punktestand">${cards}${emptyState}</section>`;
}
function renderGuestView() {
    var _a, _b;
    if (!app)
        return;
    if (!guestPlayerId) {
        app.innerHTML = `<main class="guest-shell"><header class="topbar"><a class="brand" href="/" aria-label="Quiznacht Startseite"><span class="brand-mark"><span></span><span></span><span></span><span></span></span><span class="brand-name">QUIZ<span>NACHT</span></span></a><span class="game-status"><span class="status-pulse"></span>SPIEL BEITRETEN</span></header><section class="guest-card"><span class="section-kicker">QUIZNACHT MULTIPLAYER</span><h1>Du bist eingeladen<span class="title-period">.</span></h1><p>Wähle deinen Namen und sei bereit, schneller als alle anderen zu buzzern.</p><form id="join-form" class="join-form"><label for="guest-name">Dein Name</label><input id="guest-name" name="name" maxlength="28" autocomplete="name" required placeholder="z. B. Alex" ${guestStatus === 'Verbindung wird hergestellt …' ? 'disabled' : ''}><button class="invite-button" type="submit" ${guestStatus === 'Verbindung wird hergestellt …' ? 'disabled' : ''}>Spiel beitreten</button></form><div class="guest-status" role="status">${escapeHtml(guestError || guestStatus)}</div></section></main>`;
        return;
    }
    const state = sharedGameState;
    app.innerHTML = `<main class="app-shell board-only shared-game-board">
    ${renderBoard(state)}
    ${renderPlayerStrip((_a = state === null || state === void 0 ? void 0 : state.players) !== null && _a !== void 0 ? _a : [], (_b = state === null || state === void 0 ? void 0 : state.activePlayerId) !== null && _b !== void 0 ? _b : '', guestPlayerId)}
    ${renderGuestQuestionDialog(state)}
    ${guestError ? `<div class="global-toast" role="status">${escapeHtml(guestError)}</div>` : ''}
  </main>`;
}
function renderGuestQuestionDialog(state) {
    var _a, _b, _c;
    const question = state === null || state === void 0 ? void 0 : state.currentQuestion;
    if (!question) {
        lastGuestQuestionId = null;
        return '';
    }
    const isEntering = lastGuestQuestionId !== question.id;
    const isQuestionFromWord = question.category === 'Was ist die Frage';
    lastGuestQuestionId = question.id;
    const activePlayer = state === null || state === void 0 ? void 0 : state.players.find((player) => player.id === state.activePlayerId);
    const isBuzzed = Boolean(guestPlayerId && (state === null || state === void 0 ? void 0 : state.buzzedPlayerIds.includes(guestPlayerId)));
    const canBuzz = Boolean((state === null || state === void 0 ? void 0 : state.buzzerIsOpen) && guestPlayerId && !isBuzzed && !guestBuzzPending);
    let status = isQuestionFromWord ? 'Der Host bewertet deine Frage.' : 'Der Host bewertet die Antwort.';
    if (state === null || state === void 0 ? void 0 : state.publicAnswerVisible)
        status = isQuestionFromWord ? 'Die Musterfrage wurde für alle aufgedeckt.' : 'Die Antwort wurde für alle aufgedeckt.';
    else if (canBuzz)
        status = 'Die Frage ist offen – buzzere jetzt!';
    else if ((state === null || state === void 0 ? void 0 : state.buzzerIsOpen) && isBuzzed)
        status = 'Du hast für diese Frage bereits gebuzzert.';
    else if (state === null || state === void 0 ? void 0 : state.buzzerIsOpen)
        status = 'Der Buzzer ist freigegeben. Die anderen können buzzern.';
    else if ((state === null || state === void 0 ? void 0 : state.canAnswer) && (activePlayer === null || activePlayer === void 0 ? void 0 : activePlayer.id) === guestPlayerId)
        status = isQuestionFromWord ? 'Du bist dran! Formuliere eine Frage zum gesuchten Wort.' : 'Du bist dran! Antworte laut dem Host.';
    else if ((state === null || state === void 0 ? void 0 : state.canAnswer) && activePlayer)
        status = `${activePlayer.name} ist gerade am Zug.`;
    const timerDuration = (_a = state === null || state === void 0 ? void 0 : state.timerDuration) !== null && _a !== void 0 ? _a : 30;
    const timerRemaining = (_b = state === null || state === void 0 ? void 0 : state.timerRemaining) !== null && _b !== void 0 ? _b : timerDuration;
    const timerProgress = timerDuration > 0 ? Math.max(0, (timerRemaining / timerDuration) * 100) : 0;
    return `<div class="dialog-backdrop guest-dialog-backdrop ${isEntering ? 'is-entering' : ''}" role="presentation"><section class="question-dialog guest-question-dialog ${isEntering ? 'is-entering' : ''}" role="dialog" aria-modal="true" aria-labelledby="guest-question-title">
    <header class="dialog-header"><div class="dialog-breadcrumb"><span>${escapeHtml(question.category)}</span><i>·</i><strong>${formatPoints(question.points)} Punkte</strong></div></header>
    <div class="question-body">
      <div class="question-main"><div class="eyebrow"><span class="eyebrow-line"></span>${isQuestionFromWord ? 'GESUCHTES WORT' : 'FRAGE'}</div><h2 id="guest-question-title">${escapeHtml(question.prompt)}</h2>
        <div class="active-turn"><span class="turn-icon">↗</span><span>Gerade am Zug: <strong>${escapeHtml((_c = activePlayer === null || activePlayer === void 0 ? void 0 : activePlayer.name) !== null && _c !== void 0 ? _c : 'Warte auf einen Buzzer')}</strong></span></div>
        <p class="guest-dialog-status" role="status">${escapeHtml(guestError || status)}</p>
      </div>
      <aside class="guest-question-side"><div class="timer-card guest-timer-card"><div class="timer-label"><span class="timer-icon">◷</span>COUNTDOWN</div><div class="timer-display ${timerRemaining <= 5 && (state === null || state === void 0 ? void 0 : state.timerRunning) ? 'is-urgent' : ''}">${String(Math.floor(timerRemaining / 60)).padStart(2, '0')}:${String(timerRemaining % 60).padStart(2, '0')}</div><div class="timer-track"><span style="width:${timerProgress}%"></span></div></div><div class="guest-buzzer-card"><span class="timer-label"><span class="live-dot"></span>MITMACHEN</span>${canBuzz ? '<button class="player-buzzer" data-action="player-buzz">BUZZERN<span>JETZT DRÜCKEN</span></button>' : `<p>${escapeHtml(isBuzzed ? 'Dein Buzzer für diese Frage ist schon verbraucht.' : guestBuzzPending ? 'Buzzer wird gesendet …' : 'Warte auf deine Chance.')}</p>`}</div></aside>
    </div>
    ${(state === null || state === void 0 ? void 0 : state.publicAnswerVisible) && question.answer ? `<div class="revealed-answer"><span class="reveal-spark">✦</span><div><small>${isQuestionFromWord ? 'MUSTERFRAGE AUFGEDECKT' : 'ANTWORT AUFGEDECKT'}</small><strong>${escapeHtml(question.answer)}</strong></div></div>` : `<div class="guest-answer-hidden"><span class="answer-lock">◈</span> ${isQuestionFromWord ? 'Die Musterfrage wird beim Aufdecken für alle angezeigt.' : 'Die Antwort wird beim Reveal für alle angezeigt.'}</div>`}
    <footer class="guest-dialog-footer">${escapeHtml(guestError || status)}</footer>
  </section></div>`;
}
function renderBoard(state = null) {
    var _a;
    const selectedBoard = (_a = state === null || state === void 0 ? void 0 : state.currentBoard) !== null && _a !== void 0 ? _a : game.currentBoard;
    const boardValues = selectedBoard === 2 ? game.values.map((value) => value * 2) : game.values;
    const categories = game.categoriesByBoard[selectedBoard];
    const columns = categories.map((category, categoryIndex) => {
        const questions = boardValues.map((points) => game.questions.find((question) => question.board === selectedBoard && question.category === category && question.points === points));
        const cards = questions.map((question) => {
            var _a;
            if (!question)
                return '';
            const isUsed = state ? state.completedQuestionIds.includes(question.id) : game.completedQuestionIds.has(question.id);
            const isCurrent = ((_a = state === null || state === void 0 ? void 0 : state.currentQuestion) === null || _a === void 0 ? void 0 : _a.id) === question.id;
            const isReadOnly = isGuestView;
            return `<button class="value-tile ${isUsed ? 'is-used' : ''} ${isCurrent ? 'is-current' : ''}" data-action="open-question" data-question-id="${question.id}" ${(isUsed || isReadOnly) ? 'disabled' : ''} aria-label="${escapeHtml(category)}, ${question.points} Punkte${isUsed ? ', bereits gespielt' : isCurrent ? ', aktuelle Frage' : ''}">
        <span>${formatPoints(question.points)}</span>
      </button>`;
        }).join('');
        return `<article class="category-column" style="--column-index:${categoryIndex}">
      <div class="category-heading"><h2>${escapeHtml(category)}</h2></div>
      <div class="value-list">${cards}</div>
    </article>`;
    }).join('');
    return `<section class="board-section" aria-label="Jeopardy-Spielbrett, Runde ${selectedBoard}"><div class="board-grid" style="--category-count:${categories.length}">${columns}</div></section>`;
}
function renderQuestionDialog() {
    var _a, _b;
    const question = game.currentQuestion;
    if (!question) {
        lastHostQuestionId = null;
        return '';
    }
    const isEntering = lastHostQuestionId !== question.id;
    lastHostQuestionId = question.id;
    const progress = timerDuration > 0 ? Math.max(0, (timerRemaining / timerDuration) * 100) : 0;
    const isQuestionFromWord = question.category === 'Was ist die Frage';
    const activePlayerName = escapeHtml((_b = (_a = game.activePlayer) === null || _a === void 0 ? void 0 : _a.name) !== null && _b !== void 0 ? _b : 'Warte auf einen Buzzer');
    const buzzerControls = game.buzzerIsOpen && !multiplayerRoomId
        ? `<div class="buzzer-panel"><div class="buzzer-title"><span class="live-dot"></span><div><strong>Buzzer freigegeben</strong><small>Wer meldet sich als Nächstes?</small></div></div><div class="buzzer-buttons">${game.availableBuzzerPlayers.map((player, index) => `<button class="buzz-button" data-action="buzz-in" data-player-id="${escapeHtml(player.id)}"><span class="buzz-key">${index + 1}</span>${escapeHtml(player.name)} buzzert</button>`).join('')}</div></div>`
        : '';
    const exhaustedMessage = !game.canAnswer && !game.buzzerIsOpen
        ? '<div class="buzzer-empty"><span>Alle Teams hatten ihre Chance.</span> Reveale die Antwort oder schließe die Frage ab.</div>'
        : '';
    return `<div class="dialog-backdrop ${isEntering ? 'is-entering' : ''}" role="presentation"><section class="question-dialog ${isEntering ? 'is-entering' : ''}" role="dialog" aria-modal="true" aria-labelledby="question-title">
    <header class="dialog-header"><div class="dialog-breadcrumb"><span>${escapeHtml(question.category)}</span><i>·</i><strong>${formatPoints(question.points)} Punkte</strong></div><button class="icon-button close-dialog" data-action="cancel-question" aria-label="Frage schließen">×</button></header>
    <div class="question-body">
      <div class="question-main"><div class="eyebrow"><span class="eyebrow-line"></span>${isQuestionFromWord ? 'GESUCHTES WORT' : 'FRAGE'}</div><h2 id="question-title">${escapeHtml(question.prompt)}</h2>
        <div class="active-turn"><span class="turn-icon">↗</span><span>Gerade am Zug: <strong>${activePlayerName}</strong></span></div>
      </div>
      <aside class="timer-card"><div class="timer-label"><span class="timer-icon">◷</span>COUNTDOWN</div><div class="timer-display ${timerRemaining <= 5 && timerRunning ? 'is-urgent' : ''}" aria-live="polite">${String(Math.floor(timerRemaining / 60)).padStart(2, '0')}:${String(timerRemaining % 60).padStart(2, '0')}</div><div class="timer-track"><span style="width:${progress}%"></span></div>
        <div class="timer-controls"><select class="timer-select" aria-label="Countdown-Länge" ${timerRunning ? 'disabled' : ''}><option value="15" ${timerDuration === 15 ? 'selected' : ''}>15 Sekunden</option><option value="30" ${timerDuration === 30 ? 'selected' : ''}>30 Sekunden</option><option value="60" ${timerDuration === 60 ? 'selected' : ''}>60 Sekunden</option></select><button class="timer-toggle" data-action="toggle-timer">${timerRunning ? 'Pause' : timerRemaining === 0 ? 'Nochmal' : 'Starten'}</button><button class="timer-reset" data-action="reset-timer" aria-label="Countdown zurücksetzen" title="Zurücksetzen">↺</button></div>
      </aside>
    </div>
    <div class="host-answer"><div class="answer-label"><span class="answer-lock">◈</span><div><strong>Nur für den Host</strong><small>${isQuestionFromWord ? 'Mögliche Frage zur Bewertung.' : 'Die Lösung ist für dich sichtbar.'}</small></div></div><p>${escapeHtml(question.answer)}</p></div>
    ${game.publicAnswerVisible ? `<div class="revealed-answer"><span class="reveal-spark">✦</span><div><small>${isQuestionFromWord ? 'MUSTERFRAGE AUFGEDECKT' : 'ANTWORT AUFGEDECKT'}</small><strong>${escapeHtml(question.answer)}</strong></div></div>` : `<button class="reveal-button" data-action="reveal-answer"><span>◉</span> ${isQuestionFromWord ? 'Musterfrage für alle anzeigen' : 'Antwort für alle revealen'}</button>`}
    ${buzzerControls}${exhaustedMessage}
    ${toastMessage ? `<div class="toast-message" role="status">${escapeHtml(toastMessage)}</div>` : ''}
    <footer class="dialog-footer"><div class="footer-note">${game.canAnswer ? game.publicAnswerVisible ? 'Bewerte die Antwort von ' + activePlayerName : 'Reveale die Antwort, bevor du Punkte vergibst' : multiplayerRoomId && game.buzzerIsOpen ? 'Spieler buzzern über ihre Geräte' : game.buzzerIsOpen ? 'Warte auf den nächsten Buzzer' : 'Keine weiteren Buzzer verfügbar'}</div><div class="answer-actions"><button class="wrong-button" data-action="mark-wrong" ${game.canAnswer ? '' : 'disabled'}><span>×</span> Falsch <small>−${formatPoints(Math.ceil(question.points / 2))}</small></button><button class="correct-button" data-action="mark-correct" ${game.canAnswer && game.publicAnswerVisible ? '' : 'disabled'}><span>✓</span> Richtig <small>+${formatPoints(question.points)}</small></button></div><button class="finish-button" data-action="finish-question">Frage abschließen</button></footer>
  </section></div>`;
}
function render() {
    if (!app)
        return;
    if (isGuestView) {
        if ((sharedGameState === null || sharedGameState === void 0 ? void 0 : sharedGameState.gameMode) === 'chatduell')
            renderChatDuell();
        else
            renderGuestView();
        return;
    }
    if (!selectedGame) {
        renderGameSelection();
        return;
    }
    if (selectedGame === 'chatduell') {
        renderChatDuell();
        return;
    }
    app.innerHTML = `<main class="app-shell board-only shared-game-board">
    ${renderBoard()}
    ${renderPlayerStrip(game.players, game.activePlayerId, null)}
    ${renderHostTools()}
    ${renderQuestionDialog()}
    ${toastMessage && !game.currentQuestion ? `<div class="global-toast" role="status">${escapeHtml(toastMessage)}</div>` : ''}
    <div class="toast-host" aria-live="polite"></div>
  </main>`;
}
function onClick(event) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const target = event.target instanceof Element ? event.target.closest('[data-action]') : null;
    if (!target || target.hasAttribute('disabled'))
        return;
    const action = target.dataset.action;
    if (action === 'select-chatduell' || selectedGame === 'chatduell' || isGuestView && (sharedGameState === null || sharedGameState === void 0 ? void 0 : sharedGameState.gameMode) === 'chatduell')
        unlockChatDuellAudio();
    switch (action) {
        case 'select-jeopardy':
            if (!game.selectBoardSet((_a = target.dataset.boardSet) !== null && _a !== void 0 ? _a : game.selectedBoardSetId))
                return;
            selectedGame = 'jeopardy';
            syncGameState();
            break;
        case 'select-chatduell':
            selectedGame = 'chatduell';
            if (!multiplayerRoomId)
                sendNetworkMessage({ type: 'create-room' });
            break;
        case 'back-to-games':
            selectedGame = null;
            hostToolsOpen = false;
            break;
        case 'start-chatduell-round': {
            updateChatDuellTeamMembers();
            if (chatDuellGame.phase === 'setup' && (Object.values(chatDuellTeamAssignments).filter((team) => team === 'red').length !== 2 || Object.values(chatDuellTeamAssignments).filter((team) => team === 'blue').length !== 2)) {
                showToast('Bitte teile zuerst je zwei Spielende den Teams zu.');
                return;
            }
            chatDuellGame.startNextRound();
            break;
        }
        case 'assign-chatduell-team': {
            const playerId = (_b = target.dataset.playerId) !== null && _b !== void 0 ? _b : '';
            const nextTeam = target.dataset.team;
            if (!game.players.some((player) => player.id === playerId) || !['red', 'blue', 'none'].includes(nextTeam !== null && nextTeam !== void 0 ? nextTeam : ''))
                break;
            if (nextTeam === 'none') {
                delete chatDuellTeamAssignments[playerId];
            }
            else {
                const team = nextTeam;
                const teamSize = Object.values(chatDuellTeamAssignments).filter((assignedTeam) => assignedTeam === team && chatDuellTeamAssignments[playerId] !== team).length;
                if (teamSize >= 2) {
                    showToast('Pro Team können zwei Personen zugeteilt werden.');
                    return;
                }
                chatDuellTeamAssignments[playerId] = team;
            }
            updateChatDuellTeamMembers();
            break;
        }
        case 'chatduell-answer':
            chatDuellGame.submitAnswer((_c = target.dataset.answerId) !== null && _c !== void 0 ? _c : null);
            break;
        case 'chatduell-miss':
            chatDuellGame.submitAnswer(null);
            break;
        case 'chatduell-skip-challenge':
            chatDuellGame.skipChallenge();
            break;
        case 'chatduell-next-round':
            chatDuellGame.startNextRound();
            break;
        case 'toggle-host-tools':
            hostToolsOpen = !hostToolsOpen;
            break;
        case 'select-board':
            game.selectBoard(Number(target.dataset.board));
            break;
        case 'select-active-player': {
            const player = game.players.find((item) => item.id === target.dataset.playerId);
            if (player && game.selectActivePlayer(player.id))
                showToast(`${player.name} ist als Nächstes dran.`);
            break;
        }
        case 'create-room':
            sendNetworkMessage({ type: 'create-room' });
            break;
        case 'copy-link':
            if (inviteUrl && navigator.clipboard) {
                void navigator.clipboard.writeText(inviteUrl).then(() => showToast('Einladungslink kopiert!')).catch(() => window.prompt('Teile diesen Link mit den Mitspielenden:', inviteUrl));
            }
            else if (inviteUrl) {
                window.prompt('Teile diesen Link mit den Mitspielenden:', inviteUrl);
            }
            break;
        case 'player-buzz':
            unlockChatDuellAudio();
            guestBuzzPending = true;
            guestStatus = 'Buzzer wird gesendet …';
            sendNetworkMessage({ type: 'buzz' });
            render();
            return;
        case 'rejoin':
            guestPlayerId = null;
            guestError = '';
            guestStatus = 'Bitte gib deinen Namen ein.';
            multiplayerSocket === null || multiplayerSocket === void 0 ? void 0 : multiplayerSocket.close();
            multiplayerSocket = null;
            render();
            return;
        case 'open-question': {
            stopTimer();
            timerRemaining = timerDuration;
            hostToolsOpen = false;
            game.selectQuestion((_d = target.dataset.questionId) !== null && _d !== void 0 ? _d : '');
            break;
        }
        case 'cancel-question':
            stopTimer();
            game.cancelQuestion();
            toastMessage = '';
            break;
        case 'add-player': {
            const name = window.prompt('Wie soll das Team heißen?');
            if (name && game.addPlayer(name))
                showToast(`${name.trim()} ist dabei!`);
            break;
        }
        case 'mark-correct': {
            const answeringPlayerName = (_f = (_e = game.activePlayer) === null || _e === void 0 ? void 0 : _e.name) !== null && _f !== void 0 ? _f : 'das Team';
            const points = game.markCorrect();
            if (points !== null) {
                stopTimer();
                showToast(`Richtig! ${formatPoints(points)} Punkte für ${answeringPlayerName}.`);
            }
            break;
        }
        case 'mark-wrong': {
            const penalty = game.markIncorrect();
            if (penalty !== null) {
                stopTimer();
                showToast(`${(_h = (_g = game.activePlayer) === null || _g === void 0 ? void 0 : _g.name) !== null && _h !== void 0 ? _h : 'Das Team'} verliert ${formatPoints(penalty)} Punkte.`);
            }
            break;
        }
        case 'buzz-in':
            if (game.buzzIn((_j = target.dataset.playerId) !== null && _j !== void 0 ? _j : ''))
                showToast(`${(_l = (_k = game.activePlayer) === null || _k === void 0 ? void 0 : _k.name) !== null && _l !== void 0 ? _l : 'Ein Spieler'} ist am Buzzer!`);
            break;
        case 'reveal-answer':
            game.revealAnswer();
            break;
        case 'finish-question':
            stopTimer();
            game.finishWithoutScore();
            toastMessage = '';
            break;
        case 'toggle-timer':
            if (timerRunning) {
                stopTimer();
            }
            else {
                if (timerRemaining === 0)
                    timerRemaining = timerDuration;
                timerRunning = true;
                timerInterval = window.setInterval(() => {
                    timerRemaining = Math.max(0, timerRemaining - 1);
                    if (timerRemaining === 0)
                        stopTimer();
                    syncGameState();
                    render();
                }, 1000);
            }
            break;
        case 'reset-timer':
            resetTimer();
            break;
        case 'help':
            showToast('Falsche Antwort? Die Hälfte der Punkte wird abgezogen und die anderen Teams können buzzern.');
            break;
        default:
            return;
    }
    syncGameState();
    render();
}
function onSubmit(event) {
    var _a, _b;
    if (!(event.target instanceof HTMLFormElement))
        return;
    event.preventDefault();
    if (event.target.id === 'chatduell-question-form') {
        const formData = new FormData(event.target);
        const answers = Array.from({ length: 6 }, (_, index) => {
            var _a;
            return ({
                text: String((_a = formData.get(`answer-${index + 1}`)) !== null && _a !== void 0 ? _a : ''),
                points: Number(formData.get(`points-${index + 1}`)),
            });
        });
        const feedback = event.target.querySelector('.chatduell-custom-feedback');
        if (answers.reduce((total, answer) => total + answer.points, 0) !== 100) {
            if (feedback)
                feedback.textContent = 'Die fünf Prozentwerte müssen zusammen genau 100 ergeben.';
            return;
        }
        if (!chatDuellGame.addQuestion(String((_a = formData.get('prompt')) !== null && _a !== void 0 ? _a : ''), answers)) {
            if (feedback)
                feedback.textContent = 'Bitte gib sechs unterschiedliche Antworten mit gültigen Prozentwerten ein.';
            return;
        }
        render();
        return;
    }
    if (event.target.id !== 'join-form')
        return;
    unlockChatDuellAudio();
    const formData = new FormData(event.target);
    const name = String((_b = formData.get('name')) !== null && _b !== void 0 ? _b : '').trim();
    if (!name || !roomFromUrl)
        return;
    guestPlayerName = name;
    guestStatus = 'Verbindung wird hergestellt …';
    guestError = '';
    guestBuzzPending = false;
    sendNetworkMessage({ type: 'join-room', roomId: roomFromUrl, name });
    render();
}
function onChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || !target.matches('.timer-select'))
        return;
    timerDuration = Number(target.value);
    timerRemaining = timerDuration;
    syncGameState();
    render();
}
app.addEventListener('click', onClick);
app.addEventListener('change', onChange);
app.addEventListener('submit', onSubmit);
async function loadQuestionCatalog() {
    try {
        const response = await fetch('/questions.json');
        if (!response.ok)
            throw new Error('Der Fragenkatalog konnte nicht geladen werden.');
        const catalog = await response.json();
        game = new JeopardyGame(catalog);
        render();
    }
    catch (_a) {
        if (!app)
            return;
        app.innerHTML = '<main class="app-shell"><p role="alert">Der Fragenkatalog konnte nicht geladen werden. Bitte prüfe die Datei questions.json.</p></main>';
    }
}
void loadQuestionCatalog();
