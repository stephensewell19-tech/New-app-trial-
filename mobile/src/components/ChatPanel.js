import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame } from '../context/GameContext';
import { COLORS } from '../utils/theme';

const REACTIONS = [
  { id: 'impressive', emoji: '\uD83E\uDD29', label: 'Impressive!' },
  { id: 'nice', emoji: '\uD83D\uDC4D', label: 'Nice!' },
  { id: 'wow', emoji: '\uD83D\uDE2E', label: 'Wow!' },
  { id: 'oof', emoji: '\uD83D\uDE2C', label: 'Oof...' },
  { id: 'genius', emoji: '\uD83E\uDDE0', label: 'Genius!' },
  { id: 'lucky', emoji: '\uD83C\uDF40', label: 'Lucky!' },
  { id: 'challenge', emoji: '\u2694\uFE0F', label: 'Challenge!' },
];

function ChatPanel({ gameId, onClose }) {
  const { chatMessages, wordReactions, player, sendChat, sendReaction } = useGame();
  const [message, setMessage] = useState('');
  const [showReactions, setShowReactions] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollToEnd?.({ animated: true });
  }, [chatMessages, wordReactions]);

  const handleSend = () => {
    if (message.trim()) {
      sendChat(gameId, message.trim());
      setMessage('');
    }
  };

  const handleReaction = (id) => {
    sendReaction(gameId, id);
    setShowReactions(false);
  };

  const allMessages = [
    ...chatMessages.map((m) => ({ ...m, type: 'chat' })),
    ...wordReactions.map((r) => ({ ...r, type: 'reaction' })),
  ].sort((a, b) => a.timestamp - b.timestamp);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Chat</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>{'\u2715'}</Text>
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <ScrollView ref={scrollRef} style={styles.messages} contentContainerStyle={styles.messagesContent}>
          {allMessages.length === 0 && (
            <Text style={styles.emptyText}>No messages yet. Say hello!</Text>
          )}
          {allMessages.map((msg, i) => {
            const isMe = msg.fromId === player?.id;
            if (msg.type === 'reaction') {
              const r = REACTIONS.find((rx) => rx.id === msg.reaction);
              return (
                <View key={i} style={styles.reactionBubble}>
                  <Text style={{ fontSize: 18 }}>{r?.emoji}</Text>
                  <Text style={styles.reactionText}>
                    <Text style={{ fontWeight: '800' }}>{isMe ? 'You' : msg.from}</Text>: {r?.label}
                  </Text>
                </View>
              );
            }
            return (
              <View key={i} style={[styles.msgBubble, isMe ? styles.msgMe : styles.msgThem]}>
                <Text style={styles.msgAuthor}>{isMe ? 'You' : msg.from}</Text>
                <Text style={styles.msgText}>{msg.message}</Text>
              </View>
            );
          })}
        </ScrollView>

        {/* Reactions bar */}
        {showReactions && (
          <View style={styles.reactionsBar}>
            {REACTIONS.map((r) => (
              <TouchableOpacity key={r.id} style={styles.reactionBtn} onPress={() => handleReaction(r.id)}>
                <Text style={{ fontSize: 22 }}>{r.emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Input */}
        <View style={styles.inputRow}>
          <TouchableOpacity onPress={() => setShowReactions(!showReactions)} style={styles.emojiBtn}>
            <Text style={{ fontSize: 20 }}>{showReactions ? '\u2715' : '\uD83D\uDE00'}</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={COLORS.textMuted}
            value={message}
            onChangeText={setMessage}
            maxLength={200}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            style={[styles.sendBtn, !message.trim() && { opacity: 0.4 }]}
            onPress={handleSend}
            disabled={!message.trim()}
          >
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgCard },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  headerTitle: { fontSize: 18, fontWeight: '900', color: COLORS.textPrimary },
  closeBtn: { padding: 6 },
  closeText: { color: COLORS.textSecondary, fontSize: 18 },

  messages: { flex: 1 },
  messagesContent: { padding: 12, gap: 8 },
  emptyText: { textAlign: 'center', color: COLORS.textMuted, marginTop: 40 },

  msgBubble: { maxWidth: '80%', padding: 10, borderRadius: 12, gap: 2 },
  msgMe: { alignSelf: 'flex-end', backgroundColor: 'rgba(233,69,96,0.12)', borderWidth: 1, borderColor: 'rgba(233,69,96,0.2)' },
  msgThem: { alignSelf: 'flex-start', backgroundColor: COLORS.bgSecondary, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  msgAuthor: { fontSize: 10, fontWeight: '800', color: COLORS.textSecondary },
  msgText: { fontSize: 14, color: COLORS.textPrimary },

  reactionBubble: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    alignSelf: 'center', backgroundColor: 'rgba(255,201,71,0.06)',
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16,
  },
  reactionText: { fontSize: 13, color: COLORS.textSecondary },

  reactionsBar: {
    flexDirection: 'row', justifyContent: 'center', gap: 6,
    paddingVertical: 8, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)',
  },
  reactionBtn: { padding: 6, backgroundColor: COLORS.bgSecondary, borderRadius: 8 },

  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingVertical: 8,
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)',
  },
  emojiBtn: { padding: 6, backgroundColor: COLORS.bgSecondary, borderRadius: 16 },
  input: {
    flex: 1, backgroundColor: COLORS.bgSecondary, borderWidth: 1, borderColor: COLORS.boardBorder,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
    color: COLORS.textPrimary, fontSize: 14,
  },
  sendBtn: { backgroundColor: COLORS.accentPrimary, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  sendText: { color: '#fff', fontWeight: '800', fontSize: 13 },
});

export default ChatPanel;
