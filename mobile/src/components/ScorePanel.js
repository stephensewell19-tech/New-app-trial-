import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../utils/theme';

function ScorePanel({ players, scores, currentTurn, myId }) {
  if (!players || !scores) return null;

  return (
    <View style={styles.panel}>
      {players.map((player) => {
        const isMe = player.id === myId;
        const isTurn = player.id === currentTurn;
        return (
          <View key={player.id} style={[styles.scoreItem, isTurn && styles.scoreItemActive]}>
            <View style={styles.playerInfo}>
              <View style={[styles.turnDot, isTurn && styles.turnDotActive]} />
              <Text style={styles.username} numberOfLines={1}>
                {player.username}{isMe ? ' (You)' : ''}
              </Text>
            </View>
            <Text style={styles.scoreValue}>{scores[player.id] || 0}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingVertical: 6,
  },
  scoreItem: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 8, paddingHorizontal: 10,
    backgroundColor: COLORS.bgSecondary, borderRadius: 10,
    borderWidth: 1, borderColor: 'transparent',
  },
  scoreItemActive: {
    borderColor: COLORS.accentGold, backgroundColor: 'rgba(255,201,71,0.06)',
  },
  playerInfo: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  turnDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.textMuted },
  turnDotActive: { backgroundColor: COLORS.accentGold },
  username: { fontWeight: '700', fontSize: 12, color: COLORS.textPrimary, flex: 1 },
  scoreValue: { fontSize: 20, fontWeight: '900', color: COLORS.accentGold },
});

export default ScorePanel;
