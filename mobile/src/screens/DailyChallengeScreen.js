import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../utils/theme';

const { width } = Dimensions.get('window');

export default function DailyChallengeScreen({ navigation }) {
  const [challenge, setChallenge] = useState(null);
  const [currentWord, setCurrentWord] = useState('');
  const [foundWords, setFoundWords] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedLetters, setSelectedLetters] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetch('/api/daily-challenge')
      .then((r) => r.json())
      .then((data) => { setChallenge(data); setTimeLeft(data.timeLimit || 180); })
      .catch(() => {
        const fallback = {
          type: 'word_cascade', name: 'Word Cascade',
          description: 'Form as many words as possible from the given letters!',
          letters: ['A', 'E', 'I', 'R', 'S', 'T', 'N', 'L', 'O', 'C'],
          timeLimit: 180, minWordLength: 3,
        };
        setChallenge(fallback);
        setTimeLeft(180);
      });
  }, []);

  useEffect(() => {
    let timer;
    if (isPlaying && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) { setIsPlaying(false); return 0; }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);

  const handleLetterPress = useCallback((letter, index) => {
    if (!isPlaying || selectedLetters.includes(index)) return;
    setSelectedLetters((prev) => [...prev, index]);
    setCurrentWord((prev) => prev + letter);
  }, [isPlaying, selectedLetters]);

  const submitWord = useCallback(() => {
    if (currentWord.length < (challenge?.minWordLength || 3)) {
      setErrorMsg('Too short!'); setTimeout(() => setErrorMsg(''), 1500); return;
    }
    if (foundWords.includes(currentWord.toUpperCase())) {
      setErrorMsg('Already found!'); setTimeout(() => setErrorMsg(''), 1500);
      setCurrentWord(''); setSelectedLetters([]); return;
    }
    const wordScore = currentWord.length * currentWord.length * 5;
    setScore((prev) => prev + wordScore);
    setFoundWords((prev) => [...prev, currentWord.toUpperCase()]);
    if (challenge?.bonusTimePerWord) setTimeLeft((prev) => prev + challenge.bonusTimePerWord);
    setCurrentWord(''); setSelectedLetters([]); setErrorMsg('');
  }, [currentWord, challenge, foundWords]);

  const clearWord = () => { setCurrentWord(''); setSelectedLetters([]); };

  const startChallenge = () => {
    setIsPlaying(true); setScore(0); setFoundWords([]);
    setTimeLeft(challenge?.timeLimit || 180); setResult(null);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  if (!challenge) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={COLORS.accentPrimary} size="large" style={{ marginTop: 100 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>{'\u2190'} Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daily Challenge</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Info */}
        <View style={styles.card}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{challenge.type?.replace('_', ' ').toUpperCase()}</Text>
          </View>
          <Text style={styles.challengeName}>{challenge.name}</Text>
          <Text style={styles.challengeDesc}>{challenge.description}</Text>
        </View>

        {!isPlaying && timeLeft > 0 && !result && (
          <TouchableOpacity style={styles.startBtn} onPress={startChallenge}>
            <Text style={styles.startBtnText}>Start Challenge</Text>
          </TouchableOpacity>
        )}

        {(isPlaying || timeLeft === 0) && (
          <>
            {/* Stats */}
            <View style={styles.statsRow}>
              <Text style={[styles.timer, timeLeft <= 10 && { color: COLORS.accentPrimary }]}>
                {formatTime(timeLeft)}
              </Text>
              <View style={styles.scoreStat}>
                <Text style={styles.scoreLabel}>SCORE</Text>
                <Text style={styles.scoreValue}>{score}</Text>
              </View>
              <Text style={styles.wordsCount}>{foundWords.length} words</Text>
            </View>

            {/* Current Word */}
            <View style={styles.currentWordContainer}>
              <Text style={styles.currentWord}>{currentWord || ' '}</Text>
              {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
            </View>

            {/* Letters */}
            <View style={styles.lettersGrid}>
              {challenge.letters?.map((letter, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.letterTile, selectedLetters.includes(i) && styles.letterSelected]}
                  onPress={() => handleLetterPress(letter, i)}
                  disabled={!isPlaying || selectedLetters.includes(i)}
                >
                  <Text style={styles.letterText}>{letter}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Actions */}
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.clearBtn} onPress={clearWord} disabled={!isPlaying}>
                <Text style={styles.clearBtnText}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitWordBtn, (currentWord.length < (challenge.minWordLength || 3)) && styles.btnDisabled]}
                onPress={submitWord}
                disabled={!isPlaying || currentWord.length < (challenge.minWordLength || 3)}
              >
                <Text style={styles.submitWordText}>Submit Word</Text>
              </TouchableOpacity>
            </View>

            {/* Found Words */}
            {foundWords.length > 0 && (
              <View style={styles.foundSection}>
                <Text style={styles.foundTitle}>FOUND WORDS</Text>
                <View style={styles.foundGrid}>
                  {foundWords.map((w, i) => (
                    <View key={i} style={styles.foundBadge}>
                      <Text style={styles.foundBadgeText}>{w}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Time's Up */}
            {timeLeft === 0 && !result && (
              <View style={styles.endSection}>
                <Text style={styles.endTitle}>Time's Up!</Text>
                <Text style={styles.endStats}>Score: {score} | Words: {foundWords.length}</Text>
                <TouchableOpacity style={styles.submitScoreBtn} onPress={() => setResult({ rank: 1, total: 1 })}>
                  <Text style={styles.submitScoreText}>Submit Score</Text>
                </TouchableOpacity>
              </View>
            )}

            {result && (
              <View style={styles.resultCard}>
                <Text style={styles.resultRank}>#{result.rank}</Text>
                <Text style={styles.resultTotal}>out of {result.total} players</Text>
                <TouchableOpacity style={styles.backHomeBtn} onPress={() => navigation.navigate('Home')}>
                  <Text style={styles.backHomeText}>Back to Menu</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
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

  scroll: { padding: 16, alignItems: 'center', paddingBottom: 40 },

  card: {
    backgroundColor: COLORS.bgCard, borderRadius: 16, padding: 20,
    alignItems: 'center', width: '100%', marginBottom: 16, ...SHADOWS.medium,
  },
  typeBadge: { backgroundColor: 'rgba(255,201,71,0.15)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 8 },
  typeBadgeText: { color: COLORS.accentGold, fontSize: 11, fontWeight: '800' },
  challengeName: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 4 },
  challengeDesc: { color: COLORS.textSecondary, textAlign: 'center', fontSize: 13 },

  startBtn: { backgroundColor: COLORS.accentPrimary, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 40 },
  startBtnText: { color: '#fff', fontWeight: '800', fontSize: 18 },

  statsRow: {
    flexDirection: 'row', alignItems: 'center', gap: 20,
    backgroundColor: COLORS.bgCard, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12,
    width: '100%', justifyContent: 'center', marginBottom: 16,
  },
  timer: { fontSize: 28, fontWeight: '900', color: COLORS.accentGold },
  scoreStat: { alignItems: 'center' },
  scoreLabel: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '700' },
  scoreValue: { fontSize: 22, fontWeight: '900', color: COLORS.accentEmerald },
  wordsCount: { fontWeight: '700', color: COLORS.textSecondary },

  currentWordContainer: { alignItems: 'center', marginBottom: 12 },
  currentWord: { fontSize: 36, fontWeight: '900', color: COLORS.textPrimary, letterSpacing: 4, minHeight: 44 },
  errorText: { color: COLORS.accentPrimary, fontWeight: '700', marginTop: 4 },

  lettersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 16, maxWidth: 320 },
  letterTile: {
    width: 52, height: 56, alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.tileBg, borderWidth: 2, borderColor: COLORS.tileBorder, borderRadius: 8,
  },
  letterSelected: { opacity: 0.25 },
  letterText: { fontSize: 20, fontWeight: '900', color: COLORS.tileText },

  actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  clearBtn: { backgroundColor: COLORS.bgCard, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 24 },
  clearBtnText: { color: COLORS.textPrimary, fontWeight: '700' },
  submitWordBtn: { backgroundColor: COLORS.accentPrimary, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 24 },
  submitWordText: { color: '#fff', fontWeight: '800' },
  btnDisabled: { opacity: 0.4 },

  foundSection: { width: '100%', alignItems: 'center' },
  foundTitle: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '700', marginBottom: 8, letterSpacing: 1 },
  foundGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  foundBadge: { backgroundColor: 'rgba(46,204,113,0.15)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  foundBadgeText: { color: COLORS.accentEmerald, fontWeight: '800', fontSize: 12 },

  endSection: { alignItems: 'center', marginTop: 20 },
  endTitle: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary, marginBottom: 4 },
  endStats: { color: COLORS.textSecondary, marginBottom: 16 },
  submitScoreBtn: { backgroundColor: COLORS.accentGold, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 30 },
  submitScoreText: { color: COLORS.bgPrimary, fontWeight: '800', fontSize: 16 },

  resultCard: { backgroundColor: COLORS.bgCard, borderRadius: 16, padding: 24, alignItems: 'center', marginTop: 16, ...SHADOWS.medium },
  resultRank: { fontSize: 48, fontWeight: '900', color: COLORS.accentGold },
  resultTotal: { color: COLORS.textSecondary, marginBottom: 16 },
  backHomeBtn: { backgroundColor: COLORS.accentPrimary, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 24 },
  backHomeText: { color: '#fff', fontWeight: '800' },
});
