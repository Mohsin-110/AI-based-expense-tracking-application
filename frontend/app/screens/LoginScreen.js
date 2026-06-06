// app/screens/LoginScreen.js
import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  Animated, Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { login } from '../services/apiService';

const C = {
  bg:      '#F4F6FF',
  white:   '#FFFFFF',
  purple:  '#5B5BD6',
  purpleLt:'#EEF0FF',
  text:    '#1A1A2E',
  textSub: '#5A5A8A',
  muted:   '#AAAACC',
  border:  '#E8EAFF',
  input:   '#F4F6FF',
  red:     '#EF4444',
  redLt:   '#FEE2E2',
};

export default function LoginScreen({ navigation }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});
  const { signIn } = useAuth();

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  function validate() {
    const errs = {};
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Invalid email format';
    if (!password) errs.password = 'Password is required';
    else if (password.length < 6) errs.password = 'At least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    try {
      const { token, user } = await login({ email, password });
      await signIn(user, token);
    } catch (e) {
      Alert.alert('Login Failed', e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* ── TOP ILLUSTRATION ── */}
            <View style={styles.topArea}>
              <View style={styles.logoCircle}>
                <Ionicons name="wallet" size={36} color="#fff" />
              </View>
              <Text style={styles.appName}>Expensy</Text>
              <Text style={styles.tagline}>Your smart money tracker</Text>
            </View>

            {/* ── CARD ── */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Welcome back 👋</Text>
              <Text style={styles.cardSub}>Sign in to continue</Text>

              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email</Text>
                <View style={[styles.inputRow, errors.email && styles.inputError]}>
                  <Ionicons name="mail-outline" size={18} color={errors.email ? C.red : C.muted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={(t) => { setEmail(t); setErrors(p => ({ ...p, email: null })); }}
                    placeholder="you@example.com"
                    placeholderTextColor={C.muted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                  />
                </View>
                {errors.email && <Text style={styles.errText}>{errors.email}</Text>}
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={[styles.inputRow, errors.password && styles.inputError]}>
                  <Ionicons name="lock-closed-outline" size={18} color={errors.password ? C.red : C.muted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={(t) => { setPassword(t); setErrors(p => ({ ...p, password: null })); }}
                    placeholder="••••••••"
                    placeholderTextColor={C.muted}
                    secureTextEntry={!showPw}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                    textContentType="none"
                    importantForAutofill="no"
                  />
                  <TouchableOpacity onPress={() => setShowPw(!showPw)} style={styles.eyeBtn}>
                    <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.muted} />
                  </TouchableOpacity>
                </View>
                {errors.password && <Text style={styles.errText}>{errors.password}</Text>}
              </View>

              {/* Login button */}
              <TouchableOpacity
                style={styles.loginBtn}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.loginBtnText}>Sign In</Text>
                }
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.divLine} />
                <Text style={styles.divText}>or</Text>
                <View style={styles.divLine} />
              </View>

              {/* Signup link */}
              <TouchableOpacity
                style={styles.signupLink}
                onPress={() => navigation.navigate('Signup')}
              >
                <Text style={styles.signupText}>Don't have an account? </Text>
                <Text style={styles.signupAccent}>Create one</Text>
              </TouchableOpacity>
            </View>

            {/* Bottom note */}
            <Text style={styles.bottomNote}>
              🔒 Your data is encrypted and private
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: C.bg },
  flex:  { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 32 },

  topArea: { alignItems: 'center', paddingTop: 40, paddingBottom: 32 },
  logoCircle: {
    width: 76, height: 76, borderRadius: 24,
    backgroundColor: C.purple,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
    shadowColor: C.purple,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  appName: { fontSize: 28, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  tagline: { color: C.textSub, fontSize: 14, marginTop: 4 },

  card: {
    backgroundColor: C.white,
    borderRadius: 24, padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07, shadowRadius: 16, elevation: 4,
    borderWidth: 1, borderColor: C.border,
  },
  cardTitle: { fontSize: 22, fontWeight: '800', color: C.text },
  cardSub:   { color: C.textSub, fontSize: 14, marginTop: 4, marginBottom: 24 },

  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: C.textSub, marginBottom: 8 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.input, borderRadius: 14,
    borderWidth: 1.5, borderColor: C.border,
    paddingHorizontal: 14,
  },
  inputError: { borderColor: C.red, backgroundColor: C.redLt },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: C.text, fontSize: 15, paddingVertical: 14 },
  eyeBtn: { padding: 4 },
  errText: { color: C.red, fontSize: 12, marginTop: 5 },

  loginBtn: {
    backgroundColor: C.purple, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
    marginTop: 8,
    shadowColor: C.purple,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  divLine: { flex: 1, height: 1, backgroundColor: C.border },
  divText: { color: C.muted, marginHorizontal: 12, fontSize: 13 },

  signupLink: { flexDirection: 'row', justifyContent: 'center' },
  signupText:   { color: C.textSub, fontSize: 14 },
  signupAccent: { color: C.purple, fontSize: 14, fontWeight: '700' },

  bottomNote: { textAlign: 'center', color: C.muted, fontSize: 12, marginTop: 20 },
});
