import React from 'react';
import './Board.css';

const BONUS_LABELS = {
  'TW': { label: 'TW', title: 'Triple Word', className: 'cell-tw' },
  'DW': { label: 'DW', title: 'Double Word', className: 'cell-dw' },
  'TL': { label: 'TL', title: 'Triple Letter', className: 'cell-tl' },
  'DL': { label: 'DL', title: 'Double Letter', className: 'cell-dl' },
  'PP': { label: 'PP', title: 'Power Play!', className: 'cell-pp' },
  'ST': { label: '\u2605', title: 'Start', className: 'cell-star' },
  '__': { label: '', title: '', className: '' }
};

function Board({ board, onCellClick, placements, lastPlay }) {
  if (!board) return null;

  const lastPlayCells = new Set();
  if (lastPlay?.placements) {
    lastPlay.placements.forEach(p => lastPlayCells.add(`${p.row}-${p.col}`));
  }

  const tempCells = new Set();
  if (placements) {
    placements.forEach(p => tempCells.add(`${p.row}-${p.col}`));
  }

  return (
    <div className="board-container">
      <div className="board">
        {board.map((row, r) => (
          <div key={r} className="board-row">
            {row.map((cell, c) => {
              const bonus = BONUS_LABELS[cell.bonus] || BONUS_LABELS['__'];
              const hasTile = !!cell.tile;
              const isTemp = tempCells.has(`${r}-${c}`);
              const isLastPlay = lastPlayCells.has(`${r}-${c}`);
              const isForged = cell.tile?.forged;

              return (
                <div
                  key={c}
                  className={`board-cell ${bonus.className} ${hasTile ? 'has-tile' : 'empty'} ${isTemp ? 'temp-tile' : ''} ${isLastPlay ? 'last-play' : ''}`}
                  onClick={() => onCellClick(r, c)}
                  title={bonus.title}
                >
                  {hasTile ? (
                    <div className={`cell-tile ${isForged ? `forged-${cell.tile.rarity}` : ''} ${cell.tile.isWild ? 'wild-tile' : ''}`}>
                      <span className="cell-letter">{cell.tile.letter}</span>
                      <span className="cell-value">{cell.tile.value}</span>
                    </div>
                  ) : (
                    <span className="cell-bonus-label">{bonus.label}</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Board;
