import React, { useState, useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import './ChatPanel.css';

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
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, wordReactions]);

  const handleSend = (e) => {
    e.preventDefault();
    if (message.trim()) {
      sendChat(gameId, message.trim());
      setMessage('');
    }
  };

  const handleReaction = (reactionId) => {
    sendReaction(gameId, reactionId);
    setShowReactions(false);
  };

  // Merge and sort messages and reactions by timestamp
  const allMessages = [
    ...chatMessages.map(m => ({ ...m, type: 'chat' })),
    ...wordReactions.map(r => ({ ...r, type: 'reaction' }))
  ].sort((a, b) => a.timestamp - b.timestamp);

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <h3>Chat</h3>
        <button className="chat-close" onClick={onClose}>\u2715</button>
      </div>

      <div className="chat-messages">
        {allMessages.length === 0 && (
          <div className="chat-empty">No messages yet. Say hello!</div>
        )}
        {allMessages.map((msg, i) => {
          const isMe = msg.fromId === player?.id;
          if (msg.type === 'reaction') {
            const reaction = REACTIONS.find(r => r.id === msg.reaction);
            return (
              <div key={i} className={`chat-reaction ${isMe ? 'me' : ''}`}>
                <span className="reaction-emoji">{reaction?.emoji}</span>
                <span className="reaction-text">
                  <strong>{isMe ? 'You' : msg.from}</strong>: {reaction?.label}
                </span>
              </div>
            );
          }
          return (
            <div key={i} className={`chat-msg ${isMe ? 'me' : 'them'}`}>
              <span className="chat-msg-author">{isMe ? 'You' : msg.from}</span>
              <span className="chat-msg-text">{msg.message}</span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-reactions-bar">
        <button className="reaction-toggle" onClick={() => setShowReactions(!showReactions)}>
          {showReactions ? '\u2715' : '\uD83D\uDE00'}
        </button>
        {showReactions && (
          <div className="reactions-popup animate-fadeIn">
            {REACTIONS.map(r => (
              <button key={r.id} className="reaction-btn" onClick={() => handleReaction(r.id)} title={r.label}>
                {r.emoji}
              </button>
            ))}
          </div>
        )}
      </div>

      <form className="chat-input-form" onSubmit={handleSend}>
        <input
          className="input chat-input"
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={e => setMessage(e.target.value)}
          maxLength={200}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={!message.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

export default ChatPanel;
