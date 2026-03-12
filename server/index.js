const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { createGame, placeTiles, skipTurn, swapTiles, forfeitGame } = require('./utils/gameEngine');
const { validateWord } = require('./utils/dictionary');
const { generateDailyChallenge } = require('./utils/dailyChallenge');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
}

// In-memory storage
const games = new Map();
const players = new Map();
const lobbies = new Map();
const dailyChallenges = new Map();
const leaderboard = [];

// Generate daily challenge
function refreshDailyChallenge() {
  const today = new Date().toISOString().split('T')[0];
  if (!dailyChallenges.has(today)) {
    dailyChallenges.set(today, generateDailyChallenge());
  }
  return dailyChallenges.get(today);
}

// REST API Routes
app.get('/api/leaderboard', (req, res) => {
  res.json(leaderboard.sort((a, b) => b.elo - a.elo).slice(0, 50));
});

app.get('/api/daily-challenge', (req, res) => {
  res.json(refreshDailyChallenge());
});

app.post('/api/daily-challenge/submit', (req, res) => {
  const { playerId, words, score } = req.body;
  const today = new Date().toISOString().split('T')[0];
  const challenge = dailyChallenges.get(today);
  if (challenge) {
    if (!challenge.submissions) challenge.submissions = [];
    challenge.submissions.push({ playerId, words, score, time: Date.now() });
    challenge.submissions.sort((a, b) => b.score - a.score);
    res.json({ rank: challenge.submissions.findIndex(s => s.playerId === playerId) + 1, total: challenge.submissions.length });
  } else {
    res.status(404).json({ error: 'No challenge today' });
  }
});

