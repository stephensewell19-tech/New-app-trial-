import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import './Lobby.css';

function Lobby() {
  const { player, lobby, game, createLobby, joinLobby, startGame, error } = useGame();
  const navigate = useNavigate();
  const { lobbyId: paramLobbyId } = useParams();

  const [mode, setMode] = useState('classic');
  const [joinCode, setJoinCode] = useState('');
  const [settings, setSettings] = useState({
    powerTiles: true,
    letterForge: true,
    timeLimit: 0
  });
  const [tab, setTab] = useState(paramLobbyId ? 'join' : 'create');

  useEffect(() => {
    if (!player) navigate('/');
  }, [player, navigate]);

  useEffect(() => {
    if (game) navigate(`/game/${game.id}`);
  }, [game, navigate]);

  useEffect(() => {
    if (paramLobbyId && !lobby) {
      joinLobby(paramLobbyId);
    }
  }, [paramLobbyId, lobby, joinLobby]);

  const handleCreate = () => {
    createLobby(mode, settings);
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (joinCode.trim()) {
      joinLobby(joinCode.trim().toUpperCase());
    }
  };

  const handleStart = () => {
    if (lobby) startGame(lobby.id);
  };

  const isHost = lobby && player && lobby.host === player.id;

  return (
    <div className="lobby-page">
      <div className="lobby-header">
        <button className="btn btn-sm btn-secondary" onClick={() => navigate('/')}>
          \u2190 Back
        </button>
        <h2>Game Lobby</h2>
        <div></div>
      </div>

      {error && <div className="lobby-error animate-fadeIn">{error}</div>}

      {!lobby ? (
        <div className="lobby-setup animate-fadeIn">
          <div className="lobby-tabs">
            <button className={`lobby-tab ${tab === 'create' ? 'active' : ''}`} onClick={() => setTab('create')}>
              Create Game
            </button>
            <button className={`lobby-tab ${tab === 'join' ? 'active' : ''}`} onClick={() => setTab('join')}>
              Join Game
            </button>
          </div>

          {tab === 'create' ? (
            <div className="lobby-create card">
              <h3>Game Mode</h3>
              <div className="mode-grid">
                <button className={`mode-card ${mode === 'classic' ? 'selected' : ''}`} onClick={() => setMode('classic')}>
                  <span className="mode-icon">\uD83C\uDFAF</span>
                  <span className="mode-name">Classic</span>
                  <span className="mode-desc">Turn-based word battle</span>
                </button>
                <button className={`mode-card ${mode === 'blitz' ? 'selected' : ''}`} onClick={() => setMode('blitz')}>
                  <span className="mode-icon">\u26A1</span>
                  <span className="mode-name">Word Blitz</span>
                  <span className="mode-desc">Timed turns, fast action</span>
                </button>
                <button className={`mode-card ${mode === 'powerplay' ? 'selected' : ''}`} onClick={() => setMode('powerplay')}>
                  <span className="mode-icon">\uD83D\uDD25</span>
                  <span className="mode-name">Power Play</span>
                  <span className="mode-desc">Extra power tiles everywhere</span>
                </button>
              </div>

              <h3>Settings</h3>
              <div className="settings-grid">
                <label className="setting-toggle">
                  <input
                    type="checkbox"
                    checked={settings.powerTiles}
                    onChange={e => setSettings({ ...settings, powerTiles: e.target.checked })}
                  />
                  <span className="toggle-slider"></span>
                  <span>Power Tiles</span>
                </label>
                <label className="setting-toggle">
                  <input
                    type="checkbox"
                    checked={settings.letterForge}
                    onChange={e => setSettings({ ...settings, letterForge: e.target.checked })}
                  />
                  <span className="toggle-slider"></span>
                  <span>Letter Forge</span>
                </label>
                <div className="setting-select">
                  <span>Turn Timer</span>
                  <select
                    value={settings.timeLimit}
                    onChange={e => setSettings({ ...settings, timeLimit: Number(e.target.value) })}
                    className="input"
                    style={{ width: 'auto' }}
                  >
                    <option value={0}>No Limit</option>
                    <option value={60}>1 Minute</option>
                    <option value={120}>2 Minutes</option>
                    <option value={300}>5 Minutes</option>
                  </select>
                </div>
              </div>

              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={handleCreate}>
                Create Lobby
              </button>
            </div>
          ) : (
            <div className="lobby-join card">
              <h3>Join a Game</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                Enter the lobby code from your friend
              </p>
              <form onSubmit={handleJoin}>
                <input
                  className="input lobby-code-input"
                  type="text"
                  placeholder="Enter Lobby Code"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={8}
                  autoFocus
                />
                <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 16 }}>
                  Join Lobby
                </button>
              </form>
            </div>
          )}
        </div>
      ) : (
        <div className="lobby-waiting card animate-fadeIn">
          <div className="lobby-code-display">
            <span className="lobby-code-label">Lobby Code</span>
            <span className="lobby-code-value">{lobby.id}</span>
            <button className="btn btn-sm btn-secondary" onClick={() => navigator.clipboard?.writeText(lobby.id)}>
              Copy
            </button>
          </div>

          <div className="lobby-mode-display">
            <span className="badge badge-gold">{lobby.mode?.toUpperCase()}</span>
            {lobby.settings?.powerTiles && <span className="badge badge-purple">Power Tiles</span>}
            {lobby.settings?.letterForge && <span className="badge badge-emerald">Letter Forge</span>}
          </div>

          <div className="lobby-players">
            <h3>Players ({lobby.players?.length || 0}/4)</h3>
            <div className="lobby-player-list">
              {(lobby.playerDetails || lobby.players || []).map((p, i) => (
                <div key={i} className="lobby-player-item">
                  <span className="lobby-player-avatar">\uD83D\uDC64</span>
                  <span className="lobby-player-name">
                    {typeof p === 'string' ? `Player ${i + 1}` : p?.username || `Player ${i + 1}`}
                  </span>
                  {((typeof p === 'string' ? p : p?.id) === lobby.host) && (
                    <span className="badge badge-gold">Host</span>
                  )}
                </div>
              ))}
              {Array.from({ length: Math.max(0, 2 - (lobby.players?.length || 0)) }).map((_, i) => (
                <div key={`empty-${i}`} className="lobby-player-item empty-slot">
                  <span className="lobby-player-avatar">?</span>
                  <span className="lobby-player-name">Waiting...</span>
                </div>
              ))}
            </div>
          </div>

          {isHost && (
            <button
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              onClick={handleStart}
              disabled={lobby.players?.length < 2}
            >
              {lobby.players?.length < 2 ? 'Waiting for players...' : 'Start Game'}
            </button>
          )}

          {!isHost && (
            <div className="waiting-message">
              <div className="spinner"></div>
              <span>Waiting for host to start...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Lobby;
