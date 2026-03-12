import React from 'react';
import './GameOverModal.css';

function GameOverModal({ winner, scores, players, myId, onPlayAgain }) {
  const isWinner = winner === myId;
  const winnerPlayer = players.find(p => p.id === winner);

  const sortedPlayers = [...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));

  return (
    <div className="modal-overlay">
      <div className="game-over-modal card animate-slideUp">
        <div className={`game-over-banner ${isWinner ? 'winner' : 'loser'}`}>
          <div className="game-over-icon">{isWinner ? '\uD83C\uDFC6' : '\uD83D\uDCAA'}</div>
          <h2>{isWinner ? 'Victory!' : 'Defeat'}</h2>
          <p className="game-over-subtitle">
            {isWinner ? 'You dominated the word arena!' : `${winnerPlayer?.username || 'Opponent'} wins this round`}
          </p>
        </div>

        <div className="final-scores">
          <h3>Final Scores</h3>
          {sortedPlayers.map((player, index) => (
            <div key={player.id} className={`final-score-row ${player.id === winner ? 'winner-row' : ''}`}>
              <div className="final-score-rank">
                {index === 0 ? '\uD83E\uDD47' : index === 1 ? '\uD83E\uDD48' : '\uD83E\uDD49'}
              </div>
              <span className="final-score-name">
                {player.username} {player.id === myId && '(You)'}
              </span>
              <span className="final-score-value">{scores[player.id] || 0}</span>
            </div>
          ))}
        </div>

        <div className="game-over-actions">
          <button className="btn btn-primary btn-lg" onClick={onPlayAgain}>
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}

export default GameOverModal;
