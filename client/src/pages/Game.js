import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import Board from '../components/Board';
import TileRack from '../components/TileRack';
import ScorePanel from '../components/ScorePanel';
import ChatPanel from '../components/ChatPanel';
import GameOverModal from '../components/GameOverModal';
import PowerEffects from '../components/PowerEffects';
import Notifications from '../components/Notifications';
import './Game.css';

function Game() {
  const {
    game, board, rack, scores, currentTurn, players, player,
    tilesRemaining, isGameOver, winner, lastPlay, powerEffects, error,
    placeTiles, skipTurn, swapTiles, forfeit, forgeLetters
  } = useGame();
  const navigate = useNavigate();
  const { gameId } = useParams();

  const [selectedTiles, setSelectedTiles] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [isSwapMode, setIsSwapMode] = useState(false);
  const [isForgeMode, setIsForgeMode] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showConfirmForfeit, setShowConfirmForfeit] = useState(false);

  const isMyTurn = player && currentTurn === player.id;

  useEffect(() => {
    if (!game) {
      navigate('/');
    }
  }, [game, navigate]);

  const handleCellClick = useCallback((row, col) => {
    if (!isMyTurn || isSwapMode || isForgeMode) return;
    if (board[row][col].tile) return;

    if (selectedTiles.length > 0) {
      const tileIndex = selectedTiles[0];
      setPlacements(prev => [...prev, { row, col, tileIndex }]);
      setSelectedTiles(prev => prev.slice(1));
    }
  }, [isMyTurn, isSwapMode, isForgeMode, board, selectedTiles]);

  const handleTileSelect = useCallback((index) => {
    if (isSwapMode) {
      setSelectedTiles(prev =>
        prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
      );
    } else if (isForgeMode) {
      setSelectedTiles(prev => {
        if (prev.includes(index)) return prev.filter(i => i !== index);
        if (prev.length >= 2) return [prev[1], index];
        return [...prev, index];
      });
    } else {
      setSelectedTiles(prev =>
        prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
      );
    }
  }, [isSwapMode, isForgeMode]);

  const handleSubmitWord = useCallback(() => {
    if (placements.length === 0) return;
    placeTiles(game.id, placements);
    setPlacements([]);
    setSelectedTiles([]);
  }, [game, placements, placeTiles]);

  const handleRecall = useCallback(() => {
    setPlacements([]);
    setSelectedTiles([]);
  }, []);

  const handleSwap = useCallback(() => {
    if (isSwapMode && selectedTiles.length > 0) {
      swapTiles(game.id, selectedTiles);
      setSelectedTiles([]);
      setIsSwapMode(false);
    } else {
      setIsSwapMode(!isSwapMode);
      setIsForgeMode(false);
      setSelectedTiles([]);
      setPlacements([]);
    }
  }, [isSwapMode, selectedTiles, game, swapTiles]);

  const handleForge = useCallback(() => {
    if (isForgeMode && selectedTiles.length === 2) {
      forgeLetters(game.id, selectedTiles);
      setSelectedTiles([]);
      setIsForgeMode(false);
    } else {
      setIsForgeMode(!isForgeMode);
      setIsSwapMode(false);
      setSelectedTiles([]);
      setPlacements([]);
    }
  }, [isForgeMode, selectedTiles, game, forgeLetters]);

  const handleSkip = useCallback(() => {
    skipTurn(game.id);
    setSelectedTiles([]);
    setPlacements([]);
  }, [game, skipTurn]);

  const handleForfeit = useCallback(() => {
    forfeit(game.id);
    setShowConfirmForfeit(false);
  }, [game, forfeit]);

  if (!game || !board) return null;

  // Build display board with temporary placements
  const displayBoard = board.map(row => row.map(cell => ({ ...cell })));
  placements.forEach(p => {
    const tile = rack[p.tileIndex];
    if (tile) {
      displayBoard[p.row][p.col] = {
        ...displayBoard[p.row][p.col],
        tile: { ...tile, temporary: true }
      };
    }
  });

  const placedIndices = placements.map(p => p.tileIndex);

  return (
    <div className="game-page">
      <div className="game-header">
        <button className="btn btn-sm btn-secondary" onClick={() => navigate('/')}>
          \u2190 Menu
        </button>
        <div className="game-info">
          <span className="tiles-remaining">{tilesRemaining} tiles left</span>
          <span className={`turn-indicator ${isMyTurn ? 'my-turn' : ''}`}>
            {isMyTurn ? "Your Turn" : "Opponent's Turn"}
          </span>
        </div>
        <button className="btn btn-sm btn-secondary" onClick={() => setShowChat(!showChat)}>
          \uD83D\uDCAC Chat
        </button>
      </div>

      <div className="game-layout">
        <ScorePanel players={players} scores={scores} currentTurn={currentTurn} myId={player?.id} />

        <div className="game-center">
          <Board
            board={displayBoard}
            onCellClick={handleCellClick}
            placements={placements}
            lastPlay={lastPlay}
          />

          {error && (
            <div className="game-error animate-fadeIn">
              {error}
            </div>
          )}

          <TileRack
            rack={rack}
            selectedTiles={selectedTiles}
            placedTiles={placedIndices}
            onTileSelect={handleTileSelect}
            isSwapMode={isSwapMode}
            isForgeMode={isForgeMode}
          />

          <div className="action-bar">
            {isSwapMode ? (
              <>
                <button className="btn btn-secondary btn-sm" onClick={() => { setIsSwapMode(false); setSelectedTiles([]); }}>
                  Cancel
                </button>
                <span className="action-hint">Select tiles to swap, then confirm</span>
                <button className="btn btn-primary btn-sm" onClick={handleSwap} disabled={selectedTiles.length === 0}>
                  Swap {selectedTiles.length} tile{selectedTiles.length !== 1 ? 's' : ''}
                </button>
              </>
            ) : isForgeMode ? (
              <>
                <button className="btn btn-secondary btn-sm" onClick={() => { setIsForgeMode(false); setSelectedTiles([]); }}>
                  Cancel
                </button>
                <span className="action-hint">Select 2 tiles to forge into a power tile</span>
                <button className="btn btn-purple btn-sm" onClick={handleForge} disabled={selectedTiles.length !== 2}>
                  Forge Tiles
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-secondary btn-sm" onClick={handleRecall} disabled={placements.length === 0}>
                  Recall
                </button>
                <button className="btn btn-secondary btn-sm" onClick={handleSwap} disabled={!isMyTurn}>
                  Swap
                </button>
                <button className="btn btn-purple btn-sm" onClick={handleForge} disabled={!isMyTurn}>
                  \u2692\uFE0F Forge
                </button>
                <button className="btn btn-secondary btn-sm" onClick={handleSkip} disabled={!isMyTurn}>
                  Skip
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleSubmitWord}
                  disabled={!isMyTurn || placements.length === 0}
                >
                  Submit Word
                </button>
              </>
            )}
          </div>

          <div className="secondary-actions">
            <button className="btn btn-sm" style={{ color: 'var(--accent-primary)', background: 'transparent' }} onClick={() => setShowConfirmForfeit(true)}>
              Forfeit Game
            </button>
          </div>
        </div>

        {showChat && (
          <ChatPanel gameId={game.id} onClose={() => setShowChat(false)} />
        )}
      </div>

      {powerEffects.length > 0 && <PowerEffects effects={powerEffects} />}
      <Notifications />

      {isGameOver && (
        <GameOverModal
          winner={winner}
          scores={scores}
          players={players}
          myId={player?.id}
          onPlayAgain={() => navigate('/')}
        />
      )}

      {showConfirmForfeit && (
        <div className="modal-overlay">
          <div className="modal card animate-slideUp" style={{ maxWidth: 360, textAlign: 'center' }}>
            <h3>Forfeit Game?</h3>
            <p style={{ color: 'var(--text-secondary)', margin: '12px 0' }}>This will count as a loss.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setShowConfirmForfeit(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleForfeit}>Forfeit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Game;
