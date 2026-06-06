// app/components/TypingIndicator.js
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';

const C = {
  avatar:  '#5B5BD6',
  bubble:  '#F0F2FF',
  border:  '#E0E4FF',
  dot:     '#AAAACC',
};

export default function TypingIndicator() {
  const dots = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  useEffect(() => {
    const anims = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(dot, { toValue: -6, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0,  duration: 300, useNativeDriver: true }),
          Animated.delay(600),
        ])
      )
    );
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, []);

  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <View style={styles.avatarInner} />
      </View>
      <View style={styles.bubble}>
        {dots.map((dot, i) => (
          <Animated.View key={i} style={[styles.dot, { transform: [{ translateY: dot }] }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'flex-end',
    marginVertical: 4, paddingHorizontal: 16,
  },
  avatar: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: C.avatar,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 8,
    shadowColor: C.avatar,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 3,
  },
  avatarInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff' },
  bubble: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.bubble,
    borderRadius: 18, borderBottomLeftRadius: 4,
    borderWidth: 1.5, borderColor: C.border,
    paddingHorizontal: 16, paddingVertical: 14, gap: 5,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.dot },
});