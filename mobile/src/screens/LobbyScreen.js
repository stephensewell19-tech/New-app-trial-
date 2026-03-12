import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, ActivityIndicator, Dimensions, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { useGame } from '../context/GameContext';
import { COLORS, SHADOWS } from '../utils/theme';

const { width } = Dimensions.get('window');

export default function LobbyScreen({ navigation, route }) {
  const { player, lobby, game, error, createLobby, joinLobby, startGame } = useGame();
  const [tab, setTab] = useState('create');
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState('classic');
  const [settings, setSettings] = useState({ powerTiles: true, letterForge: true, timeLimit: 0 });

  useEffect(() => {
    if (!player) navigation.navigate('Home');
  }, [player]);

  useEffect(() => {
    if (game) navigation.navigate('Game');
  }, [game]);

  const handleCreate = () => createLobby(mode, settings);

  const handleJoin = () => {
    if (joinCode.trim()) joinLobby(joinCode.trim().toUpperCase());
  };

  const handleStart = () => {
    if (lobby) startGame(lobby.id);
  };

  const copyCode = async () => {
    if (lobby?.id) {
      await Clipboard.setStringAsync(lobby.id);
      Alert.alert('Copied!', 'Lobby code copied to clipboard');
    }
  };

  const isHost = lobby && player && lobby.host === player.id;

  const modes = [
    { id: 'classic', icon: '\uD83C\uDFAF', name: 'Classic', desc: 'Turn-based' },
    { id: 'blitz', icon: '\u26A1', name: 'Blitz', desc: 'Timed turns' },
    { id: 'powerplay', icon: '\uD83D\uDD25', name: 'Power Play', desc: 'Extra power' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>{'\u2190'} Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Game Lobby</Text>
        <View style={{ width: 60 }} />
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {!lobby ? (
          <>
            {/* Tabs */}
            <View style={styles.tabs}>
              <TouchableOpacity
                style={[styles.tab, tab === 'create' && styles.tabActive]}
                onPress={() => setTab('create')}
              >
                <Text style={[styles.tabText, tab === 'create' && styles.tabTextActive]}>Create Game</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, tab === 'join' && styles.tabActive]}
                onPress={() => setTab('join')}
              >
                <Text style={[styles.tabText, tab === 'join' && styles.tabTextActive]}>Join Game</Text>
              </TouchableOpacity>
            </View>

            {tab === 'create' ? (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Game Mode</Text>
                <View style={styles.modeGrid}>
                  {modes.map((m) => (
                    <TouchableOpacity
                      key={m.id}
                      style={[styles.modeCard, mode === m.id && styles.modeCardSelected]}
                      onPress={() => setMode(m.id)}
                    >
                      <Text style={styles.modeIcon}>{m.icon}</Text>
                      <Text style={styles.modeName}>{m.name}</Text>
                      <Text style={styles.modeDesc}>{m.desc}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.sectionTitle}>Settings</Text>
                <TouchableOpacity
                  style={styles.settingRow}
                  onPress={() => setSettings((s) => ({ ...s, powerTiles: !s.powerTiles }))}
                >
                  <Text style={styles.settingLabel}>Power Tiles</Text>
                  <View style={[styles.toggle, settings.powerTiles && styles.toggleOn]}>
                    <View style={[styles.toggleDot, settings.powerTiles && styles.toggleDotOn]} />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.settingRow}
                  onPress={() => setSettings((s) => ({ ...s, letterForge: !s.letterForge }))}
                >
                  <Text style={styles.settingLabel}>Letter Forge</Text>
                  <View style={[styles.toggle, settings.letterForge && styles.toggleOn]}>
                    <View style={[styles.toggleDot, settings.letterForge && styles.toggleDotOn]} />
                  </View>
                </TouchableOpacity>

                <TouchableOpacity style={styles.btnPrimary} onPress={handleCreate}>
                  <Text style={styles.btnPrimaryText}>Create Lobby</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Join a Game</Text>
                <Text style={styles.joinDesc}>Enter the lobby code from your friend</Text>
                <TextInput
                  style={styles.codeInput}
                  placeholder="LOBBY CODE"
                  placeholderTextColor={COLORS.textMuted}
                  value={joinCode}
                  onChangeText={(t) => setJoinCode(t.toUpperCase())}
                  maxLength={8}
                  autoCapitalize="characters"
                  autoFocus
                />
                <TouchableOpacity style={styles.btnPrimary} onPress={handleJoin}>
                  <Text style={styles.btnPrimaryText}>Join Lobby</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        ) : (
          <View style={styles.card}>
            {/* Lobby Code */}
            <View style={styles.codeDisplay}>
              <Text style={styles.codeLabel}>Lobby Code</Text>
              <Text style={styles.codeValue}>{lobby.id}</Text>
              <TouchableOpacity style={styles.copyBtn} onPress={copyCode}>
                <Text style={styles.copyBtnText}>Copy</Text>
              </TouchableOpacity>
            </View>

            {/* Badges */}
            <View style={styles.badgeRow}>
              <View style={[styles.badge, { backgroundColor: 'rgba(255,201,71,0.15)' }]}>
                <Text style={[styles.badgeText, { color: COLORS.accentGold }]}>{mode.toUpperCase()}</Text>
              </View>
              {lobby.settings?.powerTiles && (
                <View style={[styles.badge, { backgroundColor: 'rgba(155,89,182,0.15)' }]}>
                  <Text style={[styles.badgeText, { color: COLORS.accentPurple }]}>POWER TILES</Text>
                </View>
              )}
            </View>

            {/* Players */}
            <Text style={styles.sectionTitle}>Players ({lobby.players?.length || 0}/4)</Text>
            {(lobby.playerDetails || lobby.players || []).map((p, i) => (
              <View key={i} style={styles.playerRow}>
                <Text style={{ fontSize: 20 }}>{'\uD83D\uDC64'}</Text>
                <Text style={styles.playerName}>
                  {typeof p === 'string' ? `Player ${i + 1}` : p?.username || `Player ${i + 1}`}
                </Text>
                {(typeof p === 'string' ? p : p?.id) === lobby.host && (
                  <View style={[styles.badge, { backgroundColor: 'rgba(255,201,71,0.15)' }]}>
                    <Text style={[styles.badgeText, { color: COLORS.accentGold }]}>HOST</Text>
                  </View>
                )}
              </View>
            ))}

            {isHost ? (
              <TouchableOpacity
                style={[styles.btnPrimary, lobby.players?.length < 2 && styles.btnDisabled]}
                onPress={handleStart}
                disabled={lobby.players?.length < 2}
              >
                <Text style={styles.btnPrimaryText}>
                  {lobby.players?.length < 2 ? 'Waiting for players...' : 'Start Game'}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.waitingRow}>
                <ActivityIndicator color={COLORS.accentGold} size="small" />
                <Text style={styles.waitingLabel}>Waiting for host to start...</Text>
              </View>
            )}
          </View>
        )}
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

  errorBanner: {
    marginHorizontal: 16, padding: 10, backgroundColor: 'rgba(233,69,96,0.15)',
    borderRadius: 10, borderWidth: 1, borderColor: 'rgba(233,69,96,0.3)',
  },
  errorText: { color: COLORS.accentPrimary, textAlign: 'center', fontWeight: '500' },

  scroll: { padding: 16, paddingBottom: 40 },

  tabs: {
    flexDirection: 'row', backgroundColor: COLORS.bgSecondary,
    borderRadius: 10, padding: 3, marginBottom: 16,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: COLORS.accentPrimary },
  tabText: { fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: '#fff' },

  card: {
    backgroundColor: COLORS.bgCard, borderRadius: 16, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', ...SHADOWS.medium,
  },

  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 12, marginTop: 8 },

  modeGrid: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  modeCard: {
    flex: 1, alignItems: 'center', gap: 4, paddingVertical: 14,
    backgroundColor: COLORS.bgSecondary, borderWidth: 2, borderColor: COLORS.boardBorder, borderRadius: 10,
  },
  modeCardSelected: { borderColor: COLORS.accentPrimary, backgroundColor: 'rgba(233,69,96,0.08)' },
  modeIcon: { fontSize: 24 },
  modeName: { fontWeight: '800', fontSize: 12, color: COLORS.textPrimary },
  modeDesc: { fontSize: 10, color: COLORS.textSecondary },

  settingRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  settingLabel: { fontWeight: '600', color: COLORS.textPrimary },
  toggle: {
    width: 44, height: 24, borderRadius: 12, backgroundColor: COLORS.bgSecondary,
    borderWidth: 2, borderColor: COLORS.boardBorder, justifyContent: 'center', paddingHorizontal: 2,
  },
  toggleOn: { borderColor: COLORS.accentPrimary, backgroundColor: 'rgba(233,69,96,0.15)' },
  toggleDot: {
    width: 16, height: 16, borderRadius: 8, backgroundColor: COLORS.textSecondary,
  },
  toggleDotOn: { backgroundColor: COLORS.accentPrimary, alignSelf: 'flex-end' },

  joinDesc: { color: COLORS.textSecondary, marginBottom: 16 },
  codeInput: {
    backgroundColor: COLORS.bgSecondary, borderWidth: 2, borderColor: COLORS.boardBorder,
    borderRadius: 10, padding: 14, fontSize: 22, fontWeight: '900',
    color: COLORS.textPrimary, textAlign: 'center', letterSpacing: 4, marginBottom: 16,
  },

  btnPrimary: {
    backgroundColor: COLORS.accentPrimary, borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', marginTop: 16,
  },
  btnPrimaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  btnDisabled: { opacity: 0.5 },

  codeDisplay: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 12,
  },
  codeLabel: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 13 },
  codeValue: { fontSize: 28, fontWeight: '900', color: COLORS.accentGold, letterSpacing: 3 },
  copyBtn: { backgroundColor: COLORS.bgSecondary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  copyBtnText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 12 },

  badgeRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 16 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: '800' },

  playerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, paddingHorizontal: 14, backgroundColor: COLORS.bgSecondary,
    borderRadius: 10, marginBottom: 8,
  },
  playerName: { flex: 1, fontWeight: '700', color: COLORS.textPrimary },

  waitingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 16 },
  waitingLabel: { color: COLORS.textSecondary, fontWeight: '600' },
});
