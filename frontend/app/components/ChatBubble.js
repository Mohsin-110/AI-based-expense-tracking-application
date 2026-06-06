// app/components/ChatBubble.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatTime } from '../utils/helpers';

const C = {
  userBubble:  '#5B5BD6',
  aiBubble:    '#F0F2FF',
  aiBorder:    '#E0E4FF',
  userText:    '#FFFFFF',
  aiText:      '#1A1A2E',
  muted:       '#AAAACC',
  avatar:      '#5B5BD6',
};

export default function ChatBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.row, isUser ? styles.rowRight : styles.rowLeft]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>AI</Text>
        </View>
      )}
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
        <Text style={[styles.content, isUser ? styles.userText : styles.aiText]}>
          {message.content}
        </Text>
        <Text style={[styles.timestamp, isUser ? styles.timestampUser : styles.timestampAi]}>
          {formatTime(message.timestamp || new Date())}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginVertical: 4,
    paddingHorizontal: 16,
    alignItems: 'flex-end',
  },
  rowLeft:  { justifyContent: 'flex-start' },
  rowRight: { justifyContent: 'flex-end' },

  avatar: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: C.avatar,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 8, flexShrink: 0,
    shadowColor: C.avatar,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 3,
  },
  avatarText: { color: '#fff', fontSize: 9, fontWeight: '800' },

  bubble: {
    maxWidth: '78%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubble: {
    backgroundColor: C.userBubble,
    borderBottomRightRadius: 4,
    shadowColor: C.userBubble,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 6, elevation: 3,
  },
  aiBubble: {
    backgroundColor: C.aiBubble,
    borderBottomLeftRadius: 4,
    borderWidth: 1.5,
    borderColor: C.aiBorder,
  },

  content: { fontSize: 15, lineHeight: 22 },
  userText: { color: C.userText },
  aiText:   { color: C.aiText },

  timestamp: { fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
  timestampUser: { color: 'rgba(255,255,255,0.6)' },
  timestampAi:   { color: C.muted },
});