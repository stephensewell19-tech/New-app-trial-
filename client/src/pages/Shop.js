import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import './Shop.css';

const TILE_SKINS = [
  { id: 'classic', name: 'Classic', price: 0, preview: ['#2c3e6d', '#4a6fa5'], description: 'The original LexiClash look' },
  { id: 'ocean', name: 'Ocean', price: 500, preview: ['#006994', '#00a8cc'], description: 'Deep sea vibes' },
  { id: 'sunset', name: 'Sunset', price: 500, preview: ['#ff6b35', '#ffc947'], description: 'Warm sunset gradients' },
  { id: 'neon', name: 'Neon', price: 750, preview: ['#ff00ff', '#00ffff'], description: 'Cyberpunk glow' },
  { id: 'forest', name: 'Forest', price: 500, preview: ['#2d5a27', '#4a9c3f'], description: 'Natural woodland tones' },
  { id: 'galaxy', name: 'Galaxy', price: 1000, preview: ['#1a0533', '#9b59b6'], description: 'Cosmic purple shimmer' },
  { id: 'ruby', name: 'Ruby', price: 750, preview: ['#8b0000', '#e94560'], description: 'Precious gem red' },
  { id: 'arctic', name: 'Arctic', price: 750, preview: ['#e0f7fa', '#80deea'], description: 'Icy cool tones' },
];

const BOARD_THEMES = [
  { id: 'classic', name: 'Classic', price: 0, color: '#1a2744', description: 'Default board' },
  { id: 'midnight', name: 'Midnight', price: 500, color: '#0d1117', description: 'Pure dark board' },
  { id: 'crimson', name: 'Crimson', price: 750, color: '#2d0a0a', description: 'Dark red board' },
  { id: 'emerald', name: 'Emerald', price: 750, color: '#0a2d0a', description: 'Dark green board' },
  { id: 'royal', name: 'Royal', price: 1000, color: '#1a0a2d', description: 'Purple royalty board' },
];

function Shop() {
  const navigate = useNavigate();
  const { player, updateCosmetics } = useGame();
  const [tab, setTab] = useState('tiles');
  const [selectedSkin, setSelectedSkin] = useState(player?.tileSkin || 'classic');
  const [selectedTheme, setSelectedTheme] = useState(player?.boardTheme || 'classic');

  const handleEquipSkin = (skinId) => {
    setSelectedSkin(skinId);
    updateCosmetics(skinId, selectedTheme);
  };

  const handleEquipTheme = (themeId) => {
    setSelectedTheme(themeId);
    updateCosmetics(selectedSkin, themeId);
  };

  return (
    <div className="shop-page">
      <div className="shop-header">
        <button className="btn btn-sm btn-secondary" onClick={() => navigate('/')}>
          \u2190 Back
        </button>
        <h2>Shop</h2>
        <div className="shop-coins">
          <span className="coin-icon">\uD83D\uDCB0</span>
          <span>2,500</span>
        </div>
      </div>

      <div className="shop-tabs">
        <button className={`shop-tab ${tab === 'tiles' ? 'active' : ''}`} onClick={() => setTab('tiles')}>
          Tile Skins
        </button>
        <button className={`shop-tab ${tab === 'boards' ? 'active' : ''}`} onClick={() => setTab('boards')}>
          Board Themes
        </button>
      </div>

      <div className="shop-content animate-fadeIn">
        {tab === 'tiles' && (
          <div className="shop-grid">
            {TILE_SKINS.map(skin => (
              <div key={skin.id} className={`shop-item card ${selectedSkin === skin.id ? 'equipped' : ''}`}>
                <div className="skin-preview" style={{
                  background: `linear-gradient(135deg, ${skin.preview[0]}, ${skin.preview[1]})`
                }}>
                  <span className="preview-letter">A</span>
                  <span className="preview-value">1</span>
                </div>
                <div className="shop-item-info">
                  <span className="shop-item-name">{skin.name}</span>
                  <span className="shop-item-desc">{skin.description}</span>
                </div>
                {selectedSkin === skin.id ? (
                  <span className="equipped-badge badge badge-emerald">Equipped</span>
                ) : (
                  <button className="btn btn-sm btn-gold" onClick={() => handleEquipSkin(skin.id)}>
                    {skin.price === 0 ? 'Equip' : `${skin.price} \uD83D\uDCB0`}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'boards' && (
          <div className="shop-grid">
            {BOARD_THEMES.map(theme => (
              <div key={theme.id} className={`shop-item card ${selectedTheme === theme.id ? 'equipped' : ''}`}>
                <div className="board-preview" style={{ background: theme.color }}>
                  <div className="mini-board">
                    {Array(9).fill(0).map((_, i) => (
                      <div key={i} className="mini-cell" style={{
                        background: i === 4 ? 'rgba(255, 201, 71, 0.3)' : 'rgba(255, 255, 255, 0.05)'
                      }}></div>
                    ))}
                  </div>
                </div>
                <div className="shop-item-info">
                  <span className="shop-item-name">{theme.name}</span>
                  <span className="shop-item-desc">{theme.description}</span>
                </div>
                {selectedTheme === theme.id ? (
                  <span className="equipped-badge badge badge-emerald">Equipped</span>
                ) : (
                  <button className="btn btn-sm btn-gold" onClick={() => handleEquipTheme(theme.id)}>
                    {theme.price === 0 ? 'Equip' : `${theme.price} \uD83D\uDCB0`}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Shop;