// Socket.IO - Real-time game logic
io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on('register', ({ username, avatar }) => {
    const player = {
      id: socket.id,
      username: username || `Player_${socket.id.slice(0, 5)}`,
      avatar: avatar || 'default',
      elo: 1000,
      wins: 0,
      losses: 0,
      wordsPlayed: 0,
      bestWord: { word: '', score: 0 },
      tileSkin: 'classic',
      boardTheme: 'classic'
    };
    players.set(socket.id, player);
    socket.emit('registered', player);
  });

  socket.on('update-cosmetics', ({ tileSkin, boardTheme }) => {
    const player = players.get(socket.id);
    if (player) {
      if (tileSkin) player.tileSkin = tileSkin;
      if (boardTheme) player.boardTheme = boardTheme;
      socket.emit('cosmetics-updated', { tileSkin: player.tileSkin, boardTheme: player.boardTheme });
    }
  });

  // Lobby management
  socket.on('create-lobby', ({ mode, settings }) => {
    const lobbyId = uuidv4().slice(0, 8).toUpperCase();
    const lobby = {
      id: lobbyId,
      host: socket.id,
      players: [socket.id],
      mode: mode || 'classic', // classic, blitz, powerplay
      settings: {
        timeLimit: settings?.timeLimit || 0, // 0 = no limit
        powerTiles: settings?.powerTiles !== false,
        letterForge: settings?.letterForge !== false,
        ...settings
      },
      status: 'waiting'
    };
    lobbies.set(lobbyId, lobby);
    socket.join(`lobby:${lobbyId}`);
    socket.emit('lobby-created', lobby);
  });

  socket.on('join-lobby', ({ lobbyId }) => {
    const lobby = lobbies.get(lobbyId);
    if (!lobby) return socket.emit('error', { message: 'Lobby not found' });
    if (lobby.players.length >= 4) return socket.emit('error', { message: 'Lobby full' });
    if (lobby.status !== 'waiting') return socket.emit('error', { message: 'Game already started' });

    lobby.players.push(socket.id);
    socket.join(`lobby:${lobbyId}`);
    io.to(`lobby:${lobbyId}`).emit('lobby-updated', {
      ...lobby,
      playerDetails: lobby.players.map(id => players.get(id)).filter(Boolean)
    });
  });

  socket.on('quick-match', () => {
    // Find an open lobby or create one
    let found = null;
    for (const [id, lobby] of lobbies) {
      if (lobby.status === 'waiting' && lobby.players.length < 2 && lobby.mode === 'classic') {
        found = lobby;
        break;
      }
    }
    if (found) {
      found.players.push(socket.id);
      socket.join(`lobby:${found.id}`);
      io.to(`lobby:${found.id}`).emit('lobby-updated', {
        ...found,
        playerDetails: found.players.map(id => players.get(id)).filter(Boolean)
      });
      // Auto-start when 2 players join via quick match
      if (found.players.length >= 2) {
        startGame(found.id);
      }
    } else {
      const lobbyId = uuidv4().slice(0, 8).toUpperCase();
      const lobby = {
        id: lobbyId,
        host: socket.id,
        players: [socket.id],
        mode: 'classic',
        settings: { timeLimit: 0, powerTiles: true, letterForge: true },
        status: 'waiting'
      };
      lobbies.set(lobbyId, lobby);
      socket.join(`lobby:${lobbyId}`);
      socket.emit('lobby-created', lobby);
      socket.emit('waiting-for-opponent');
    }
  });

  socket.on('start-game', ({ lobbyId }) => {
    const lobby = lobbies.get(lobbyId);
    if (!lobby || lobby.host !== socket.id) return;
    if (lobby.players.length < 2) return socket.emit('error', { message: 'Need at least 2 players' });
    startGame(lobbyId);
  });

  function startGame(lobbyId) {
    const lobby = lobbies.get(lobbyId);
    if (!lobby) return;
    lobby.status = 'playing';

    const game = createGame(lobby.players, lobby.settings);
    game.lobbyId = lobbyId;
    games.set(game.id, game);

    // Send game state to each player (only their own rack)
    lobby.players.forEach(playerId => {
      const playerSocket = io.sockets.sockets.get(playerId);
      if (playerSocket) {
        playerSocket.join(`game:${game.id}`);
        playerSocket.emit('game-started', {
          gameId: game.id,
          board: game.board,
          rack: game.racks[playerId],
          scores: game.scores,
          currentTurn: game.currentTurn,
          players: lobby.players.map(id => {
            const p = players.get(id);
            return p ? { id: p.id, username: p.username, avatar: p.avatar, tileSkin: p.tileSkin } : null;
          }).filter(Boolean),
          powerTilesEnabled: game.settings.powerTiles,
          letterForgeEnabled: game.settings.letterForge,
          tilesRemaining: game.bag.length,
          mode: lobby.mode
        });
      }
    });
  }

  // Core gameplay
  socket.on('place-tiles', ({ gameId, tiles }) => {
    const game = games.get(gameId);
    if (!game) return socket.emit('error', { message: 'Game not found' });
    if (game.currentTurn !== socket.id) return socket.emit('error', { message: 'Not your turn' });

    const result = placeTiles(game, socket.id, tiles);
    if (result.error) return socket.emit('error', { message: result.error });

    // Broadcast updated game state
    const lobby = lobbies.get(game.lobbyId);
    if (lobby) {
      lobby.players.forEach(playerId => {
        const ps = io.sockets.sockets.get(playerId);
        if (ps) {
          ps.emit('game-updated', {
            board: game.board,
            rack: game.racks[playerId],
            scores: game.scores,
            currentTurn: game.currentTurn,
            lastPlay: result.play,
            tilesRemaining: game.bag.length,
            powerEffects: result.powerEffects || [],
            isGameOver: game.isOver,
            winner: game.winner
          });
        }
      });
    }

    // Handle game over
    if (game.isOver) {
      handleGameOver(game);
    }
  });

  socket.on('skip-turn', ({ gameId }) => {
    const game = games.get(gameId);
    if (!game || game.currentTurn !== socket.id) return;
    skipTurn(game, socket.id);
    broadcastGameState(game);
  });

  socket.on('swap-tiles', ({ gameId, tileIndices }) => {
    const game = games.get(gameId);
    if (!game || game.currentTurn !== socket.id) return;
    const result = swapTiles(game, socket.id, tileIndices);
    if (result.error) return socket.emit('error', { message: result.error });
    broadcastGameState(game);
  });

  socket.on('forfeit', ({ gameId }) => {
    const game = games.get(gameId);
    if (!game) return;
    forfeitGame(game, socket.id);
    broadcastGameState(game);
    handleGameOver(game);
  });

  // Letter Forge
  socket.on('forge-letters', ({ gameId, tileIndices }) => {
    const game = games.get(gameId);
    if (!game || game.currentTurn !== socket.id) return;
    if (!game.settings.letterForge) return socket.emit('error', { message: 'Letter Forge not enabled' });
    if (tileIndices.length !== 2) return socket.emit('error', { message: 'Select exactly 2 tiles to forge' });

    const rack = game.racks[socket.id];
    const tile1 = rack[tileIndices[0]];
    const tile2 = rack[tileIndices[1]];
    if (!tile1 || !tile2) return socket.emit('error', { message: 'Invalid tiles' });

    // Forge combines two tiles into a higher-value tile
    const forgeResults = {
      'common': { letters: 'AEIOULNSTR', chance: 0.3 },
      'uncommon': { letters: 'DGBCMPFHVW', chance: 0.4 },
      'rare': { letters: 'YKJXQZ', chance: 0.3 }
    };

    const combinedValue = (tile1.value || 1) + (tile2.value || 1);
    let newLetter, newValue, rarity;

    const roll = Math.random();
    if (combinedValue >= 6 || roll < 0.15) {
      // Rare tile
      rarity = 'rare';
      const rareTiles = 'JXQZ';
      newLetter = rareTiles[Math.floor(Math.random() * rareTiles.length)];
      newValue = combinedValue + 3;
    } else if (combinedValue >= 3 || roll < 0.5) {
      // Uncommon
      rarity = 'uncommon';
      const uncommonTiles = 'DGBCMPFHVW';
      newLetter = uncommonTiles[Math.floor(Math.random() * uncommonTiles.length)];
      newValue = combinedValue + 1;
    } else {
      // Common but boosted
      rarity = 'common';
      const commonTiles = 'AEIOULNSTR';
      newLetter = commonTiles[Math.floor(Math.random() * commonTiles.length)];
      newValue = combinedValue;
    }

    // Remove old tiles, add new forged tile
    const sortedIndices = [...tileIndices].sort((a, b) => b - a);
    sortedIndices.forEach(i => rack.splice(i, 1));
    rack.push({ letter: newLetter, value: newValue, forged: true, rarity });

    // Draw one tile to compensate (net loss of 1 tile)
    if (game.bag.length > 0) {
      rack.push(game.bag.pop());
    }

    socket.emit('forge-result', {
      newTile: { letter: newLetter, value: newValue, forged: true, rarity },
      rack: rack
    });

    // Forging costs your turn
    game.currentTurn = game.turnOrder[(game.turnOrder.indexOf(socket.id) + 1) % game.turnOrder.length];
    broadcastGameState(game);
  });

  // Chat
  socket.on('chat-message', ({ gameId, message }) => {
    const player = players.get(socket.id);
    if (!player) return;
    io.to(`game:${gameId}`).emit('chat-message', {
      from: player.username,
      fromId: socket.id,
      message: message.slice(0, 200), // Limit message length
      timestamp: Date.now()
    });
  });

  socket.on('word-reaction', ({ gameId, reaction }) => {
    const player = players.get(socket.id);
    if (!player) return;
    const validReactions = ['impressive', 'nice', 'wow', 'oof', 'genius', 'lucky', 'challenge'];
    if (!validReactions.includes(reaction)) return;
    io.to(`game:${gameId}`).emit('word-reaction', {
      from: player.username,
      fromId: socket.id,
      reaction,
      timestamp: Date.now()
    });
  });

  function broadcastGameState(game) {
    const lobby = lobbies.get(game.lobbyId);
    if (!lobby) return;
    lobby.players.forEach(playerId => {
      const ps = io.sockets.sockets.get(playerId);
      if (ps) {
        ps.emit('game-updated', {
          board: game.board,
          rack: game.racks[playerId],
          scores: game.scores,
          currentTurn: game.currentTurn,
          tilesRemaining: game.bag.length,
          isGameOver: game.isOver,
          winner: game.winner,
          consecutiveSkips: game.consecutiveSkips
        });
      }
    });
  }

  function handleGameOver(game) {
    const lobby = lobbies.get(game.lobbyId);
    if (!lobby) return;

    // Update player stats
    lobby.players.forEach(playerId => {
      const player = players.get(playerId);
      if (!player) return;
      if (playerId === game.winner) {
        player.wins++;
        player.elo += 25;
      } else {
        player.losses++;
        player.elo = Math.max(0, player.elo - 15);
      }
      // Update leaderboard
      const existing = leaderboard.findIndex(l => l.id === playerId);
      if (existing >= 0) {
        leaderboard[existing] = { id: player.id, username: player.username, elo: player.elo, wins: player.wins };
      } else {
        leaderboard.push({ id: player.id, username: player.username, elo: player.elo, wins: player.wins });
      }
    });

    io.to(`game:${game.id}`).emit('game-over', {
      winner: game.winner,
      scores: game.scores,
      finalBoard: game.board
    });
  }

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    // Handle disconnection from active games
    for (const [gameId, game] of games) {
      if (game.turnOrder.includes(socket.id) && !game.isOver) {
        forfeitGame(game, socket.id);
        broadcastGameState(game);
        handleGameOver(game);
      }
    }
    // Remove from lobbies
    for (const [lobbyId, lobby] of lobbies) {
      const idx = lobby.players.indexOf(socket.id);
      if (idx >= 0) {
        lobby.players.splice(idx, 1);
        if (lobby.players.length === 0) {
          lobbies.delete(lobbyId);
        } else {
          if (lobby.host === socket.id) lobby.host = lobby.players[0];
          io.to(`lobby:${lobbyId}`).emit('lobby-updated', lobby);
        }
      }
    }
    players.delete(socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`LexiClash server running on port ${PORT}`);
});
