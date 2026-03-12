import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../utils/theme';

const EFFECT_INFO = {
  double_word: { icon: '\u00D72', label: 'Double Word!', color: COLORS.accentPrimary },
  extra_turn: { icon: '\u21BB', label: 'Extra Turn!', color: COLORS.accentGold },
  bonus_points: { icon: '+15', label: 'Bonus Points!', color: COLORS.accentEmerald },
  all_tiles_bonus: { icon: '+50', label: 'All Tiles Bonus!', color: COLORS.accentGold },
  forge_bonus: { icon: '\u2726', label: 'Forge Bonus!', color: COLORS.accentPurple },
};

function PowerEffectOverlay({ effects }) {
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
    <View style={styles.overlay}>
      {effects.map((effect, i) => {
        const info = EFFECT_INFO[effect.type];
        if (!info) return null;
        return (
          <View key={i} style={styles.effectCard}>
            <Text style={[styles.effectIcon, { color: info.color }]}>{info.icon}</Text>
            <Text style={styles.effectLabel}>{info.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute', top: '40%', left: 0, right: 0,
    alignItems: 'center', gap: 8, zIndex: 100,
  },
  effectCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(15,14,23,0.95)', paddingHorizontal: 20, paddingVertical: 12,
    borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  effectIcon: { fontSize: 24, fontWeight: '900' },
  effectLabel: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
});

export default PowerEffectOverlay;
