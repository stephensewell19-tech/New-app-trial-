import React, { createContext, useContext, useReducer, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { Alert } from 'react-native';

const GameContext = createContext();

// Change this to your server's IP/URL when deploying
const SOCKET_URL = __DEV__ ? 'http://localhost:3001' : 'https://your-server.com';

const initialState = {
  socket: null,
  connected: false,
  player: null,
  lobby: null,
  game: null,
  board: null,
  rack: [],
  scores: {},
  currentTurn: null,
  players: [],
  tilesRemaining: 0,
  isGameOver: false,
  winner: null,
  lastPlay: null,
  powerEffects: [],
  chatMessages: [],
  wordReactions: [],
  notifications: [],
  waitingForOpponent: false,
  error: null,
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_SOCKET':
      return { ...state, socket: action.payload };
    case 'SET_CONNECTED':
      return { ...state, connected: action.payload };
    case 'SET_PLAYER':
      return { ...state, player: action.payload };
    case 'SET_LOBBY':
      return { ...state, lobby: action.payload, waitingForOpponent: false };
    case 'LOBBY_UPDATED':
      return { ...state, lobby: action.payload };
    case 'WAITING_FOR_OPPONENT':
      return { ...state, waitingForOpponent: true };
    case 'GAME_STARTED':
      return {
        ...state,
        game: { id: action.payload.gameId, mode: action.payload.mode },
        board: action.payload.board,
        rack: action.payload.rack,
        scores: action.payload.scores,
        currentTurn: action.payload.currentTurn,
        players: action.payload.players,
        tilesRemaining: action.payload.tilesRemaining,
        isGameOver: false,
        winner: null,
        chatMessages: [],
        wordReactions: [],
        waitingForOpponent: false,
      };
    case 'GAME_UPDATED':
      return {
        ...state,
        board: action.payload.board,
        rack: action.payload.rack,
        scores: action.payload.scores,
        currentTurn: action.payload.currentTurn,
        tilesRemaining: action.payload.tilesRemaining,
        lastPlay: action.payload.lastPlay || state.lastPlay,
        powerEffects: action.payload.powerEffects || [],
        isGameOver: action.payload.isGameOver || false,
        winner: action.payload.winner || null,
      };
    case 'GAME_OVER':
      return {
        ...state,
        isGameOver: true,
        winner: action.payload.winner,
        scores: action.payload.scores,
      };
    case 'FORGE_RESULT':
      return {
        ...state,
        rack: action.payload.rack,
        notifications: [
          ...state.notifications,
          {
            id: Date.now(),
            type: 'forge',
            message: `Forged a ${action.payload.newTile.rarity} ${action.payload.newTile.letter} (${action.payload.newTile.value} pts)!`,
            tile: action.payload.newTile,
          },
        ],
      };
    case 'CHAT_MESSAGE':
      return {
        ...state,
        chatMessages: [...state.chatMessages, action.payload].slice(-100),
      };
    case 'WORD_REACTION':
      return {
        ...state,
        wordReactions: [...state.wordReactions, action.payload].slice(-20),
      };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [...state.notifications, { id: Date.now(), ...action.payload }].slice(-10),
      };
    case 'DISMISS_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.payload),
      };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'COSMETICS_UPDATED':
      return {
        ...state,
        player: state.player ? { ...state.player, ...action.payload } : state.player,
      };
    case 'RESET_GAME':
      return {
        ...initialState,
        socket: state.socket,
        connected: state.connected,
        player: state.player,
      };
    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;
    dispatch({ type: 'SET_SOCKET', payload: socket });

    socket.on('connect', () => dispatch({ type: 'SET_CONNECTED', payload: true }));
    socket.on('disconnect', () => dispatch({ type: 'SET_CONNECTED', payload: false }));
    socket.on('registered', (player) => dispatch({ type: 'SET_PLAYER', payload: player }));
    socket.on('lobby-created', (lobby) => dispatch({ type: 'SET_LOBBY', payload: lobby }));
    socket.on('lobby-updated', (lobby) => dispatch({ type: 'LOBBY_UPDATED', payload: lobby }));
    socket.on('waiting-for-opponent', () => dispatch({ type: 'WAITING_FOR_OPPONENT' }));
    socket.on('game-started', (data) => dispatch({ type: 'GAME_STARTED', payload: data }));
    socket.on('game-updated', (data) => dispatch({ type: 'GAME_UPDATED', payload: data }));
    socket.on('game-over', (data) => dispatch({ type: 'GAME_OVER', payload: data }));
    socket.on('forge-result', (data) => dispatch({ type: 'FORGE_RESULT', payload: data }));
    socket.on('chat-message', (data) => dispatch({ type: 'CHAT_MESSAGE', payload: data }));
    socket.on('word-reaction', (data) => dispatch({ type: 'WORD_REACTION', payload: data }));
    socket.on('cosmetics-updated', (data) => dispatch({ type: 'COSMETICS_UPDATED', payload: data }));
    socket.on('error', (data) => {
      dispatch({ type: 'SET_ERROR', payload: data.message });
      setTimeout(() => dispatch({ type: 'CLEAR_ERROR' }), 4000);
    });

    return () => socket.disconnect();
  }, []);

  const register = useCallback((username, avatar) => {
    socketRef.current?.emit('register', { username, avatar });
  }, []);

  const createLobby = useCallback((mode, settings) => {
    socketRef.current?.emit('create-lobby', { mode, settings });
  }, []);

  const joinLobby = useCallback((lobbyId) => {
    socketRef.current?.emit('join-lobby', { lobbyId });
  }, []);

  const quickMatch = useCallback(() => {
    socketRef.current?.emit('quick-match');
  }, []);

  const startGame = useCallback((lobbyId) => {
    socketRef.current?.emit('start-game', { lobbyId });
  }, []);

  const placeTiles = useCallback((gameId, tiles) => {
    socketRef.current?.emit('place-tiles', { gameId, tiles });
  }, []);

  const skipTurn = useCallback((gameId) => {
    socketRef.current?.emit('skip-turn', { gameId });
  }, []);

  const swapTiles = useCallback((gameId, tileIndices) => {
    socketRef.current?.emit('swap-tiles', { gameId, tileIndices });
  }, []);

  const forfeitGame = useCallback((gameId) => {
    socketRef.current?.emit('forfeit', { gameId });
  }, []);

  const forgeLetters = useCallback((gameId, tileIndices) => {
    socketRef.current?.emit('forge-letters', { gameId, tileIndices });
  }, []);

  const sendChat = useCallback((gameId, message) => {
    socketRef.current?.emit('chat-message', { gameId, message });
  }, []);

  const sendReaction = useCallback((gameId, reaction) => {
    socketRef.current?.emit('word-reaction', { gameId, reaction });
  }, []);

  const updateCosmetics = useCallback((tileSkin, boardTheme) => {
    socketRef.current?.emit('update-cosmetics', { tileSkin, boardTheme });
  }, []);

  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET_GAME' });
  }, []);

  const value = {
    ...state,
    dispatch,
    register,
    createLobby,
    joinLobby,
    quickMatch,
    startGame,
    placeTiles,
    skipTurn,
    swapTiles,
    forfeitGame,
    forgeLetters,
    sendChat,
    sendReaction,
    updateCosmetics,
    resetGame,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
}
