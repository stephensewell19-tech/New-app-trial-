import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../context/GameContext';
import { COLORS, SHADOWS } from '../utils/theme';

const { width } = Dimensions.get('window');
const AVATAR_MAP = {
  warrior: '\u2694\uFE0F', wizard: '\uD83E\uDDD9', dragon: '\uD83D\uDC09',
  phoenix: '\uD83D\uDD25', crystal: '\uD83D\uDC8E', storm: '\u26A1',
};

const ACHIEVEMENTS = [
  { icon: '\uD83C\uDF1F', name: 'First Victory', desc: 'Win your first game', check: (p) => p.wins >= 1 },
  { icon: '\uD83D\uDCDA', name: 'Wordsmith', desc: 'Play 50 words', check: (p) => p.wordsPlayed >= 50 },
  { icon: '\uD83D\uDD25', name: 'Rising Star', desc: 'Reach 1200 ELO', check: (p) => p.elo >= 1200 },
  { icon: '\uD83C\uDFC6', name: 'Champion', desc: 'Win 10 games', check: (p) => p.wins >= 10 },
  { icon: '\uD83D\uDCA5', name: 'Big Score', desc: 'Score 50+ in one play', check: (p) => p.bestWord?.score >= 50 },
  { icon: '\uD83D\uDC51', name: 'Master', desc: 'Reach 1500 ELO', check: (p) => p.elo >= 1500 },
];

export default function ProfileScreen({ navigation }) {
  const { player } = useGame();

  if (!player) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>{'\u2190'} Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={[styles.card, { alignItems: 'center', paddingVertical: 40 }]}>
          <Text style={{ color: COLORS.textSecondary }}>Please register first.</Text>
          <TouchableOpacity style={[styles.primaryBtn, { marginTop: 16 }]} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.primaryBtnText}>Go Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const winRate = player.wins + player.losses > 0 ? Math.round((player.wins / (player.wins + player.losses)) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>{'\u2190'} Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={[styles.card, { alignItems: 'center' }]}>
          <Text style={styles.avatarLarge}>{AVATAR_MAP[player.avatar] || '\u2694\uFE0F'}</Text>
          <Text style={styles.profileName}>{player.username}</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: 'rgba(255,201,71,0.15)' }]}>
              <Text style={[styles.badgeText, { color: COLORS.accentGold }]}>ELO {player.elo}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: 'rgba(46,204,113,0.15)' }]}>
              <Text style={[styles.badgeText, { color: COLORS.accentEmerald }]}>{player.tileSkin} skin</Text>
            </View>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {[
            { value: player.wins, label: 'Wins' },
            { value: player.losses, label: 'Losses' },
            { value: `${winRate}%`, label: 'Win Rate' },
            { value: player.wordsPlayed, label: 'Words' },
          ].map((s, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Best Word */}
        {player.bestWord?.word && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>BEST WORD</Text>
            <View style={styles.bestWordRow}>
              <Text style={styles.bestWordText}>{player.bestWord.word}</Text>
              <View style={styles.bestWordScore}>
                <Text style={styles.bestWordScoreText}>{player.bestWord.score} pts</Text>
              </View>
            </View>
          </View>
        )}

        {/* Achievements */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>ACHIEVEMENTS</Text>
          <View style={styles.achievementsGrid}>
            {ACHIEVEMENTS.map((a, i) => {
              const unlocked = a.check(player);
              return (
                <View key={i} style={[styles.achievement, !unlocked && styles.achievementLocked]}>
                  <Text style={[styles.achievementIcon, !unlocked && { opacity: 0.3 }]}>{a.icon}</Text>
                  <Text style={[styles.achievementName, !unlocked && { opacity: 0.4 }]}>{a.name}</Text>
                  <Text style={styles.achievementDesc}>{a.desc}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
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

  scroll: { padding: 16, gap: 12, paddingBottom: 40 },

  card: { backgroundColor: COLORS.bgCard, borderRadius: 16, padding: 20, ...SHADOWS.medium },

  avatarLarge: { fontSize: 56, marginBottom: 8 },
  profileName: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 10 },
  badgeRow: { flexDirection: 'row', gap: 8 },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 12, fontWeight: '800' },

  statsGrid: { flexDirection: 'row', gap: 8 },
  statCard: {
    flex: 1, backgroundColor: COLORS.bgCard, borderRadius: 12, paddingVertical: 14, alignItems: 'center', ...SHADOWS.small,
  },
  statValue: { fontSize: 22, fontWeight: '900', color: COLORS.accentGold },
  statLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '700', textTransform: 'uppercase', marginTop: 2 },

  sectionTitle: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '800', letterSpacing: 1, marginBottom: 12 },

  bestWordRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  bestWordText: { fontSize: 28, fontWeight: '900', color: COLORS.accentGold, letterSpacing: 3 },
  bestWordScore: { backgroundColor: 'rgba(255,201,71,0.15)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  bestWordScoreText: { color: COLORS.accentGold, fontWeight: '800' },

  achievementsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  achievement: {
    width: (width - 76) / 3, alignItems: 'center', gap: 4, paddingVertical: 14, paddingHorizontal: 4,
    backgroundColor: COLORS.bgSecondary, borderRadius: 10,
  },
  achievementLocked: { opacity: 0.4 },
  achievementIcon: { fontSize: 24 },
  achievementName: { fontWeight: '800', fontSize: 10, color: COLORS.textPrimary, textAlign: 'center' },
  achievementDesc: { fontSize: 9, color: COLORS.textSecondary, textAlign: 'center' },

  primaryBtn: { backgroundColor: COLORS.accentPrimary, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 24 },
  primaryBtnText: { color: '#fff', fontWeight: '800' },
});
