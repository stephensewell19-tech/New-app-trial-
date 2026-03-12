import React, { useEffect, useState } from 'react';
import './PowerEffects.css';

const EFFECT_INFO = {
  double_word: { icon: '\u00D72', label: 'Double Word!', color: 'var(--accent-primary)' },
  extra_turn: { icon: '\u21BB', label: 'Extra Turn!', color: 'var(--accent-gold)' },
  bonus_points: { icon: '+15', label: 'Bonus Points!', color: 'var(--accent-emerald)' },
  all_tiles_bonus: { icon: '+50', label: 'All Tiles Bonus!', color: 'var(--accent-gold)' },
  forge_bonus: { icon: '\u2726', label: 'Forge Bonus!', color: 'var(--accent-purple)' }
};

function PowerEffects({ effects }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (effects.length > 0) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [effects]);

  if (!visible || effects.length === 0) return null;

  return (
    <div className="power-effects-overlay">
      {effects.map((effect, i) => {
        const info = EFFECT_INFO[effect.type];
        if (!info) return null;
        return (
          <div key={i} className="power-effect animate-slideUp" style={{ animationDelay: `${i * 0.2}s` }}>
            <span className="power-icon" style={{ color: info.color }}>{info.icon}</span>
            <span className="power-label">{info.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default PowerEffects;
