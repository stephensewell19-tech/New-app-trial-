import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import './Home.css';

function Home() {
  const { connected, player, register, quickMatch, lobby, game, waitingForOpponent } = useGame();
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('warrior');
  const [showRegister, setShowRegister] = useState(false);
  const navigate = useNavigate();

  const avatars = [
    { id: 'warrior', emoji: '\u2694\uFE0F', name: 'Word Warrior' },
    { id: 'wizard', emoji: '\uD83E\uDDD9', name: 'Lexi Wizard' },
    { id: 'dragon', emoji: '\uD83D\uDC09', name: 'Dragon Scribe' },
    { id: 'phoenix', emoji: '\uD83D\uDD25', name: 'Phoenix' },
    { id: 'crystal', emoji: '\uD83D\uDC8E', name: 'Crystal Mind' },
    { id: 'storm', emoji: '\u26A1', name: 'Storm Caller' },
  ];

  useEffect(() => {
    if (game) {
      navigate(`/game/${game.id}`);
    }
  }, [game, navigate]);

  useEffect(() => {
    if (lobby && !waitingForOpponent) {
      navigate(`/lobby/${lobby.id}`);
    }
  }, [lobby, waitingForOpponent, navigate]);

  const handleRegister = (e) => {
    e.preventDefault();
    if (username.trim()) {
      register(username.trim(), selectedAvatar);
      setShowRegister(false);
    }
  };

  const handlePlay = (action) => {
    if (!player) {
      setShowRegister(true);
      return;
    }
    action();
  };

  return (
    <div className="home">
      <div className="home-bg">
        <div className="floating-letters">
          {'LEXICLASH'.split('').map((letter, i) => (
            <span key={i} className="floating-letter" style={{
              animationDelay: `${i * 0.3}s`,
              left: `${10 + i * 9}%`
            }}>{letter}</span>
          ))}
        </div>
      </div>

      <div className="home-content">
        <div className="logo-section animate-fadeIn">
          <h1 className="logo">
            <span className="logo-lexi">Lexi</span>
            <span className="logo-clash">Clash</span>
          </h1>
          <p className="tagline">The Ultimate Word Battle</p>
        </div>

        {!connected && (
          <div className="connection-status">
            <div className="spinner"></div>
            <span>Connecting to server...</span>
          </div>
        )}

        {connected && player && (
          <div className="welcome-badge animate-slideUp">
            <span className="welcome-avatar">{avatars.find(a => a.id === player.avatar)?.emoji || '\u2694\uFE0F'}</span>
            <span>{player.username}</span>
            <span className="elo-badge">ELO {player.elo}</span>
          </div>
        )}

        {waitingForOpponent && (
          <div className="waiting-overlay animate-fadeIn">
            <div className="waiting-card card">
              <div className="spinner-large"></div>
              <h3>Finding an opponent...</h3>
              <p>Searching for a worthy challenger</p>
            </div>
          </div>
        )}

        <div className="menu-grid animate-slideUp">
          <button className="menu-card play-card" onClick={() => handlePlay(quickMatch)}>
            <div className="menu-icon">\u2694\uFE0F</div>
            <h3>Quick Match</h3>
            <p>Find an opponent instantly</p>
          </button>

          <button className="menu-card" onClick={() => handlePlay(() => navigate('/lobby'))}>
            <div className="menu-icon">\uD83C\uDFAE</div>
            <h3>Custom Game</h3>
            <p>Create or join a lobby</p>
          </button>

          <button className="menu-card" onClick={() => navigate('/daily')}>
            <div className="menu-icon">\uD83C\uDFC6</div>
            <h3>Daily Challenge</h3>
            <p>New puzzle every day</p>
          </button>

          <button className="menu-card" onClick={() => navigate('/leaderboard')}>
            <div className="menu-icon">\uD83D\uDCCA</div>
            <h3>Leaderboard</h3>
            <p>Global rankings</p>
          </button>

          <button className="menu-card" onClick={() => handlePlay(() => navigate('/profile'))}>
            <div className="menu-icon">\uD83D\uDC64</div>
            <h3>Profile</h3>
            <p>Stats & achievements</p>
          </button>

          <button className="menu-card" onClick={() => handlePlay(() => navigate('/shop'))}>
            <div className="menu-icon">\uD83D\uDED2</div>
            <h3>Shop</h3>
            <p>Tile skins & themes</p>
          </button>
        </div>

        <div className="features-strip animate-slideUp">
          <div className="feature">
            <span className="feature-icon">\uD83D\uDD25</span>
            <span>Power Tiles</span>
          </div>
          <div className="feature">
            <span className="feature-icon">\u2692\uFE0F</span>
            <span>Letter Forge</span>
          </div>
          <div className="feature">
            <span className="feature-icon">\u26A1</span>
            <span>Word Blitz</span>
          </div>
          <div className="feature">
            <span className="feature-icon">\uD83C\uDFA8</span>
            <span>Tile Skins</span>
          </div>
        </div>
      </div>

      {/* Registration Modal */}
      {showRegister && (
        <div className="modal-overlay" onClick={() => setShowRegister(false)}>
          <div className="modal card animate-slideUp" onClick={e => e.stopPropagation()}>
            <h2>Enter the Arena</h2>
            <p className="modal-subtitle">Choose your identity</p>

            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label>Username</label>
                <input
                  className="input"
                  type="text"
                  placeholder="Enter your name..."
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  maxLength={20}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label>Avatar</label>
                <div className="avatar-grid">
                  {avatars.map(avatar => (
                    <button
                      key={avatar.id}
                      type="button"
                      className={`avatar-option ${selectedAvatar === avatar.id ? 'selected' : ''}`}
                      onClick={() => setSelectedAvatar(avatar.id)}
                    >
                      <span className="avatar-emoji">{avatar.emoji}</span>
                      <span className="avatar-name">{avatar.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                Start Playing
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
