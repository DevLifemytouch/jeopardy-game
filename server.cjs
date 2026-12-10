const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { WebSocketServer, WebSocket } = require('ws');

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function createGameServer({ publicDir = __dirname } = {}) {
  const root = path.resolve(publicDir);
  const rooms = new Map();
  const server = http.createServer((request, response) => {
    if (request.method !== 'GET') {
      response.writeHead(405).end('Method not allowed');
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      response.writeHead(400).end('Bad request');
      return;
    }
    if (pathname === '/') pathname = '/index.html';
    const filePath = path.resolve(root, `.${pathname}`);
    if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    fs.readFile(filePath, (error, content) => {
      if (error) {
        response.writeHead(error.code === 'ENOENT' ? 404 : 500).end('Not found');
        return;
      }
      response.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath)] ?? 'application/octet-stream' });
      response.end(content);
    });
  });
  const webSocketServer = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    let pathname;
    try {
      pathname = new URL(request.url, 'http://localhost').pathname;
    } catch {
      socket.destroy();
      return;
    }
    if (pathname !== '/ws') {
      socket.destroy();
      return;
    }
    webSocketServer.handleUpgrade(request, socket, head, (client) => {
      webSocketServer.emit('connection', client, request);
    });
  });

  function send(socket, message) {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  }

  function publicState(room) {
    if (!room.state) {
      return {
        players: [...room.players.values()].map(({ id, name, score }) => ({ id, name, score })),
        currentQuestion: null,
        currentBoard: 1,
        completedQuestionIds: [],
        buzzedPlayerIds: [],
        activePlayerId: '',
        buzzerIsOpen: false,
        canAnswer: false,
        publicAnswerVisible: false,
        timerDuration: 30,
        timerRemaining: 30,
        timerRunning: false,
      };
    }
    return room.state;
  }

  function broadcastState(room) {
    const message = { type: 'state', state: publicState(room) };
    for (const player of room.players.values()) {
      if (player.socket) send(player.socket, message);
    }
  }

  function sanitizeState(input, room) {
    if (!input || typeof input !== 'object' || !Array.isArray(input.players)) return null;
    const scoreById = new Map(input.players
      .filter((player) => player && typeof player.id === 'string' && Number.isFinite(player.score))
      .map((player) => [player.id, player.score]));
    const players = [...room.players.values()].map((player) => {
      player.score = scoreById.get(player.id) ?? player.score;
      return { id: player.id, name: player.name, score: player.score };
    });
    let currentQuestion = null;
    if (input.currentQuestion && typeof input.currentQuestion === 'object') {
      const { id, category, points, prompt } = input.currentQuestion;
      if (typeof id === 'string' && typeof category === 'string' && typeof prompt === 'string' && Number.isFinite(points)) {
        currentQuestion = {
          id: id.slice(0, 100),
          category: category.slice(0, 100),
          points,
          prompt: prompt.slice(0, 1000),
        };
        if (input.publicAnswerVisible && typeof input.currentQuestion.answer === 'string') {
          currentQuestion.answer = input.currentQuestion.answer.slice(0, 1000);
        }
      }
    }
    const knownPlayerIds = new Set(players.map((player) => player.id));
    return {
      players,
      currentQuestion,
      currentBoard: input.currentBoard === 2 ? 2 : 1,
      completedQuestionIds: Array.isArray(input.completedQuestionIds)
        ? input.completedQuestionIds.filter((id) => typeof id === 'string').slice(0, 100)
        : [],
      buzzedPlayerIds: Array.isArray(input.buzzedPlayerIds)
        ? input.buzzedPlayerIds.filter((id) => knownPlayerIds.has(id))
        : [],
      activePlayerId: knownPlayerIds.has(input.activePlayerId) ? input.activePlayerId : '',
      buzzerIsOpen: Boolean(input.buzzerIsOpen && currentQuestion),
      canAnswer: Boolean(input.canAnswer && currentQuestion),
      publicAnswerVisible: Boolean(input.publicAnswerVisible && currentQuestion?.answer),
      timerDuration: Number.isFinite(input.timerDuration) ? Math.min(60, Math.max(1, input.timerDuration)) : 30,
      timerRemaining: Number.isFinite(input.timerRemaining)
        ? Math.min(Number.isFinite(input.timerDuration) ? Math.min(60, Math.max(1, input.timerDuration)) : 30, Math.max(0, input.timerRemaining))
        : Number.isFinite(input.timerDuration) ? Math.min(60, Math.max(1, input.timerDuration)) : 30,
      timerRunning: Boolean(input.timerRunning && currentQuestion && Number.isFinite(input.timerRemaining) && input.timerRemaining > 0),
    };
  }

  function detach(socket) {
    const room = rooms.get(socket.roomId);
    if (!room) return;
    if (socket.role === 'host') {
      for (const player of room.players.values()) {
        if (player.socket) send(player.socket, { type: 'room-closed' });
      }
      rooms.delete(room.id);
      return;
    }
    const player = room.players.get(socket.playerId);
    if (player?.socket === socket) player.socket = null;
  }

  webSocketServer.on('connection', (socket) => {
    socket.on('message', (rawMessage) => {
      let message;
      try {
        message = JSON.parse(rawMessage.toString());
      } catch {
        send(socket, { type: 'error', message: 'Ungültige Nachricht.' });
        return;
      }

      if (message.type === 'create-room') {
        if (socket.roomId) detach(socket);
        let roomId;
        do {
          roomId = crypto.randomBytes(4).toString('hex').slice(0, 6).toUpperCase();
        } while (rooms.has(roomId));
        const room = { id: roomId, host: socket, players: new Map(), state: null };
        rooms.set(roomId, room);
        socket.roomId = roomId;
        socket.role = 'host';
        send(socket, { type: 'room-created', roomId });
        return;
      }

      if (message.type === 'join-room') {
        const roomId = typeof message.roomId === 'string' ? message.roomId.toUpperCase() : '';
        const room = rooms.get(roomId);
        const name = typeof message.name === 'string' ? message.name.trim().slice(0, 28) : '';
        if (!room || room.host.readyState !== WebSocket.OPEN) {
          send(socket, { type: 'error', message: 'Dieser Spielraum ist nicht mehr verfügbar.' });
          return;
        }
        if (!name) {
          send(socket, { type: 'error', message: 'Bitte gib einen Namen ein.' });
          return;
        }
        const player = { id: crypto.randomUUID(), name, score: 0, socket };
        room.players.set(player.id, player);
        if (room.state) {
          room.state.players.push({ id: player.id, name, score: 0 });
        }
        socket.roomId = roomId;
        socket.role = 'player';
        socket.playerId = player.id;
        send(room.host, { type: 'player-joined', player: { id: player.id, name, score: 0 } });
        send(socket, { type: 'room-joined', roomId, player: { id: player.id, name, score: 0 }, state: publicState(room) });
        broadcastState(room);
        return;
      }

      const room = rooms.get(socket.roomId);
      if (!room) {
        send(socket, { type: 'error', message: 'Erstelle oder betrete zuerst einen Spielraum.' });
        return;
      }
      if (message.type === 'sync' && socket.role === 'host') {
        const nextState = sanitizeState(message.state, room);
        if (!nextState) {
          send(socket, { type: 'error', message: 'Der Spielstand konnte nicht synchronisiert werden.' });
          return;
        }
        room.state = nextState;
        broadcastState(room);
        return;
      }
      if (message.type === 'buzz' && socket.role === 'player') {
        const player = room.players.get(socket.playerId);
        const state = room.state;
        if (!player || player.socket !== socket || !state?.currentQuestion || !state.buzzerIsOpen || state.buzzedPlayerIds.includes(player.id)) {
          send(socket, { type: 'buzz-rejected' });
          if (state) send(socket, { type: 'state', state: publicState(room) });
          return;
        }
        state.activePlayerId = player.id;
        state.buzzedPlayerIds.push(player.id);
        state.buzzerIsOpen = false;
        state.canAnswer = true;
        send(room.host, { type: 'buzzer-won', playerId: player.id });
        broadcastState(room);
      }
    });
    socket.on('close', () => detach(socket));
  });

  return { server, webSocketServer, rooms };
}

if (require.main === module) {
  const { server } = createGameServer();
  const port = Number(process.env.PORT ?? 3000);
  server.listen(port, '0.0.0.0', () => {
    console.log(`Jeopardy läuft auf http://localhost:${port}`);
  });
}

module.exports = { createGameServer };