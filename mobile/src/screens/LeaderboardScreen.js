import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../utils/theme';

const MOCK_LEADERS = [
  { username: 'WordMaster99', elo: 1850, wins: 142 },
  { username: 'LexiQueen', elo: 1720, wins: 118 },
  { username: 'VocabKing', elo: 1690, wins: 105 },
  { username: 'SyllableSlayer', elo: 1640, wins: 98 },
  { username: 'GrammarNinja', elo: 1580, wins: 87 },
  { username: 'WordSmith', elo: 1520, wins: 76 },
  { username: 'LetterLord', elo: 1480, wins: 71 },
  { username: 'TileChamp', elo: 1450, wins: 65 },
  { username: 'PuzzlePro', elo: 1420, wins: 59 },
  { username: 'AlphabetAce', elo: 1380, wins: 52 },
];

export default function LeaderboardScreen({ navigation }) {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((data) => { setLeaders(data); setLoading(false); })
      .catch(() => { setLeaders(MOCK_LEADERS); setLoading(false); });
  }, []);

  const getRankEmoji = (i) => {
    if (i === 0) return '\uD83E\uDD47';
    if (i === 1) return '\uD83E\uDD48';
    if (i === 2) return '\uD83E\uDD49';
    return `${i + 1}`;
  };

  const getRowStyle = (i) => {
    if (i === 0) return { borderColor: 'rgba(255,201,71,0.3)', backgroundColor: 'rgba(255,201,71,0.05)' };
    if (i === 1) return { borderColor: 'rgba(192,192,192,0.2)', backgroundColor: 'rgba(192,192,192,0.03)' };
    if (i === 2) return { borderColor: 'rgba(205,127,50,0.2)', backgroundColor: 'rgba(205,127,50,0.03)' };
    return {};
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>{'\u2190'} Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leaderboard</Text>
        <View style={{ width: 60 }} />
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.accentPrimary} size="large" style={{ marginTop: 60 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {leaders.map((p, i) => (
            <View key={i} style={[styles.row, getRowStyle(i), { borderWidth: i < 3 ? 1 : 0 }]}>
              <Text style={[styles.rank, i === 0 && { color: COLORS.accentGold }]}>{getRankEmoji(i)}</Text>
              <View style={styles.playerInfo}>
                <Text style={styles.playerName}>{p.username}</Text>
                <Text style={styles.playerWins}>{p.wins} wins</Text>
              </View>
              <View style={styles.eloCol}>
                <Text style={styles.eloValue}>{p.elo}</Text>
                <Text style={styles.eloLabel}>ELO</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  backBtn: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: COLORS.bgCard, borderRadius: 8 },
  backText: { color: COLORS.textPrimary, fontWeight: '600', fontSize: 13 },
  headerTitle: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },

  scroll: { padding: 16, gap: 8, paddingBottom: 40 },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingVertical: 14, paddingHorizontal: 16,
    backgroundColor: COLORS.bgCard, borderRadius: 12, ...SHADOWS.small,
  },
  rank: { fontSize: 22, width: 36, textAlign: 'center', fontWeight: '900', color: COLORS.textMuted },
  playerInfo: { flex: 1 },
  playerName: { fontWeight: '800', fontSize: 15, color: COLORS.textPrimary },
  playerWins: { fontSize: 12, color: COLORS.textSecondary },
  eloCol: { alignItems: 'flex-end' },
  eloValue: { fontSize: 20, fontWeight: '900', color: COLORS.accentGold },
  eloLabel: { fontSize: 9, color: COLORS.textMuted, fontWeight: '800', letterSpacing: 1 },
});
