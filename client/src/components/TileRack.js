import React from 'react';
import './TileRack.css';

function TileRack({ rack, selectedTiles, placedTiles, onTileSelect, isSwapMode, isForgeMode }) {
  if (!rack) return null;

  return (
    <div className={`tile-rack ${isSwapMode ? 'swap-mode' : ''} ${isForgeMode ? 'forge-mode' : ''}`}>
      <div className="rack-tiles">
        {rack.map((tile, index) => {
          const isSelected = selectedTiles.includes(index);
          const isPlaced = placedTiles.includes(index);
          const isForged = tile.forged;

          return (
            <button
              key={tile.id || index}
              className={`rack-tile ${isSelected ? 'selected' : ''} ${isPlaced ? 'placed' : ''} ${isForged ? `forged-${tile.rarity}` : ''} ${tile.letter === '*' ? 'wild' : ''}`}
              onClick={() => !isPlaced && onTileSelect(index)}
              disabled={isPlaced}
            >
              <span className="rack-tile-letter">{tile.letter === '*' ? '\u2606' : tile.letter}</span>
              <span className="rack-tile-value">{tile.value}</span>
              {isForged && <span className="forged-indicator">\u2726</span>}
            </button>
          );
        })}
      </div>
      {isSwapMode && (
        <div className="rack-mode-label swap-label">SWAP MODE</div>
      )}
      {isForgeMode && (
        <div className="rack-mode-label forge-label">FORGE MODE</div>
      )}
    </div>
  );
}

export default TileRack;
