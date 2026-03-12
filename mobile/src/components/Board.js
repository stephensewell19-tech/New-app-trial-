import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { COLORS } from '../utils/theme';

const { width: screenWidth } = Dimensions.get('window');
const CELL_SIZE = Math.min(Math.floor((screenWidth - 40) / 15), 28);
const GAP = 1;

const BONUS_CONFIG = {
  TW: { label: 'TW', bg: 'rgba(255,107,53,0.25)', border: 'rgba(255,107,53,0.3)', labelColor: COLORS.accentOrange },
  DW: { label: 'DW', bg: 'rgba(233,69,96,0.2)', border: 'rgba(233,69,96,0.25)', labelColor: COLORS.accentPrimary },
  TL: { label: 'TL', bg: 'rgba(46,204,113,0.2)', border: 'rgba(46,204,113,0.25)', labelColor: COLORS.accentEmerald },
  DL: { label: 'DL', bg: 'rgba(0,210,255,0.15)', border: 'rgba(0,210,255,0.2)', labelColor: COLORS.accentCyan },
  PP: { label: 'PP', bg: 'rgba(155,89,182,0.25)', border: 'rgba(155,89,182,0.3)', labelColor: COLORS.accentPurple },
  ST: { label: '\u2605', bg: 'rgba(255,201,71,0.2)', border: 'rgba(255,201,71,0.3)', labelColor: COLORS.accentGold },
  __: { label: '', bg: COLORS.boardCell, border: 'rgba(255,255,255,0.03)', labelColor: 'transparent' },
};

function Board({ board, onCellPress, placements, lastPlay }) {
  if (!board) return null;

  const tempCells = new Set();
  if (placements) placements.forEach((p) => tempCells.add(`${p.row}-${p.col}`));

  const lastPlayCells = new Set();
  if (lastPlay?.placements) lastPlay.placements.forEach((p) => lastPlayCells.add(`${p.row}-${p.col}`));

  return (
    <View style={styles.boardContainer}>
      <View style={styles.board}>
        {board.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((cell, c) => {
              const bonus = BONUS_CONFIG[cell.bonus] || BONUS_CONFIG['__'];
              const hasTile = !!cell.tile;
              const isTemp = tempCells.has(`${r}-${c}`);
              const isLastPlay = lastPlayCells.has(`${r}-${c}`);
              const isForged = cell.tile?.forged;

              return (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.cell,
                    { backgroundColor: bonus.bg, borderColor: bonus.border },
                  ]}
                  onPress={() => onCellPress(r, c)}
                  activeOpacity={hasTile ? 1 : 0.6}
                >
                  {hasTile ? (
                    <View style={[
                      styles.tile,
                      isTemp && styles.tileTemp,
                      isLastPlay && styles.tileLastPlay,
                      isForged && cell.tile.rarity === 'rare' && styles.tileRare,
                      isForged && cell.tile.rarity === 'uncommon' && styles.tileUncommon,
                    ]}>
                      <Text style={styles.tileLetter}>{cell.tile.letter}</Text>
                      <Text style={styles.tileValue}>{cell.tile.value}</Text>
                    </View>
                  ) : (
                    <Text style={[
                      styles.bonusLabel,
                      { color: bonus.labelColor },
                      cell.bonus === 'ST' && { fontSize: CELL_SIZE * 0.5 },
                    ]}>
                      {bonus.label}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  boardContainer: {
    backgroundColor: COLORS.boardBg,
    borderRadius: 12,
    padding: 6,
    borderWidth: 2,
    borderColor: COLORS.boardBorder,
  },
  board: { gap: GAP },
  row: { flexDirection: 'row', gap: GAP },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 2,
    borderWidth: 1,
  },
  bonusLabel: { fontSize: CELL_SIZE * 0.3, fontWeight: '900' },

  tile: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.tileBg,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: COLORS.tileBorder,
  },
  tileTemp: { borderColor: COLORS.accentGold, borderWidth: 2 },
  tileLastPlay: { borderColor: COLORS.accentEmerald, borderWidth: 1 },
  tileRare: { borderColor: COLORS.accentPrimary, borderWidth: 1 },
  tileUncommon: { borderColor: COLORS.accentPurple, borderWidth: 1 },

  tileLetter: { fontSize: CELL_SIZE * 0.5, fontWeight: '900', color: COLORS.tileText },
  tileValue: {
    position: 'absolute', bottom: 0, right: 1,
    fontSize: CELL_SIZE * 0.25, fontWeight: '800', color: COLORS.tileValue,
  },
});

export default Board;
