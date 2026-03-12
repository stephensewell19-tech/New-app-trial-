import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './DailyChallenge.css';

function DailyChallenge() {
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [currentWord, setCurrentWord] = useState('');
  const [foundWords, setFoundWords] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedLetters, setSelectedLetters] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/daily-challenge')
      .then(res => res.json())
      .then(data => {
        setChallenge(data);
        setTimeLeft(data.timeLimit || 180);
      })
      .catch(() => {
        // Use a fallback challenge for offline play
        setChallenge({
          type: 'word_cascade',
          name: 'Word Cascade',
          description: 'Form as many words as possible from the given letters!',
          letters: ['A', 'E', 'I', 'R', 'S', 'T', 'N', 'L', 'O', 'C'],
          timeLimit: 180,
          minWordLength: 3
        });
        setTimeLeft(180);
      });
  }, []);

  useEffect(() => {
    let timer;
    if (isPlaying && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsPlaying(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);

  const handleLetterClick = useCallback((letter, index) => {
    if (!isPlaying) return;
    if (selectedLetters.includes(index)) {
      // Deselect
      const idx = selectedLetters.indexOf(index);
      setSelectedLetters(prev => prev.filter((_, i) => i >= idx ? false : true));
      setCurrentWord(prev => prev.slice(0, idx));
    } else {
      setSelectedLetters(prev => [...prev, index]);
      setCurrentWord(prev => prev + letter);
    }
  }, [isPlaying, selectedLetters]);

  const submitWord = useCallback(() => {
    if (currentWord.length < (challenge?.minWordLength || 3)) {
      setError('Word too short!');
      setTimeout(() => setError(''), 1500);
      return;
    }

    if (foundWords.includes(currentWord.toUpperCase())) {
      setError('Already found!');
      setTimeout(() => setError(''), 1500);
      setCurrentWord('');
      setSelectedLetters([]);
      return;
    }

    // Simple validation - in production this would call the server
    const wordScore = currentWord.length * currentWord.length * 5;
    setScore(prev => prev + wordScore);
    setFoundWords(prev => [...prev, currentWord.toUpperCase()]);

    if (challenge?.type === 'speed_forge' && challenge.bonusTimePerWord) {
      setTimeLeft(prev => prev + challenge.bonusTimePerWord);
    }

    setCurrentWord('');
    setSelectedLetters([]);
    setError('');
  }, [currentWord, challenge, foundWords]);

  const clearWord = () => {
    setCurrentWord('');
    setSelectedLetters([]);
  };

  const handleStart = () => {
    setIsPlaying(true);
    setScore(0);
    setFoundWords([]);
    setTimeLeft(challenge?.timeLimit || 180);
  };

  const handleSubmitScore = async () => {
    try {
      const res = await fetch('/api/daily-challenge/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: 'local', words: foundWords, score })
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ rank: 1, total: 1 });
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!challenge) {
    return (
      <div className="daily-page">
        <div className="spinner-large" style={{ margin: '100px auto' }}></div>
      </div>
    );
  }

  return (
    <div className="daily-page">
      <div className="daily-header">
        <button className="btn btn-sm btn-secondary" onClick={() => navigate('/')}>
          \u2190 Back
        </button>
        <h2>Daily Challenge</h2>
        <div></div>
      </div>

      <div className="daily-content animate-fadeIn">
        <div className="daily-info card">
          <div className="daily-badge badge badge-gold">{challenge.type?.replace('_', ' ').toUpperCase()}</div>
          <h3>{challenge.name}</h3>
          <p>{challenge.description}</p>
        </div>

        {!isPlaying && timeLeft > 0 && !result && (
          <button className="btn btn-primary btn-lg" onClick={handleStart}>
            Start Challenge
          </button>
        )}

        {(isPlaying || timeLeft === 0) && (
          <>
            <div className="daily-stats">
              <div className={`daily-timer ${timeLeft <= 10 ? 'urgent' : ''}`}>
                {formatTime(timeLeft)}
              </div>
              <div className="daily-score">
                <span className="daily-score-label">Score</span>
                <span className="daily-score-value">{score}</span>
              </div>
              <div className="daily-words-count">
                {foundWords.length} words
              </div>
            </div>

            <div className="daily-current-word">
              <span className="current-word-display">{currentWord || '\u00A0'}</span>
              {error && <span className="daily-error">{error}</span>}
            </div>

            <div className="daily-letters">
              {challenge.letters?.map((letter, index) => (
                <button
                  key={index}
                  className={`daily-letter ${selectedLetters.includes(index) ? 'selected' : ''}`}
                  onClick={() => handleLetterClick(letter, index)}
                  disabled={!isPlaying || selectedLetters.includes(index)}
                >
                  {letter}
                </button>
              ))}
            </div>

            <div className="daily-actions">
              <button className="btn btn-secondary" onClick={clearWord} disabled={!isPlaying}>
                Clear
              </button>
              <button className="btn btn-primary" onClick={submitWord} disabled={!isPlaying || currentWord.length < (challenge.minWordLength || 3)}>
                Submit Word
              </button>
            </div>

            {foundWords.length > 0 && (
              <div className="found-words">
                <h4>Found Words</h4>
                <div className="found-words-list">
                  {foundWords.map((word, i) => (
                    <span key={i} className="found-word badge badge-emerald">{word}</span>
                  ))}
                </div>
              </div>
            )}

            {timeLeft === 0 && !result && (
              <div className="daily-end">
                <h3>Time's Up!</h3>
                <p>Final Score: <strong>{score}</strong> | Words Found: <strong>{foundWords.length}</strong></p>
                <button className="btn btn-gold btn-lg" onClick={handleSubmitScore}>
                  Submit Score
                </button>
              </div>
            )}

            {result && (
              <div className="daily-result card animate-slideUp">
                <h3>Results</h3>
                <div className="result-rank">
                  <span className="rank-number">#{result.rank}</span>
                  <span className="rank-total">out of {result.total} players</span>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/')}>
                  Back to Menu
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default DailyChallenge;
