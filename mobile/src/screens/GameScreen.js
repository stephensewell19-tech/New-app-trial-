import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Dimensions, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../context/GameContext';
import { COLORS, SHADOWS } from '../utils/theme';
import Board from '../components/Board';
import TileRack from '../components/TileRack';
import ScorePanel from '../components/ScorePanel';
import ChatPanel from '../components/ChatPanel';
import PowerEffectOverlay from '../components/PowerEffectOverlay';

export default function GameScreen({ navigation }) {
  const {
    game, board, rack, scores, currentTurn, players, player,
    tilesRemaining, isGameOver, winner, lastPlay, powerEffects, error,
    placeTiles, skipTurn, swapTiles, forfeitGame, forgeLetters,
  } = useGame();

  const [selectedTiles, setSelectedTiles] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [isSwapMode, setIsSwapMode] = useState(false);
  const [isForgeMode, setIsForgeMode] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);

  const isMyTurn = player && currentTurn === player.id;

  useEffect(() => {
    if (!game) navigation.navigate('Home');
  }, [game]);

  useEffect(() => {
    if (isGameOver) setShowGameOver(true);
  }, [isGameOver]);

  const handleCellPress = useCallback((row, col) => {
    if (!isMyTurn || isSwapMode || isForgeMode) return;
    if (board[row][col].tile) return;
    if (selectedTiles.length > 0) {
      const tileIndex = selectedTiles[0];
      setPlacements((prev) => [...prev, { row, col, tileIndex }]);
      setSelectedTiles((prev) => prev.slice(1));
    }
  }, [isMyTurn, isSwapMode, isForgeMode, board, selectedTiles]);

  const handleTileSelect = useCallback((index) => {
    if (isSwapMode || isForgeMode) {
      setSelectedTiles((prev) => {
        if (prev.includes(index)) return prev.filter((i) => i !== index);
        if (isForgeMode && prev.length >= 2) return [prev[1], index];
        return [...prev, index];
      });
    } else {
      setSelectedTiles((prev) =>
        prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
      );
    }
  }, [isSwapMode, isForgeMode]);

  const handleSubmitWord = useCallback(() => {
    if (placements.length === 0) return;
    placeTiles(game.id, placements);
    setPlacements([]);
    setSelectedTiles([]);
  }, [game, placements, placeTiles]);

  const handleRecall = () => { setPlacements([]); setSelectedTiles([]); };

  const handleSwap = () => {
    if (isSwapMode && selectedTiles.length > 0) {
      swapTiles(game.id, selectedTiles);
      setSelectedTiles([]); setIsSwapMode(false);
    } else {
      setIsSwapMode(!isSwapMode); setIsForgeMode(false);
      setSelectedTiles([]); setPlacements([]);
    }
  };

  const handleForge = () => {
    if (isForgeMode && selectedTiles.length === 2) {
      forgeLetters(game.id, selectedTiles);
      setSelectedTiles([]); setIsForgeMode(false);
    } else {
      setIsForgeMode(!isForgeMode); setIsSwapMode(false);
      setSelectedTiles([]); setPlacements([]);
    }
  };

  const handleSkip = () => {
    skipTurn(game.id); setSelectedTiles([]); setPlacements([]);
  };

  const handleForfeit = () => {
    Alert.alert('Forfeit Game?', 'This will count as a loss.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Forfeit', style: 'destructive', onPress: () => forfeitGame(game.id) },
    ]);
  };

  if (!game || !board) return null;

  // Build display board with temp placements
  const displayBoard = board.map((row) => row.map((cell) => ({ ...cell })));
  placements.forEach((p) => {
    const tile = rack[p.tileIndex];
    if (tile) {
      displayBoard[p.row][p.col] = { ...displayBoard[p.row][p.col], tile: { ...tile, temporary: true } };
    }
  });

  const placedIndices = placements.map((p) => p.tileIndex);
  const winnerPlayer = players.find((p) => p.id === winner);
  const isWinner = winner === player?.id;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={styles.backBtn}>
          <Text style={styles.backText}>{'\u2190'}</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.tilesLeft}>{tilesRemaining} tiles</Text>
          <View style={[styles.turnBadge, isMyTurn && styles.turnBadgeActive]}>
            <Text style={[styles.turnText, isMyTurn && styles.turnTextActive]}>
              {isMyTurn ? 'Your Turn' : "Opponent's Turn"}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => setShowChat(true)} style={styles.chatBtn}>
          <Text style={{ fontSize: 18 }}>{'\uD83D\uDCAC'}</Text>
        </TouchableOpacity>
      </View>

      {/* Score Panel */}
      <ScorePanel players={players} scores={scores} currentTurn={currentTurn} myId={player?.id} />

      {/* Error */}
      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Board */}
      <ScrollView
        contentContainerStyle={styles.boardScroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false} bounces={false}>
          <Board board={displayBoard} onCellPress={handleCellPress} placements={placements} lastPlay={lastPlay} />
        </ScrollView>
      </ScrollView>

      {/* Tile Rack */}
      <TileRack
        rack={rack}
        selectedTiles={selectedTiles}
        placedTiles={placedIndices}
        onTileSelect={handleTileSelect}
        isSwapMode={isSwapMode}
        isForgeMode={isForgeMode}
      />

      {/* Action Bar */}
      <View style={styles.actionBar}>
        {isSwapMode ? (
          <>
            <TouchableOpacity style={styles.actionBtn} onPress={() => { setIsSwapMode(false); setSelectedTiles([]); }}>
              <Text style={styles.actionBtnText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.actionHint}>Select tiles to swap</Text>
            <TouchableOpacity
              style={[styles.actionBtnPrimary, selectedTiles.length === 0 && styles.actionBtnDisabled]}
              onPress={handleSwap}
              disabled={selectedTiles.length === 0}
            >
              <Text style={styles.actionBtnPrimaryText}>Swap {selectedTiles.length}</Text>
            </TouchableOpacity>
          </>
        ) : isForgeMode ? (
          <>
            <TouchableOpacity style={styles.actionBtn} onPress={() => { setIsForgeMode(false); setSelectedTiles([]); }}>
              <Text style={styles.actionBtnText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.actionHint}>Pick 2 to forge</Text>
            <TouchableOpacity
              style={[styles.forgeBtnPrimary, selectedTiles.length !== 2 && styles.actionBtnDisabled]}
              onPress={handleForge}
              disabled={selectedTiles.length !== 2}
            >
              <Text style={styles.actionBtnPrimaryText}>Forge</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity style={styles.actionBtn} onPress={handleRecall} disabled={placements.length === 0}>
              <Text style={[styles.actionBtnText, placements.length === 0 && { opacity: 0.4 }]}>Recall</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleSwap} disabled={!isMyTurn}>
              <Text style={[styles.actionBtnText, !isMyTurn && { opacity: 0.4 }]}>Swap</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.forgeBtn} onPress={handleForge} disabled={!isMyTurn}>
              <Text style={[styles.forgeBtnText, !isMyTurn && { opacity: 0.4 }]}>{'\u2692\uFE0F'} Forge</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleSkip} disabled={!isMyTurn}>
              <Text style={[styles.actionBtnText, !isMyTurn && { opacity: 0.4 }]}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitBtn, (!isMyTurn || placements.length === 0) && styles.actionBtnDisabled]}
              onPress={handleSubmitWord}
              disabled={!isMyTurn || placements.length === 0}
            >
              <Text style={styles.submitBtnText}>Submit</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Forfeit */}
      <TouchableOpacity style={styles.forfeitBtn} onPress={handleForfeit}>
        <Text style={styles.forfeitText}>Forfeit Game</Text>
      </TouchableOpacity>

      {/* Power Effects */}
      {powerEffects.length > 0 && <PowerEffectOverlay effects={powerEffects} />}

      {/* Chat Modal */}
      <Modal visible={showChat} transparent animationType="slide">
        <ChatPanel gameId={game.id} onClose={() => setShowChat(false)} />
      </Modal>

      {/* Game Over Modal */}
      <Modal visible={showGameOver} transparent animationType="fade">
        <View style={styles.gameOverOverlay}>
          <View style={styles.gameOverCard}>
            <Text style={styles.gameOverIcon}>{isWinner ? '\uD83C\uDFC6' : '\uD83D\uDCAA'}</Text>
            <Text style={styles.gameOverTitle}>{isWinner ? 'Victory!' : 'Defeat'}</Text>
            <Text style={styles.gameOverSubtitle}>
              {isWinner ? 'You dominated the word arena!' : `${winnerPlayer?.username || 'Opponent'} wins`}
            </Text>

            <View style={styles.finalScores}>
              {[...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0)).map((p, i) => (
                <View key={p.id} style={[styles.finalScoreRow, p.id === winner && styles.winnerRow]}>
                  <Text style={{ fontSize: 20 }}>{i === 0 ? '\uD83E\uDD47' : '\uD83E\uDD48'}</Text>
                  <Text style={styles.finalScoreName}>{p.username} {p.id === player?.id ? '(You)' : ''}</Text>
                  <Text style={styles.finalScoreValue}>{scores[p.id] || 0}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity style={styles.playAgainBtn} onPress={() => navigation.navigate('Home')}>
              <Text style={styles.playAgainText}>Play Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: COLORS.bgSecondary, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backBtn: { padding: 8, backgroundColor: COLORS.bgCard, borderRadius: 8 },
  backText: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700' },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tilesLeft: { fontSize: 12, color: COLORS.textSecondary, backgroundColor: COLORS.bgCard, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  turnBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 16, backgroundColor: COLORS.bgCard },
  turnBadgeActive: { backgroundColor: 'rgba(255,201,71,0.12)' },
  turnText: { fontWeight: '700', fontSize: 13, color: COLORS.textSecondary },
  turnTextActive: { color: COLORS.accentGold },
  chatBtn: { padding: 8, backgroundColor: COLORS.bgCard, borderRadius: 8 },

  errorBanner: {
    marginHorizontal: 12, marginTop: 4, padding: 8,
    backgroundColor: 'rgba(233,69,96,0.15)', borderRadius: 8,
  },
  errorText: { color: COLORS.accentPrimary, fontSize: 12, fontWeight: '600', textAlign: 'center' },

  boardScroll: { alignItems: 'center', paddingVertical: 8 },

  actionBar: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8,
    backgroundColor: COLORS.bgCard, marginHorizontal: 8,
    borderRadius: 12, marginBottom: 4,
  },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: COLORS.bgSecondary, borderRadius: 8 },
  actionBtnText: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 12 },
  actionBtnPrimary: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: COLORS.accentPrimary, borderRadius: 8 },
  actionBtnPrimaryText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  actionBtnDisabled: { opacity: 0.4 },
  actionHint: { flex: 1, textAlign: 'center', color: COLORS.textSecondary, fontSize: 11 },

  forgeBtn: { paddingHorizontal: 10, paddingVertical: 8, backgroundColor: 'rgba(155,89,182,0.15)', borderRadius: 8 },
  forgeBtnText: { color: COLORS.accentPurple, fontWeight: '700', fontSize: 12 },
  forgeBtnPrimary: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: COLORS.accentPurple, borderRadius: 8 },

  submitBtn: { flex: 1, paddingVertical: 10, backgroundColor: COLORS.accentPrimary, borderRadius: 8, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },

  forfeitBtn: { alignItems: 'center', paddingVertical: 6, marginBottom: 4 },
  forfeitText: { color: COLORS.accentPrimary, fontSize: 12, fontWeight: '600' },

  // Game Over
  gameOverOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  gameOverCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 20, padding: 28,
    width: '100%', maxWidth: 360, alignItems: 'center', ...SHADOWS.large,
  },
  gameOverIcon: { fontSize: 48, marginBottom: 8 },
  gameOverTitle: { fontSize: 32, fontWeight: '900', color: COLORS.textPrimary },
  gameOverSubtitle: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 20 },
  finalScores: { width: '100%', gap: 8, marginBottom: 20 },
  finalScoreRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, paddingHorizontal: 12, backgroundColor: COLORS.bgSecondary, borderRadius: 10,
  },
  winnerRow: { borderWidth: 1, borderColor: 'rgba(255,201,71,0.3)', backgroundColor: 'rgba(255,201,71,0.05)' },
  finalScoreName: { flex: 1, fontWeight: '700', color: COLORS.textPrimary },
  finalScoreValue: { fontSize: 22, fontWeight: '900', color: COLORS.accentGold },
  playAgainBtn: { backgroundColor: COLORS.accentPrimary, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 40 },
  playAgainText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
