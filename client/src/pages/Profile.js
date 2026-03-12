import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();
  const { player } = useGame();

  if (!player) {
    return (
      <div className="profile-page">
        <div className="profile-header">
          <button className="btn btn-sm btn-secondary" onClick={() => navigate('/')}>
            \u2190 Back
          </button>
          <h2>Profile</h2>
          <div></div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p>Please register first from the home page.</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/')}>
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const winRate = player.wins + player.losses > 0
    ? Math.round((player.wins / (player.wins + player.losses)) * 100)
    : 0;

  const avatarEmojis = {
    warrior: '\u2694\uFE0F', wizard: '\uD83E\uDDD9', dragon: '\uD83D\uDC09',
    phoenix: '\uD83D\uDD25', crystal: '\uD83D\uDC8E', storm: '\u26A1'
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <button className="btn btn-sm btn-secondary" onClick={() => navigate('/')}>
          \u2190 Back
        </button>
        <h2>Profile</h2>
        <div></div>
      </div>

      <div className="profile-content animate-fadeIn">
        <div className="profile-card card">
          <div className="profile-avatar-large">{avatarEmojis[player.avatar] || '\u2694\uFE0F'}</div>
          <h2 className="profile-name">{player.username}</h2>
          <div className="profile-badges">
            <span className="badge badge-gold">ELO {player.elo}</span>
            <span className="badge badge-emerald">{player.tileSkin} skin</span>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card card">
            <span className="stat-value">{player.wins}</span>
            <span className="stat-label">Wins</span>
          </div>
          <div className="stat-card card">
            <span className="stat-value">{player.losses}</span>
            <span className="stat-label">Losses</span>
          </div>
          <div className="stat-card card">
            <span className="stat-value">{winRate}%</span>
            <span className="stat-label">Win Rate</span>
          </div>
          <div className="stat-card card">
            <span className="stat-value">{player.wordsPlayed}</span>
            <span className="stat-label">Words Played</span>
          </div>
        </div>

        {player.bestWord?.word && (
          <div className="best-word card">
            <h3>Best Word</h3>
            <div className="best-word-display">
              <span className="best-word-text">{player.bestWord.word}</span>
              <span className="best-word-score">{player.bestWord.score} pts</span>
            </div>
          </div>
        )}

        <div className="achievements-section card">
          <h3>Achievements</h3>
          <div className="achievements-grid">
            <div className={`achievement ${player.wins >= 1 ? 'unlocked' : 'locked'}`}>
              <span className="achievement-icon">\uD83C\uDF1F</span>
              <span className="achievement-name">First Victory</span>
              <span className="achievement-desc">Win your first game</span>
            </div>
            <div className={`achievement ${player.wordsPlayed >= 50 ? 'unlocked' : 'locked'}`}>
              <span className="achievement-icon">\uD83D\uDCDA</span>
              <span className="achievement-name">Wordsmith</span>
              <span className="achievement-desc">Play 50 words</span>
            </div>
            <div className={`achievement ${player.elo >= 1200 ? 'unlocked' : 'locked'}`}>
              <span className="achievement-icon">\uD83D\uDD25</span>
              <span className="achievement-name">Rising Star</span>
              <span className="achievement-desc">Reach 1200 ELO</span>
            </div>
            <div className={`achievement ${player.wins >= 10 ? 'unlocked' : 'locked'}`}>
              <span className="achievement-icon">\uD83C\uDFC6</span>
              <span className="achievement-name">Champion</span>
              <span className="achievement-desc">Win 10 games</span>
            </div>
            <div className={`achievement ${player.bestWord?.score >= 50 ? 'unlocked' : 'locked'}`}>
              <span className="achievement-icon">\uD83D\uDCA5</span>
              <span className="achievement-name">Big Score</span>
              <span className="achievement-desc">Score 50+ in one play</span>
            </div>
            <div className={`achievement ${player.elo >= 1500 ? 'unlocked' : 'locked'}`}>
              <span className="achievement-icon">\uD83D\uDC51</span>
              <span className="achievement-name">Master</span>
              <span className="achievement-desc">Reach 1500 ELO</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
