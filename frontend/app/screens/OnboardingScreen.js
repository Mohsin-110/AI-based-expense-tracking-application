// app/screens/OnboardingScreen.js
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, Animated,
  TouchableOpacity, Dimensions, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SPACING } from '../utils/theme';

const { width, height } = Dimensions.get('window');

// ─── SLIDE DATA ──────────────────────────────────────────────────────────────
const SLIDES = [
  {
    id: '1',
    icon: 'chatbubbles',
    iconBg: '#5B5BD6',
    title: 'Track Expenses\nBy Chatting',
    subtitle: 'Just type "Spent 500 on groceries" and our AI saves it instantly. No forms, no dropdowns.',
    bg: '#F5F7FF',
    accent: '#5B5BD6',
  },
  {
    id: '2',
    icon: 'mic',
    iconBg: '#00A896',
    title: 'Use Your\nVoice',
    subtitle: 'Tap the mic and speak your expense.',
    bg: '#F0FFFE',
    accent: '#00A896',
  },
  {
    id: '3',
    icon: 'scan',
    iconBg: '#F59E0B',
    title: 'Scan\nReceipts',
    subtitle: 'Upload a photo of your receipt. The app captures your expense without any manual typing.',
    bg: '#FFFDF0',
    accent: '#F59E0B',
  },
  {
    id: '4',
    icon: 'bar-chart',
    iconBg: '#FF5A5A',
    title: 'See Where\nMoney Goes',
    subtitle: 'Your dashboard shows today, monthly totals and spending by category in real time.',
    bg: '#FFF5F5',
    accent: '#FF5A5A',
  },
];

// ─── SINGLE SLIDE ─────────────────────────────────────────────────────────────
function Slide({ item }) {
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 50 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={[styles.slide, { backgroundColor: item.bg, width }]}>
      {/* Big icon circle */}
      <Animated.View style={[
        styles.iconCircle,
        { backgroundColor: item.iconBg + '20', transform: [{ scale: scaleAnim }] }
      ]}>
        <View style={[styles.iconInner, { backgroundColor: item.iconBg }]}>
          <Ionicons name={item.icon} size={52} color="#FFFFFF" />
        </View>
      </Animated.View>

      {/* Decorative circles */}
      <View style={[styles.decCircle1, { backgroundColor: item.accent + '10' }]} />
      <View style={[styles.decCircle2, { backgroundColor: item.accent + '08' }]} />

      {/* Text */}
      <Animated.View style={{ opacity: fadeAnim }}>
        <Text style={[styles.title, { color: item.accent }]}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </Animated.View>
    </View>
  );
}

// ─── MAIN ONBOARDING ─────────────────────────────────────────────────────────
export default function OnboardingScreen({ onDone }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  function handleNext() {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
      setCurrentIndex(currentIndex + 1);
    } else {
      onDone();
    }
  }

  function handleSkip() {
    onDone();
  }

  const currentSlide = SLIDES[currentIndex];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: currentSlide.bg }]} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={currentSlide.bg} />

      {/* Skip button */}
      {currentIndex < SLIDES.length - 1 && (
        <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
          <Text style={[styles.skipText, { color: currentSlide.accent }]}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Slides */}
      <Animated.FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Slide item={item} />}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
      />

      {/* Dots */}
      <View style={styles.dotsRow}>
        {SLIDES.map((_, i) => {
          const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
          const dotWidth = scrollX.interpolate({
            inputRange, outputRange: [8, 24, 8], extrapolate: 'clamp',
          });
          const opacity = scrollX.interpolate({
            inputRange, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp',
          });
          return (
            <Animated.View
              key={i}
              style={[styles.dot, {
                width: dotWidth,
                opacity,
                backgroundColor: currentSlide.accent,
              }]}
            />
          );
        })}
      </View>

      {/* Next / Get Started button */}
      <TouchableOpacity
        style={[styles.nextBtn, { backgroundColor: currentSlide.accent }]}
        onPress={handleNext}
        activeOpacity={0.85}
      >
        <Text style={styles.nextBtnText}>
          {currentIndex === SLIDES.length - 1 ? 'Get Started 🚀' : 'Next'}
        </Text>
        {currentIndex < SLIDES.length - 1 && (
          <Ionicons name="arrow-forward" size={20} color="#fff" style={{ marginLeft: 8 }} />
        )}
      </TouchableOpacity>

      {/* Bottom note on last slide */}
      {currentIndex === SLIDES.length - 1 && (
        <Text style={styles.bottomNote}>
          Free to use · AI-Powered · Your data stays private
        </Text>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },

  skipBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  skipText: { fontSize: 15, fontWeight: '600' },

  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    paddingBottom: 160,
  },

  iconCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xxl + 8,
  },
  iconInner: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },

  decCircle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    top: -50,
    right: -80,
  },
  decCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    bottom: 100,
    left: -60,
  },

  title: {
    fontSize: 36,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 44,
    marginBottom: SPACING.lg,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#5A5A8A',
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: SPACING.md,
  },

  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: SPACING.xl,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },

  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.xl,
    paddingVertical: 16,
    borderRadius: RADIUS.xl,
    shadowColor: '#5B5BD6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: SPACING.md,
  },
  nextBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  bottomNote: {
    textAlign: 'center',
    color: '#AAAACC',
    fontSize: 12,
    marginBottom: SPACING.lg,
  },
});