import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, Modal,
  ScrollView, ActivityIndicator, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../context/GameContext';
import { COLORS, SHADOWS } from '../utils/theme';

const { width } = Dimensions.get('window');

const AVATARS = [
  { id: 'warrior', emoji: '\u2694\uFE0F', name: 'Word Warrior' },
  { id: 'wizard', emoji: '\uD83E\uDDD9', name: 'Lexi Wizard' },
  { id: 'dragon', emoji: '\uD83D\uDC09', name: 'Dragon Scribe' },
  { id: 'phoenix', emoji: '\uD83D\uDD25', name: 'Phoenix' },
  { id: 'crystal', emoji: '\uD83D\uDC8E', name: 'Crystal Mind' },
  { id: 'storm', emoji: '\u26A1', name: 'Storm Caller' },
];

export default function HomeScreen({ navigation }) {
  const { connected, player, register, quickMatch, lobby, game, waitingForOpponent } = useGame();
  const [showRegister, setShowRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('warrior');

  useEffect(() => {
    if (game) navigation.navigate('Game');
  }, [game]);

  useEffect(() => {
    if (lobby && !waitingForOpponent) navigation.navigate('Lobby');
  }, [lobby, waitingForOpponent]);

  const handleRegister = () => {
    if (username.trim()) {
      register(username.trim(), selectedAvatar);
      setShowRegister(false);
    }
  };

  const handlePlay = (action) => {
    if (!player) {
      setShowRegister(true);
      return;
    }
    action();
  };

  const menuItems = [
    { icon: '\u2694\uFE0F', title: 'Quick Match', desc: 'Find an opponent', action: () => handlePlay(quickMatch), highlight: true },
    { icon: '\uD83C\uDFAE', title: 'Custom Game', desc: 'Create or join a lobby', action: () => handlePlay(() => navigation.navigate('Lobby')) },
    { icon: '\uD83C\uDFC6', title: 'Daily Challenge', desc: 'New puzzle every day', action: () => navigation.navigate('DailyChallenge') },
    { icon: '\uD83D\uDCCA', title: 'Leaderboard', desc: 'Global rankings', action: () => navigation.navigate('Leaderboard') },
    { icon: '\uD83D\uDC64', title: 'Profile', desc: 'Stats & achievements', action: () => handlePlay(() => navigation.navigate('Profile')) },
    { icon: '\uD83D\uDED2', title: 'Shop', desc: 'Tile skins & themes', action: () => handlePlay(() => navigation.navigate('Shop')) },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Logo */}
        <View style={styles.logoSection}>
          <Text style={styles.logo}>
            <Text style={styles.logoLexi}>Lexi</Text>
            <Text style={styles.logoClash}>Clash</Text>
          </Text>
          <Text style={styles.tagline}>THE ULTIMATE WORD BATTLE</Text>
        </View>

        {/* Connection */}
        {!connected && (
          <View style={styles.connectingBanner}>
            <ActivityIndicator color={COLORS.accentPrimary} size="small" />
            <Text style={styles.connectingText}>Connecting to server...</Text>
          </View>
        )}

        {/* Player Badge */}
        {connected && player && (
          <View style={styles.playerBadge}>
            <Text style={styles.playerAvatar}>
              {AVATARS.find((a) => a.id === player.avatar)?.emoji || '\u2694\uFE0F'}
            </Text>
            <Text style={styles.playerName}>{player.username}</Text>
            <View style={styles.eloBadge}>
              <Text style={styles.eloText}>ELO {player.elo}</Text>
            </View>
          </View>
        )}

        {/* Waiting Overlay */}
        {waitingForOpponent && (
          <View style={styles.waitingBanner}>
            <ActivityIndicator color={COLORS.accentGold} size="small" />
            <Text style={styles.waitingText}>Finding an opponent...</Text>
          </View>
        )}

        {/* Menu Grid */}
        <View style={styles.menuGrid}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuCard, item.highlight && styles.menuCardHighlight]}
              onPress={item.action}
              activeOpacity={0.7}
            >
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuDesc}>{item.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Features */}
        <View style={styles.featuresStrip}>
          {[
            { icon: '\uD83D\uDD25', label: 'Power Tiles' },
            { icon: '\u2692\uFE0F', label: 'Letter Forge' },
            { icon: '\u26A1', label: 'Word Blitz' },
            { icon: '\uD83C\uDFA8', label: 'Tile Skins' },
          ].map((f, i) => (
            <View key={i} style={styles.featureItem}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureLabel}>{f.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Registration Modal */}
      <Modal visible={showRegister} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Enter the Arena</Text>
            <Text style={styles.modalSubtitle}>Choose your identity</Text>

            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your name..."
              placeholderTextColor={COLORS.textMuted}
              value={username}
              onChangeText={setUsername}
              maxLength={20}
              autoFocus
            />

            <Text style={styles.label}>Avatar</Text>
            <View style={styles.avatarGrid}>
              {AVATARS.map((avatar) => (
                <TouchableOpacity
                  key={avatar.id}
                  style={[styles.avatarOption, selectedAvatar === avatar.id && styles.avatarSelected]}
                  onPress={() => setSelectedAvatar(avatar.id)}
                >
                  <Text style={styles.avatarEmoji}>{avatar.emoji}</Text>
                  <Text style={styles.avatarName}>{avatar.name}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.btnPrimary} onPress={handleRegister}>
              <Text style={styles.btnPrimaryText}>Start Playing</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnCancel} onPress={() => setShowRegister(false)}>
              <Text style={styles.btnCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  scroll: { padding: 20, alignItems: 'center', paddingBottom: 40 },

  logoSection: { alignItems: 'center', marginTop: 20, marginBottom: 24 },
  logo: { fontSize: 48, fontWeight: '900' },
  logoLexi: { color: COLORS.textPrimary },
  logoClash: { color: COLORS.accentPrimary },
  tagline: { color: COLORS.textSecondary, fontSize: 13, letterSpacing: 3, marginTop: 4, fontWeight: '600' },

  connectingBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingVertical: 10,
    backgroundColor: 'rgba(233,69,96,0.1)', borderRadius: 20, marginBottom: 16,
  },
  connectingText: { color: COLORS.accentPrimary, fontWeight: '500' },

  playerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 8,
    backgroundColor: COLORS.bgCard, borderRadius: 24,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: 16,
  },
  playerAvatar: { fontSize: 22 },
  playerName: { fontWeight: '700', color: COLORS.textPrimary, fontSize: 15 },
  eloBadge: {
    backgroundColor: 'rgba(255,201,71,0.15)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12,
  },
  eloText: { color: COLORS.accentGold, fontSize: 12, fontWeight: '800' },

  waitingBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingVertical: 12,
    backgroundColor: COLORS.bgCard, borderRadius: 12, marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(255,201,71,0.2)',
  },
  waitingText: { color: COLORS.accentGold, fontWeight: '600' },

  menuGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 12,
    justifyContent: 'center', width: '100%', marginBottom: 20,
  },
  menuCard: {
    width: (width - 64) / 2, backgroundColor: COLORS.bgCard,
    borderRadius: 16, padding: 20, alignItems: 'center', gap: 6,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', ...SHADOWS.medium,
  },
  menuCardHighlight: {
    backgroundColor: 'rgba(233,69,96,0.1)',
    borderColor: 'rgba(233,69,96,0.3)',
  },
  menuIcon: { fontSize: 32, marginBottom: 4 },
  menuTitle: { fontWeight: '800', fontSize: 14, color: COLORS.textPrimary },
  menuDesc: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center' },

  featuresStrip: {
    flexDirection: 'row', gap: 16, paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: COLORS.bgCard, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
  },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  featureIcon: { fontSize: 16 },
  featureLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '500' },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  modal: {
    width: '100%', maxWidth: 400, backgroundColor: COLORS.bgCard,
    borderRadius: 20, padding: 24, ...SHADOWS.large,
  },
  modalTitle: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, textAlign: 'center' },
  modalSubtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 20 },

  label: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 8, marginTop: 4 },

  input: {
    backgroundColor: COLORS.bgSecondary, borderWidth: 2, borderColor: COLORS.boardBorder,
    borderRadius: 10, padding: 12, fontSize: 16, color: COLORS.textPrimary, marginBottom: 12,
  },

  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  avatarOption: {
    width: (width - 120) / 3, alignItems: 'center', gap: 4,
    paddingVertical: 10, backgroundColor: COLORS.bgSecondary,
    borderWidth: 2, borderColor: COLORS.boardBorder, borderRadius: 10,
  },
  avatarSelected: {
    borderColor: COLORS.accentPrimary, backgroundColor: 'rgba(233,69,96,0.1)',
  },
  avatarEmoji: { fontSize: 28 },
  avatarName: { fontSize: 10, color: COLORS.textSecondary },

  btnPrimary: {
    backgroundColor: COLORS.accentPrimary, borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', marginBottom: 8,
  },
  btnPrimaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  btnCancel: { paddingVertical: 10, alignItems: 'center' },
  btnCancelText: { color: COLORS.textMuted, fontWeight: '600' },
});
