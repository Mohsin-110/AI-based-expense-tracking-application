// app/screens/SignupScreen.js
import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  Animated, Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { signup } from '../services/apiService';

const C = {
  bg:      '#F4F6FF',
  white:   '#FFFFFF',
  purple:  '#5B5BD6',
  purpleLt:'#EEF0FF',
  teal:    '#00A896',
  tealLt:  '#E6F7F5',
  text:    '#1A1A2E',
  textSub: '#5A5A8A',
  muted:   '#AAAACC',
  border:  '#E8EAFF',
  input:   '#F4F6FF',
  red:     '#EF4444',
  redLt:   '#FEE2E2',
};

// ── Define OUTSIDE to prevent keyboard dismiss bug ──
function FieldInput({ label, value, onChangeText, placeholder, secure, showPw, togglePw, error, icon, keyboard }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, error && styles.inputError]}>
        <Ionicons name={icon} size={18} color={error ? C.red : C.muted} style={styles.inputIcon} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={C.muted}
          secureTextEntry={secure && !showPw}
          keyboardType={keyboard || 'default'}
          autoCapitalize={keyboard === 'email-address' ? 'none' : label === 'Full Name' ? 'words' : 'none'}
          autoCorrect={false}
          autoComplete="off"
          textContentType="none"
          importantForAutofill="no"
        />
        {secure && (
          <TouchableOpacity onPress={togglePw} style={styles.eyeBtn}>
            <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.muted} />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errText}>{error}</Text>}
    </View>
  );
}

export default function SignupScreen({ navigation }) {
  const [name, setName]                 = useState('');
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [confirmPw, setConfirmPw]       = useState('');
  const [showPw, setShowPw]             = useState(false);
  const [loading, setLoading]           = useState(false);
  const [errors, setErrors]             = useState({});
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
    if (!name.trim()) errs.name = 'Name is required';
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Invalid email format';
    if (!password) errs.password = 'Password is required';
    else if (password.length < 6) errs.password = 'At least 6 characters';
    else if (!/(?=.*[A-Z])/.test(password)) errs.password = 'Must contain uppercase letter';
    if (password !== confirmPw) errs.confirmPw = 'Passwords do not match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSignup() {
    if (!validate()) return;
    setLoading(true);
    try {
      const { token, user } = await signup({ name, email, password });
      await signIn(user, token);
    } catch (e) {
      Alert.alert('Signup Failed', e.message);
    } finally {
      setLoading(false);
    }
  }

  const rules = [
    { text: 'At least 6 characters',     met: password.length >= 6 },
    { text: 'Contains uppercase letter',  met: /[A-Z]/.test(password) },
    { text: 'Passwords match',            met: password === confirmPw && password.length > 0 },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* Back button */}
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={22} color={C.text} />
            </TouchableOpacity>

            {/* Top area */}
            <View style={styles.topArea}>
              <View style={styles.logoCircle}>
                <Ionicons name="person-add" size={32} color="#fff" />
              </View>
              <Text style={styles.appName}>Create Account</Text>
              <Text style={styles.tagline}>Start tracking smarter</Text>
            </View>

            {/* Card */}
            <View style={styles.card}>
              <FieldInput
                label="Full Name" value={name}
                onChangeText={(t) => { setName(t); setErrors(p => ({ ...p, name: null })); }}
                placeholder="John Doe" error={errors.name} icon="person-outline"
              />
              <FieldInput
                label="Email" value={email}
                onChangeText={(t) => { setEmail(t); setErrors(p => ({ ...p, email: null })); }}
                placeholder="you@example.com" error={errors.email}
                icon="mail-outline" keyboard="email-address"
              />
              <FieldInput
                label="Password" value={password}
                onChangeText={(t) => { setPassword(t); setErrors(p => ({ ...p, password: null })); }}
                placeholder="Min 6 chars + uppercase" error={errors.password}
                icon="lock-closed-outline" secure showPw={showPw} togglePw={() => setShowPw(!showPw)}
              />
              <FieldInput
                label="Confirm Password" value={confirmPw}
                onChangeText={(t) => { setConfirmPw(t); setErrors(p => ({ ...p, confirmPw: null })); }}
                placeholder="Repeat password" error={errors.confirmPw}
                icon="shield-checkmark-outline" secure showPw={showPw} togglePw={() => setShowPw(!showPw)}
              />

              {/* Password rules */}
              <View style={styles.rulesBox}>
                {rules.map((rule, i) => (
                  <View key={i} style={styles.ruleRow}>
                    <View style={[styles.ruleIcon, { backgroundColor: rule.met ? C.tealLt : '#F4F6FF' }]}>
                      <Ionicons
                        name={rule.met ? 'checkmark' : 'ellipse-outline'}
                        size={12}
                        color={rule.met ? C.teal : C.muted}
                      />
                    </View>
                    <Text style={[styles.ruleText, rule.met && styles.ruleTextMet]}>
                      {rule.text}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Signup button */}
              <TouchableOpacity
                style={styles.signupBtn}
                onPress={handleSignup}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.signupBtnText}>Create Account</Text>
                }
              </TouchableOpacity>

              {/* Login link */}
              <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginText}>Already have an account? </Text>
                <Text style={styles.loginAccent}>Sign in</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.bottomNote}>🔒 Your data is encrypted and private</Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: C.bg },
  flex:  { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },

  backBtn: { paddingTop: 16, paddingBottom: 8, width: 40 },

  topArea: { alignItems: 'center', paddingBottom: 28 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 22,
    backgroundColor: C.purple,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
    shadowColor: C.purple,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  appName: { fontSize: 26, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  tagline: { color: C.textSub, fontSize: 14, marginTop: 4 },

  card: {
    backgroundColor: C.white, borderRadius: 24, padding: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07, shadowRadius: 16, elevation: 4,
    borderWidth: 1, borderColor: C.border,
  },

  fieldGroup: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: C.textSub, marginBottom: 7 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.input, borderRadius: 14,
    borderWidth: 1.5, borderColor: C.border,
    paddingHorizontal: 14,
  },
  inputError: { borderColor: C.red, backgroundColor: C.redLt },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: C.text, fontSize: 15, paddingVertical: 13 },
  eyeBtn: { padding: 4 },
  errText: { color: C.red, fontSize: 12, marginTop: 5 },

  rulesBox: {
    backgroundColor: C.bg, borderRadius: 12,
    padding: 12, marginBottom: 16, gap: 8,
  },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ruleIcon: {
    width: 20, height: 20, borderRadius: 6,
    alignItems: 'center', justifyContent: 'center',
  },
  ruleText:    { color: C.muted, fontSize: 12 },
  ruleTextMet: { color: C.teal, fontWeight: '600' },

  signupBtn: {
    backgroundColor: C.purple, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
    shadowColor: C.purple, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  signupBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  loginLink:   { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  loginText:   { color: C.textSub, fontSize: 14 },
  loginAccent: { color: C.purple, fontSize: 14, fontWeight: '700' },

  bottomNote: { textAlign: 'center', color: C.muted, fontSize: 12, marginTop: 20 },
});
