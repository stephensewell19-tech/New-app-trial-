import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../utils/theme';

function TileRack({ rack, selectedTiles, placedTiles, onTileSelect, isSwapMode, isForgeMode }) {
  if (!rack) return null;

  return (
    <View style={[
      styles.rack,
      isSwapMode && styles.rackSwap,
      isForgeMode && styles.rackForge,
    ]}>
      {(isSwapMode || isForgeMode) && (
        <View style={[styles.modeLabel, isSwapMode ? styles.modeLabelSwap : styles.modeLabelForge]}>
          <Text style={styles.modeLabelText}>{isSwapMode ? 'SWAP MODE' : 'FORGE MODE'}</Text>
        </View>
      )}
      <View style={styles.tiles}>
        {rack.map((tile, index) => {
          const isSelected = selectedTiles.includes(index);
          const isPlaced = placedTiles.includes(index);
          const isForged = tile.forged;

          return (
            <TouchableOpacity
              key={tile.id || index}
              style={[
                styles.tile,
                isSelected && styles.tileSelected,
                isPlaced && styles.tilePlaced,
                isForged && tile.rarity === 'rare' && styles.tileRare,
                isForged && tile.rarity === 'uncommon' && styles.tileUncommon,
                isForged && tile.rarity === 'common' && styles.tileCommon,
                tile.letter === '*' && styles.tileWild,
                isSwapMode && isSelected && styles.tileSwapSelected,
                isForgeMode && isSelected && styles.tileForgeSelected,
              ]}
              onPress={() => !isPlaced && onTileSelect(index)}
              disabled={isPlaced}
              activeOpacity={0.7}
            >
              <Text style={styles.tileLetter}>
                {tile.letter === '*' ? '\u2606' : tile.letter}
              </Text>
              <Text style={styles.tileValue}>{tile.value}</Text>
              {isForged && (
                <Text style={styles.forgedIndicator}>{'\u2726'}</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rack: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.05)',
    position: 'relative',
  },
  rackSwap: { borderColor: 'rgba(0,210,255,0.4)' },
  rackForge: { borderColor: 'rgba(155,89,182,0.4)' },

  modeLabel: {
    position: 'absolute', top: -10, alignSelf: 'center',
    paddingHorizontal: 12, paddingVertical: 2, borderRadius: 10, zIndex: 1,
  },
  modeLabelSwap: { backgroundColor: COLORS.accentCyan },
  modeLabelForge: { backgroundColor: COLORS.accentPurple },
  modeLabelText: { fontSize: 9, fontWeight: '900', color: '#fff', letterSpacing: 1 },

  tiles: { flexDirection: 'row', justifyContent: 'center', gap: 6 },

  tile: {
    width: 44, height: 52, alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.tileBg, borderWidth: 2, borderColor: COLORS.tileBorder,
    borderRadius: 6, position: 'relative',
  },
  tileSelected: {
    transform: [{ translateY: -6 }],
    borderColor: COLORS.accentCyan,
    backgroundColor: 'rgba(0,210,255,0.08)',
  },
  tilePlaced: { opacity: 0.2 },
  tileWild: { borderColor: COLORS.accentGold },
  tileRare: { borderColor: COLORS.accentPrimary, backgroundColor: 'rgba(233,69,96,0.08)' },
  tileUncommon: { borderColor: COLORS.accentPurple, backgroundColor: 'rgba(155,89,182,0.08)' },
  tileCommon: { borderColor: COLORS.accentCyan, backgroundColor: 'rgba(0,210,255,0.08)' },
  tileSwapSelected: { borderColor: COLORS.accentCyan, backgroundColor: 'rgba(0,210,255,0.12)' },
  tileForgeSelected: { borderColor: COLORS.accentPurple, backgroundColor: 'rgba(155,89,182,0.12)' },

  tileLetter: { fontSize: 18, fontWeight: '900', color: COLORS.tileText },
  tileValue: { fontSize: 9, fontWeight: '800', color: COLORS.tileValue },
  forgedIndicator: {
    position: 'absolute', top: 1, right: 2,
    fontSize: 8, color: COLORS.accentPurple,
  },
});

export default TileRack;
