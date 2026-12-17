"use strict";
let game;
const app = document.querySelector('#app');
const roomFromUrl = new URLSearchParams(window.location.search).get('room');
const isGuestView = Boolean(roomFromUrl);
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
let guestBuzzPending = false;
let lastHostQuestionId = null;
let lastGuestQuestionId = null;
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
    if (multiplayerRoomId)
        sendNetworkMessage({ type: 'sync', state: createSharedGameState() });
}
function handleNetworkMessage(rawMessage) {
    var _a, _b, _c, _d;
    let message;
    try {
        message = JSON.parse(rawMessage);
    }
    catch (_e) {
        return;
    }
    switch (message.type) {
        case 'room-created': {
            multiplayerRoomId = message.roomId;
            game.players = [];
            game.activePlayerId = '';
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
            guestStatus = 'Du bist dabei. Warte auf die nächste Frage.';
            guestError = '';
            render();
            break;
        case 'state':
            if (isGuestView) {
                sharedGameState = message.state;
                if (guestBuzzPending && (!sharedGameState.buzzerIsOpen || sharedGameState.buzzedPlayerIds.includes(guestPlayerId !== null && guestPlayerId !== void 0 ? guestPlayerId : ''))) {
                    guestBuzzPending = false;
                }
                render();
            }
            break;
        case 'buzzer-won':
            if (!isGuestView && game.buzzIn(message.playerId)) {
                showToast(`${(_b = (_a = game.activePlayer) === null || _a === void 0 ? void 0 : _a.name) !== null && _b !== void 0 ? _b : 'Ein Spieler'} war zuerst am Buzzer!`);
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
                guestError = String((_c = message.message) !== null && _c !== void 0 ? _c : 'Ein Verbindungsfehler ist aufgetreten.');
                if (!guestPlayerId)
                    guestStatus = 'Bitte prüfe den Link und versuche es erneut.';
            }
            else
                showToast(String((_d = message.message) !== null && _d !== void 0 ? _d : 'Ein Verbindungsfehler ist aufgetreten.'));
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
    return `<button class="host-tools-toggle" data-action="toggle-host-tools" aria-label="Runden, Teams und Einladungslink" aria-expanded="${hostToolsOpen}" title="Runden, Teams und Einladungslink">☰</button>${hostToolsOpen ? `<aside class="host-tools-panel"><div class="host-tools-heading"><span class="section-kicker">HOST-STEUERUNG</span><button class="icon-button" data-action="toggle-host-tools" aria-label="Menü schließen">×</button></div>${renderBoardSwitcher()}<section class="teams-section"><div class="section-heading"><div><span class="section-kicker">PUNKTESTAND</span><h2>Nächsten Zug wählen</h2></div></div>${renderScoreboard()}</section>${renderInvitePanel()}</aside>` : ''}`;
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
        renderGuestView();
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
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const target = event.target instanceof Element ? event.target.closest('[data-action]') : null;
    if (!target || target.hasAttribute('disabled'))
        return;
    const action = target.dataset.action;
    switch (action) {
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
            game.selectQuestion((_a = target.dataset.questionId) !== null && _a !== void 0 ? _a : '');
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
            const answeringPlayerName = (_c = (_b = game.activePlayer) === null || _b === void 0 ? void 0 : _b.name) !== null && _c !== void 0 ? _c : 'das Team';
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
                showToast(`${(_e = (_d = game.activePlayer) === null || _d === void 0 ? void 0 : _d.name) !== null && _e !== void 0 ? _e : 'Das Team'} verliert ${formatPoints(penalty)} Punkte.`);
            }
            break;
        }
        case 'buzz-in':
            if (game.buzzIn((_f = target.dataset.playerId) !== null && _f !== void 0 ? _f : ''))
                showToast(`${(_h = (_g = game.activePlayer) === null || _g === void 0 ? void 0 : _g.name) !== null && _h !== void 0 ? _h : 'Ein Spieler'} ist am Buzzer!`);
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
    var _a;
    if (!(event.target instanceof HTMLFormElement) || event.target.id !== 'join-form')
        return;
    event.preventDefault();
    const formData = new FormData(event.target);
    const name = String((_a = formData.get('name')) !== null && _a !== void 0 ? _a : '').trim();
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
