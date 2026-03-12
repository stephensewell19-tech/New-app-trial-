import React from 'react';
import './ScorePanel.css';

function ScorePanel({ players, scores, currentTurn, myId }) {
  if (!players || !scores) return null;

  return (
    <div className="score-panel">
      <h3 className="score-title">Scores</h3>
      <div className="score-list">
        {players.map(player => {
          const isMe = player.id === myId;
          const isTurn = player.id === currentTurn;
          return (
            <div key={player.id} className={`score-item ${isTurn ? 'active-turn' : ''} ${isMe ? 'is-me' : ''}`}>
              <div className="score-player-info">
                <div className={`turn-dot ${isTurn ? 'active' : ''}`}></div>
                <span className="score-username">
                  {player.username} {isMe && <span className="you-tag">(You)</span>}
                </span>
              </div>
              <span className="score-value">{scores[player.id] || 0}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ScorePanel;
