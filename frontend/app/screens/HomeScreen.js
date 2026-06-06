// app/screens/HomeScreen.js
import React, { useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, Animated, RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../context/ExpenseContext';
import {
  formatCurrency, formatDateShort, categoryEmoji,
  categoryColor, capitalize, groupByCategory,
} from '../utils/helpers';

// ─── COLORS ──────────────────────────────────────────────────────────────────
const C = {
  bg:         '#F4F6FF',
  white:      '#FFFFFF',
  purple:     '#5B5BD6',
  purpleLt:   '#EEF0FF',
  purpleDk:   '#4040B8',
  teal:       '#00A896',
  tealLt:     '#E6F7F5',
  amber:      '#F59E0B',
  amberLt:    '#FEF3C7',
  red:        '#EF4444',
  redLt:      '#FEE2E2',
  text:       '#1A1A2E',
  textSub:    '#5A5A8A',
  textMuted:  '#AAAACC',
  border:     '#E8EAFF',
  card:       '#FFFFFF',
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning,';
  if (h < 17) return 'Good afternoon,';
  return 'Good evening,';
}

export default function HomeScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const {
    expenses, loading, loadExpenses, removeExpense,
    todayExpenses, monthExpenses, todayTotal, monthTotal, grandTotal,
  } = useExpenses();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const categoryGroups = groupByCategory(expenses);

  function confirmDelete(id) {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this entry?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeExpense(id) },
    ]);
  }

  function confirmSignOut() {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadExpenses} tintColor={C.purple} />
        }
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* ── HEADER ── */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.userName}>{user?.name || 'User'} 👋</Text>
            </View>
            <TouchableOpacity style={styles.avatar} onPress={confirmSignOut}>
              <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() || 'U'}</Text>
            </TouchableOpacity>
          </View>

          {/* ── TOTAL CARD ── */}
          <View style={styles.totalCard}>
            {/* Background decoration */}
            <View style={styles.cardCircle1} />
            <View style={styles.cardCircle2} />

            <Text style={styles.totalLabel}>Total Spending</Text>
            <Text style={styles.totalAmount}>{formatCurrency(grandTotal)}</Text>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <View style={styles.statIconBox}>
                  <Ionicons name="today-outline" size={16} color={C.white} />
                </View>
                <Text style={styles.statLabel}>Today</Text>
                <Text style={styles.statValue}>{formatCurrency(todayTotal)}</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statBox}>
                <View style={[styles.statIconBox, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                  <Ionicons name="calendar-outline" size={16} color={C.white} />
                </View>
                <Text style={styles.statLabel}>This Month</Text>
                <Text style={styles.statValue}>{formatCurrency(monthTotal)}</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statBox}>
                <View style={[styles.statIconBox, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                  <Ionicons name="list-outline" size={16} color={C.white} />
                </View>
                <Text style={styles.statLabel}>Entries</Text>
                <Text style={styles.statValue}>{expenses.length}</Text>
              </View>
            </View>
          </View>

          {/* ── QUICK STATS PILLS ── */}
          <View style={styles.pillsRow}>
            <View style={[styles.pill, { backgroundColor: C.tealLt }]}>
              <Ionicons name="trending-up-outline" size={15} color={C.teal} />
              <Text style={[styles.pillText, { color: C.teal }]}>
                {todayExpenses.length} today
              </Text>
            </View>
            <View style={[styles.pill, { backgroundColor: C.purpleLt }]}>
              <Ionicons name="stats-chart-outline" size={15} color={C.purple} />
              <Text style={[styles.pillText, { color: C.purple }]}>
                {monthExpenses.length} this month
              </Text>
            </View>
            <View style={[styles.pill, { backgroundColor: C.amberLt }]}>
              <Ionicons name="layers-outline" size={15} color={C.amber} />
              <Text style={[styles.pillText, { color: C.amber }]}>
                {Object.keys(categoryGroups).length} categories
              </Text>
            </View>
          </View>

          {/* ── BY CATEGORY ── */}
          {Object.keys(categoryGroups).length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>By Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {Object.entries(categoryGroups).map(([cat, amount]) => {
                  const color = categoryColor(cat);
                  return (
                    <View key={cat} style={[styles.catCard, { borderColor: color + '30' }]}>
                      <View style={[styles.catIconBox, { backgroundColor: color + '18' }]}>
                        <Text style={styles.catEmoji}>{categoryEmoji(cat)}</Text>
                      </View>
                      <Text style={styles.catName}>{capitalize(cat)}</Text>
                      <Text style={[styles.catAmount, { color }]}>{formatCurrency(amount)}</Text>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* ── RECENT EXPENSES ── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Expenses</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{expenses.length}</Text>
              </View>
            </View>

            {expenses.length === 0 ? (
              <View style={styles.emptyBox}>
                <View style={styles.emptyIconBox}>
                  <Text style={{ fontSize: 36 }}>💸</Text>
                </View>
                <Text style={styles.emptyTitle}>No expenses yet</Text>
                <Text style={styles.emptySub}>Tap the + button to add your first expense</Text>
              </View>
            ) : (
              expenses.slice(0, 20).map((expense) => {
                const color = categoryColor(expense.category);
                return (
                  <View key={expense._id} style={styles.expenseCard}>
                    <View style={[styles.expIconBox, { backgroundColor: color + '15' }]}>
                      <Text style={{ fontSize: 22 }}>{categoryEmoji(expense.category)}</Text>
                    </View>
                    <View style={styles.expInfo}>
                      <Text style={styles.expCat}>{capitalize(expense.category || 'other')}</Text>
                      <Text style={styles.expNote} numberOfLines={1}>
                        {expense.note || formatDateShort(expense.date)}
                      </Text>
                    </View>
                    <View style={styles.expRight}>
                      <Text style={[styles.expAmount, { color: C.purple }]}>
                        {formatCurrency(expense.amount)}
                      </Text>
                      <Text style={styles.expDate}>{formatDateShort(expense.date)}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.delBtn}
                      onPress={() => confirmDelete(expense._id)}
                    >
                      <Ionicons name="trash-outline" size={16} color={C.red} />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>

          <View style={{ height: 100 }} />
        </Animated.View>
      </ScrollView>

      {/* ── FAB ── */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddExpense')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },

  // ── Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: { fontSize: 14, color: C.textSub, fontWeight: '500' },
  userName: { fontSize: 24, fontWeight: '800', color: C.text, marginTop: 2 },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: C.purple,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: C.purple, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },

  // ── Total Card
  totalCard: {
    marginHorizontal: 20, marginTop: 16, marginBottom: 16,
    backgroundColor: C.purple,
    borderRadius: 24, padding: 24,
    overflow: 'hidden',
    shadowColor: C.purple,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35, shadowRadius: 20, elevation: 12,
  },
  cardCircle1: {
    position: 'absolute', width: 200, height: 200,
    borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.08)',
    top: -60, right: -40,
  },
  cardCircle2: {
    position: 'absolute', width: 140, height: 140,
    borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -40, left: -20,
  },
  totalLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '500' },
  totalAmount: { color: '#FFFFFF', fontSize: 40, fontWeight: '900', marginVertical: 8 },
  statsRow: {
    flexDirection: 'row', marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16, padding: 12, alignItems: 'center',
  },
  statBox: { flex: 1, alignItems: 'center' },
  statIconBox: {
    width: 30, height: 30, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  statLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: '600', textTransform: 'uppercase' },
  statValue: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', marginTop: 2 },
  statDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.2)' },

  // ── Pills
  pillsRow: {
    flexDirection: 'row', paddingHorizontal: 20,
    gap: 8, marginBottom: 4,
  },
  pill: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, gap: 4,
  },
  pillText: { fontSize: 12, fontWeight: '600' },

  // ── Section
  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: C.text },
  countBadge: {
    backgroundColor: C.purpleLt, borderRadius: 12,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  countText: { color: C.purple, fontSize: 12, fontWeight: '700' },

  // ── Category Cards
  catCard: {
    backgroundColor: C.white, borderRadius: 16,
    padding: 14, marginRight: 10, alignItems: 'center',
    minWidth: 90, borderWidth: 1.5,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  catIconBox: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  catEmoji: { fontSize: 24 },
  catName: { color: C.textSub, fontSize: 11, fontWeight: '600', marginBottom: 2 },
  catAmount: { fontSize: 13, fontWeight: '800' },

  // ── Expense Cards
  expenseCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.white, borderRadius: 16,
    padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
    borderWidth: 1, borderColor: C.border,
  },
  expIconBox: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  expInfo: { flex: 1 },
  expCat: { fontSize: 15, fontWeight: '700', color: C.text },
  expNote: { fontSize: 12, color: C.textSub, marginTop: 2 },
  expRight: { alignItems: 'flex-end', marginRight: 10 },
  expAmount: { fontSize: 15, fontWeight: '800' },
  expDate: { fontSize: 11, color: C.textMuted, marginTop: 2 },
  delBtn: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#FEE2E2',
    alignItems: 'center', justifyContent: 'center',
  },

  // ── Empty state
  emptyBox: {
    alignItems: 'center', paddingVertical: 40,
    backgroundColor: C.white, borderRadius: 20,
    borderWidth: 1, borderColor: C.border,
  },
  emptyIconBox: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: C.purpleLt,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 6 },
  emptySub: { fontSize: 13, color: C.textSub, textAlign: 'center', paddingHorizontal: 20 },

  // ── FAB
  fab: {
    position: 'absolute', bottom: 28, right: 24,
    width: 58, height: 58, borderRadius: 20,
    backgroundColor: C.purple,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: C.purple, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 16, elevation: 12,
  },
});
