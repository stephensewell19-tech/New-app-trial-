import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../context/GameContext';
import { COLORS, SHADOWS } from '../utils/theme';

const { width } = Dimensions.get('window');

const TILE_SKINS = [
  { id: 'classic', name: 'Classic', price: 0, colors: ['#2c3e6d', '#4a6fa5'], desc: 'Original look' },
  { id: 'ocean', name: 'Ocean', price: 500, colors: ['#006994', '#00a8cc'], desc: 'Deep sea vibes' },
  { id: 'sunset', name: 'Sunset', price: 500, colors: ['#ff6b35', '#ffc947'], desc: 'Warm gradients' },
  { id: 'neon', name: 'Neon', price: 750, colors: ['#ff00ff', '#00ffff'], desc: 'Cyberpunk glow' },
  { id: 'forest', name: 'Forest', price: 500, colors: ['#2d5a27', '#4a9c3f'], desc: 'Woodland tones' },
  { id: 'galaxy', name: 'Galaxy', price: 1000, colors: ['#1a0533', '#9b59b6'], desc: 'Cosmic shimmer' },
  { id: 'ruby', name: 'Ruby', price: 750, colors: ['#8b0000', '#e94560'], desc: 'Gem red' },
  { id: 'arctic', name: 'Arctic', price: 750, colors: ['#4a8da8', '#80deea'], desc: 'Icy cool' },
];

const BOARD_THEMES = [
  { id: 'classic', name: 'Classic', price: 0, color: '#1a2744', desc: 'Default board' },
  { id: 'midnight', name: 'Midnight', price: 500, color: '#0d1117', desc: 'Pure dark' },
  { id: 'crimson', name: 'Crimson', price: 750, color: '#2d0a0a', desc: 'Dark red' },
  { id: 'emerald', name: 'Emerald', price: 750, color: '#0a2d0a', desc: 'Dark green' },
  { id: 'royal', name: 'Royal', price: 1000, color: '#1a0a2d', desc: 'Purple royalty' },
];

export default function ShopScreen({ navigation }) {
  const { player, updateCosmetics } = useGame();
  const [tab, setTab] = useState('tiles');
  const [selectedSkin, setSelectedSkin] = useState(player?.tileSkin || 'classic');
  const [selectedTheme, setSelectedTheme] = useState(player?.boardTheme || 'classic');

  const handleEquipSkin = (id) => { setSelectedSkin(id); updateCosmetics(id, selectedTheme); };
  const handleEquipTheme = (id) => { setSelectedTheme(id); updateCosmetics(selectedSkin, id); };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>{'\u2190'} Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shop</Text>
        <View style={styles.coinBadge}>
          <Text style={{ fontSize: 16 }}>{'\uD83D\uDCB0'}</Text>
          <Text style={styles.coinText}>2,500</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab === 'tiles' && styles.tabActive]} onPress={() => setTab('tiles')}>
          <Text style={[styles.tabText, tab === 'tiles' && styles.tabTextActive]}>Tile Skins</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === 'boards' && styles.tabActive]} onPress={() => setTab('boards')}>
          <Text style={[styles.tabText, tab === 'boards' && styles.tabTextActive]}>Board Themes</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {tab === 'tiles' && (
          <View style={styles.grid}>
            {TILE_SKINS.map((skin) => {
              const equipped = selectedSkin === skin.id;
              return (
                <View key={skin.id} style={[styles.shopCard, equipped && styles.shopCardEquipped]}>
                  <View style={[styles.skinPreview, { backgroundColor: skin.colors[0] }]}>
                    <Text style={styles.previewLetter}>A</Text>
                    <Text style={styles.previewValue}>1</Text>
                  </View>
                  <Text style={styles.itemName}>{skin.name}</Text>
                  <Text style={styles.itemDesc}>{skin.desc}</Text>
                  {equipped ? (
                    <View style={styles.equippedBadge}>
                      <Text style={styles.equippedText}>Equipped</Text>
                    </View>
                  ) : (
                    <TouchableOpacity style={styles.buyBtn} onPress={() => handleEquipSkin(skin.id)}>
                      <Text style={styles.buyBtnText}>{skin.price === 0 ? 'Equip' : `${skin.price} \uD83D\uDCB0`}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {tab === 'boards' && (
          <View style={styles.grid}>
            {BOARD_THEMES.map((theme) => {
              const equipped = selectedTheme === theme.id;
              return (
                <View key={theme.id} style={[styles.shopCard, equipped && styles.shopCardEquipped]}>
                  <View style={[styles.boardPreview, { backgroundColor: theme.color }]}>
                    <View style={styles.miniBoard}>
                      {Array(9).fill(0).map((_, i) => (
                        <View key={i} style={[styles.miniCell, i === 4 && { backgroundColor: 'rgba(255,201,71,0.3)' }]} />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.itemName}>{theme.name}</Text>
                  <Text style={styles.itemDesc}>{theme.desc}</Text>
                  {equipped ? (
                    <View style={styles.equippedBadge}>
                      <Text style={styles.equippedText}>Equipped</Text>
                    </View>
                  ) : (
                    <TouchableOpacity style={styles.buyBtn} onPress={() => handleEquipTheme(theme.id)}>
                      <Text style={styles.buyBtnText}>{theme.price === 0 ? 'Equip' : `${theme.price} \uD83D\uDCB0`}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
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
  coinBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,201,71,0.1)', borderWidth: 1, borderColor: 'rgba(255,201,71,0.2)',
    borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6,
  },
  coinText: { color: COLORS.accentGold, fontWeight: '800', fontSize: 14 },

  tabs: {
    flexDirection: 'row', marginHorizontal: 16, backgroundColor: COLORS.bgSecondary,
    borderRadius: 10, padding: 3, marginBottom: 12,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: COLORS.accentPrimary },
  tabText: { fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: '#fff' },

  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },

  shopCard: {
    width: (width - 42) / 2, backgroundColor: COLORS.bgCard, borderRadius: 14,
    padding: 14, alignItems: 'center', gap: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', ...SHADOWS.small,
  },
  shopCardEquipped: { borderColor: 'rgba(46,204,113,0.3)' },

  skinPreview: {
    width: 56, height: 64, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.1)',
  },
  previewLetter: { fontSize: 22, fontWeight: '900', color: '#fff' },
  previewValue: { fontSize: 9, fontWeight: '800', color: 'rgba(255,255,255,0.6)' },

  boardPreview: {
    width: 64, height: 64, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.1)',
  },
  miniBoard: { flexDirection: 'row', flexWrap: 'wrap', width: 42, gap: 2 },
  miniCell: { width: 12, height: 12, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.05)' },

  itemName: { fontWeight: '800', fontSize: 14, color: COLORS.textPrimary },
  itemDesc: { fontSize: 11, color: COLORS.textSecondary },

  equippedBadge: { backgroundColor: 'rgba(46,204,113,0.15)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  equippedText: { color: COLORS.accentEmerald, fontWeight: '800', fontSize: 11 },

  buyBtn: { backgroundColor: COLORS.accentGold, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6 },
  buyBtnText: { color: COLORS.bgPrimary, fontWeight: '800', fontSize: 12 },
});
