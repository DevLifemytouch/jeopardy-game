"use strict";
const game = new JeopardyGame();
const app = document.querySelector('#app');
let timerInterval = null;
let timerDuration = 30;
let timerRemaining = timerDuration;
let timerRunning = false;
let toastMessage = '';
let toastTimeout = null;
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
function renderScoreboard() {
    const cards = game.players.map((player, index) => {
        const isActive = player.id === game.activePlayerId;
        const isCurrent = Boolean(game.currentQuestion && isActive);
        return `
      <button class="player-card ${isActive ? 'is-active' : ''} ${isCurrent ? 'is-current' : ''}" data-action="select-player" data-player-id="${escapeHtml(player.id)}" ${game.currentQuestion ? 'disabled' : ''} aria-pressed="${isActive}">
        <span class="player-marker marker-${index % 4}">${String(index + 1).padStart(2, '0')}</span>
        <span class="player-info"><span class="player-name">${escapeHtml(player.name)}</span><span class="player-caption">${isActive ? 'Am Zug' : 'Team'}</span></span>
        <strong class="player-score">${formatPoints(player.score)}<small> Pkt.</small></strong>
        ${isActive ? '<span class="active-dot" aria-label="Aktives Team"></span>' : ''}
      </button>`;
    }).join('');
    return `<section class="scoreboard" aria-label="Spielstand">${cards}<button class="add-player" data-action="add-player" aria-label="Team hinzufügen"><span>＋</span><small>Team</small></button></section>`;
}
function renderBoard() {
    const columns = game.categories.map((category, categoryIndex) => {
        const questions = game.values.map((points) => game.questions.find((question) => question.category === category && question.points === points));
        const cards = questions.map((question) => {
            if (!question)
                return '';
            const isUsed = game.completedQuestionIds.has(question.id);
            return `<button class="value-tile ${isUsed ? 'is-used' : ''}" data-action="open-question" data-question-id="${question.id}" ${isUsed ? 'disabled' : ''} aria-label="${escapeHtml(category)}, ${question.points} Punkte${isUsed ? ', bereits gespielt' : ''}">
        <span>${formatPoints(question.points)}</span>${isUsed ? '<span class="tile-check">✓</span>' : ''}
      </button>`;
        }).join('');
        return `<article class="category-column" style="--column-index:${categoryIndex}">
      <div class="category-heading"><span class="category-number">0${categoryIndex + 1}</span><h2>${escapeHtml(category)}</h2></div>
      <div class="value-list">${cards}</div>
    </article>`;
    }).join('');
    return `<section class="board-section" aria-label="Jeopardy-Spielbrett"><div class="board-grid">${columns}</div></section>`;
}
function renderQuestionDialog() {
    const question = game.currentQuestion;
    if (!question)
        return '';
    const progress = timerDuration > 0 ? Math.max(0, (timerRemaining / timerDuration) * 100) : 0;
    const activePlayerName = escapeHtml(game.activePlayer.name);
    const buzzerControls = game.buzzerIsOpen
        ? `<div class="buzzer-panel"><div class="buzzer-title"><span class="live-dot"></span><div><strong>Buzzer freigegeben</strong><small>Wer meldet sich als Nächstes?</small></div></div><div class="buzzer-buttons">${game.availableBuzzerPlayers.map((player, index) => `<button class="buzz-button" data-action="buzz-in" data-player-id="${escapeHtml(player.id)}"><span class="buzz-key">${index + 1}</span>${escapeHtml(player.name)} buzzert</button>`).join('')}</div></div>`
        : '';
    const exhaustedMessage = !game.canAnswer && !game.buzzerIsOpen
        ? '<div class="buzzer-empty"><span>Alle Teams hatten ihre Chance.</span> Reveale die Antwort oder schließe die Frage ab.</div>'
        : '';
    return `<div class="dialog-backdrop" role="presentation"><section class="question-dialog" role="dialog" aria-modal="true" aria-labelledby="question-title">
    <header class="dialog-header"><div class="dialog-breadcrumb"><span>${escapeHtml(question.category)}</span><i>·</i><strong>${formatPoints(question.points)} Punkte</strong></div><button class="icon-button close-dialog" data-action="cancel-question" aria-label="Frage schließen">×</button></header>
    <div class="question-body">
      <div class="question-main"><div class="eyebrow"><span class="eyebrow-line"></span>FRAGE</div><h2 id="question-title">${escapeHtml(question.prompt)}</h2>
        <div class="active-turn"><span class="turn-icon">↗</span><span>Gerade am Zug: <strong>${activePlayerName}</strong></span></div>
      </div>
      <aside class="timer-card"><div class="timer-label"><span class="timer-icon">◷</span>COUNTDOWN</div><div class="timer-display ${timerRemaining <= 5 && timerRunning ? 'is-urgent' : ''}" aria-live="polite">${String(Math.floor(timerRemaining / 60)).padStart(2, '0')}:${String(timerRemaining % 60).padStart(2, '0')}</div><div class="timer-track"><span style="width:${progress}%"></span></div>
        <div class="timer-controls"><select class="timer-select" aria-label="Countdown-Länge" ${timerRunning ? 'disabled' : ''}><option value="15" ${timerDuration === 15 ? 'selected' : ''}>15 Sekunden</option><option value="30" ${timerDuration === 30 ? 'selected' : ''}>30 Sekunden</option><option value="60" ${timerDuration === 60 ? 'selected' : ''}>60 Sekunden</option></select><button class="timer-toggle" data-action="toggle-timer">${timerRunning ? 'Pause' : timerRemaining === 0 ? 'Nochmal' : 'Starten'}</button><button class="timer-reset" data-action="reset-timer" aria-label="Countdown zurücksetzen" title="Zurücksetzen">↺</button></div>
      </aside>
    </div>
    <div class="host-answer"><div class="answer-label"><span class="answer-lock">◈</span><div><strong>Nur für den Host</strong><small>Die Lösung ist für dich sichtbar.</small></div></div><p>${escapeHtml(question.answer)}</p></div>
    ${game.publicAnswerVisible ? `<div class="revealed-answer"><span class="reveal-spark">✦</span><div><small>ANTWORT AUFGEDECKT</small><strong>${escapeHtml(question.answer)}</strong></div></div>` : `<button class="reveal-button" data-action="reveal-answer"><span>◉</span> Antwort für alle revealen</button>`}
    ${buzzerControls}${exhaustedMessage}
    ${toastMessage ? `<div class="toast-message" role="status">${escapeHtml(toastMessage)}</div>` : ''}
    <footer class="dialog-footer"><div class="footer-note">${game.canAnswer ? 'Bewerte die Antwort von ' + activePlayerName : game.buzzerIsOpen ? 'Warte auf den nächsten Buzzer' : 'Keine weiteren Buzzer verfügbar'}</div><div class="answer-actions"><button class="wrong-button" data-action="mark-wrong" ${game.canAnswer ? '' : 'disabled'}><span>×</span> Falsch <small>−${formatPoints(Math.ceil(question.points / 2))}</small></button><button class="correct-button" data-action="mark-correct" ${game.canAnswer ? '' : 'disabled'}><span>✓</span> Richtig <small>+${formatPoints(question.points)}</small></button></div><button class="finish-button" data-action="finish-question">Frage abschließen</button></footer>
  </section></div>`;
}
function render() {
    if (!app)
        return;
    const usedCount = game.completedQuestionIds.size;
    const totalCount = game.questions.length;
    app.innerHTML = `<main class="app-shell">
    <header class="topbar"><a class="brand" href="#" aria-label="Quiznacht Startseite"><span class="brand-mark"><span></span><span></span><span></span><span></span></span><span class="brand-name">QUIZ<span>NACHT</span></span><span class="brand-divider"></span><span class="brand-mode">HOST MODUS</span></a><div class="topbar-right"><span class="game-status"><span class="status-pulse"></span>SPIEL LÄUFT</span><button class="top-icon" data-action="help" title="Spielregeln" aria-label="Spielregeln">?</button></div></header>
    <section class="welcome-row"><div><div class="section-kicker"><span class="kicker-dash"></span>DER SPIELABEND GEHÖRT EUCH</div><h1>Das <span>Jeopardy</span>-Board<span class="title-period">.</span></h1><p class="welcome-copy">Wählt eine Kategorie, schnappt euch die Punkte und buzzer zuerst.</p></div><div class="round-progress"><div class="round-progress-top"><span>SPIELFORTSCHRITT</span><strong>${usedCount}<i> / </i>${totalCount}</strong></div><div class="round-track"><span style="width:${(usedCount / totalCount) * 100}%"></span></div><span class="round-caption">${usedCount === 0 ? 'Das Board wartet auf euch' : `${totalCount - usedCount} Fragen noch offen`}</span></div></section>
    <section class="teams-section"><div class="section-heading"><div><span class="section-kicker">PUNKTESTAND</span><h2>Die Teams</h2></div><span class="teams-hint">Wähle, wer die nächste Frage beantwortet <span>↗</span></span></div>${renderScoreboard()}</section>
    <section class="board-intro"><div><span class="section-kicker">DAS SPIELBRETT</span><h2>Wählt eure nächste Frage</h2></div><div class="board-legend"><span class="legend-dot"></span>Noch offen<span class="legend-used"></span>Gespielt</div></section>
    ${renderBoard()}
    <footer class="page-footer"><span><span class="footer-spark">✳</span> Ein guter Abend fängt mit einer guten Frage an.</span><span>QUIZNACHT <i>·</i> HOST BOARD</span></footer>
    ${renderQuestionDialog()}
    ${toastMessage && !game.currentQuestion ? `<div class="global-toast" role="status">${escapeHtml(toastMessage)}</div>` : ''}
    <div class="toast-host" aria-live="polite"></div>
  </main>`;
}
function onClick(event) {
    var _a, _b, _c;
    const target = event.target instanceof Element ? event.target.closest('[data-action]') : null;
    if (!target || target.hasAttribute('disabled'))
        return;
    const action = target.dataset.action;
    switch (action) {
        case 'open-question': {
            stopTimer();
            timerRemaining = timerDuration;
            game.selectQuestion((_a = target.dataset.questionId) !== null && _a !== void 0 ? _a : '');
            break;
        }
        case 'cancel-question':
            stopTimer();
            game.cancelQuestion();
            toastMessage = '';
            break;
        case 'select-player':
            game.selectActivePlayer((_b = target.dataset.playerId) !== null && _b !== void 0 ? _b : '');
            break;
        case 'add-player': {
            const name = window.prompt('Wie soll das Team heißen?');
            if (name && game.addPlayer(name))
                showToast(`${name.trim()} ist dabei!`);
            break;
        }
        case 'mark-correct': {
            const points = game.markCorrect();
            if (points !== null) {
                stopTimer();
                showToast(`Richtig! ${formatPoints(points)} Punkte für ${game.activePlayer.name}.`);
            }
            break;
        }
        case 'mark-wrong': {
            const penalty = game.markIncorrect();
            if (penalty !== null) {
                stopTimer();
                showToast(`${game.activePlayer.name} verliert ${formatPoints(penalty)} Punkte.`);
            }
            break;
        }
        case 'buzz-in':
            if (game.buzzIn((_c = target.dataset.playerId) !== null && _c !== void 0 ? _c : ''))
                showToast(`${game.activePlayer.name} ist am Buzzer!`);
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
    render();
}
function onChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || !target.matches('.timer-select'))
        return;
    timerDuration = Number(target.value);
    timerRemaining = timerDuration;
    render();
}
app.addEventListener('click', onClick);
app.addEventListener('change', onChange);
render();
