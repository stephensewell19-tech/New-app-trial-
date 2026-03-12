import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Leaderboard.css';

function Leaderboard() {
  const navigate = useNavigate();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => {
        setLeaders(data);
        setLoading(false);
      })
      .catch(() => {
        // Mock data for demo
        setLeaders([
          { username: 'WordMaster99', elo: 1850, wins: 142 },
          { username: 'LexiQueen', elo: 1720, wins: 118 },
          { username: 'VocabKing', elo: 1690, wins: 105 },
          { username: 'SyllableSlayer', elo: 1640, wins: 98 },
          { username: 'GrammarNinja', elo: 1580, wins: 87 },
          { username: 'WordSmith', elo: 1520, wins: 76 },
          { username: 'LetterLord', elo: 1480, wins: 71 },
          { username: 'ScrabbleStar', elo: 1450, wins: 65 },
          { username: 'TileChamp', elo: 1420, wins: 59 },
          { username: 'PuzzlePro', elo: 1380, wins: 52 },
        ]);
        setLoading(false);
      });
  }, []);

  const getRankDisplay = (index) => {
    if (index === 0) return { emoji: '\uD83E\uDD47', class: 'gold' };
    if (index === 1) return { emoji: '\uD83E\uDD48', class: 'silver' };
    if (index === 2) return { emoji: '\uD83E\uDD49', class: 'bronze' };
    return { emoji: `${index + 1}`, class: '' };
  };

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-header">
        <button className="btn btn-sm btn-secondary" onClick={() => navigate('/')}>
          \u2190 Back
        </button>
        <h2>Leaderboard</h2>
        <div></div>
      </div>

      {loading ? (
        <div className="spinner-large" style={{ margin: '60px auto' }}></div>
      ) : (
        <div className="leaderboard-list animate-fadeIn">
          {leaders.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ color: 'var(--text-secondary)' }}>No players ranked yet. Be the first!</p>
            </div>
          ) : (
            leaders.map((player, index) => {
              const rank = getRankDisplay(index);
              return (
                <div key={index} className={`leaderboard-row ${rank.class}`} style={{ animationDelay: `${index * 0.05}s` }}>
                  <div className="lb-rank">{rank.emoji}</div>
                  <div className="lb-player">
                    <span className="lb-name">{player.username}</span>
                    <span className="lb-wins">{player.wins} wins</span>
                  </div>
                  <div className="lb-elo">
                    <span className="lb-elo-value">{player.elo}</span>
                    <span className="lb-elo-label">ELO</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default Leaderboard;
