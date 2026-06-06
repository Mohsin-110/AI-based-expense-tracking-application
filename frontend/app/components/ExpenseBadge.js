// app/components/ExpenseBadge.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency, formatDate, categoryEmoji, capitalize } from '../utils/helpers';

export default function ExpenseBadge({ expenses = [] }) {
  if (!expenses?.length) return null;

  return (
    <View style={styles.wrapper}>
      {expenses.map((e, i) => (
        <View key={i} style={styles.card}>
          <View style={styles.emojiBox}>
            <Text style={styles.emoji}>{categoryEmoji(e.category)}</Text>
          </View>
          <View style={styles.info}>
            <Text style={styles.amount}>{formatCurrency(e.amount)}</Text>
            <Text style={styles.meta}>
              {capitalize(e.category)} · {formatDate(e.date)}
            </Text>
            {e.note ? <Text style={styles.note}>{e.note}</Text> : null}
          </View>
          <View style={styles.savedBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#00A896" />
            <Text style={styles.savedText}>Saved</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
    gap: 6,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF9',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#BBEDE6',
    padding: 12,
    gap: 10,
  },
  emojiBox: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: '#E6F7F5',
    alignItems: 'center', justifyContent: 'center',
  },
  emoji: { fontSize: 20 },
  info: { flex: 1 },
  amount: { color: '#00A896', fontSize: 15, fontWeight: '800' },
  meta: { color: '#5A5A8A', fontSize: 12, marginTop: 1 },
  note: { color: '#AAAACC', fontSize: 11, marginTop: 2, fontStyle: 'italic' },
  savedBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#E6F7F5',
    borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4,
    gap: 3,
  },
  savedText: { color: '#00A896', fontSize: 11, fontWeight: '700' },
});