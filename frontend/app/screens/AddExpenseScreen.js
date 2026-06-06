// app/screens/AddExpenseScreen.js
import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, FlatList, StyleSheet, Alert,
  KeyboardAvoidingView, Platform, Text, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import * as ImageManipulator from 'expo-image-manipulator';
import ChatBubble from '../components/ChatBubble';
import TypingIndicator from '../components/TypingIndicator';
import InputBar from '../components/InputBar';
import ExpenseBadge from '../components/ExpenseBadge';

import { processMessage, transcribeAudio, scanReceiptWithClaude } from '../services/aiService';
import { exportAsCSV, exportAsText } from '../services/exportService';
import { useExpenses } from '../context/ExpenseContext';

const C = {
  bg:      '#F4F6FF',
  white:   '#FFFFFF',
  purple:  '#5B5BD6',
  purpleLt:'#EEF0FF',
  text:    '#1A1A2E',
  textSub: '#5A5A8A',
  muted:   '#AAAACC',
  border:  '#E8EAFF',
  teal:    '#00A896',
  red:     '#EF4444',
};

const WELCOME = {
  id: 'welcome',
  role: 'assistant',
  content: '👋 Hi! I\'m your AI expense assistant.\n\nTry saying:\n• "Paid 500 for groceries today"\n• "Spent 2000 on rent"\n• "Show monthly summary"\n• "Export today\'s expenses as CSV"\n\nOr use 🎤 voice / 📎 receipt!',
  timestamp: new Date(),
};

export default function AddExpenseScreen({ navigation }) {
  const [messages, setMessages]           = useState([WELCOME]);
  const [isTyping, setIsTyping]           = useState(false);
  const [isRecording, setIsRecording]     = useState(false);
  const [pendingExpenses, setPendingExpenses] = useState({});
  const recordingRef = useRef(null);
  const flatListRef  = useRef(null);
  const { expenses, addMultipleExpenses } = useExpenses();

  useEffect(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages, isTyping]);

  function appendMessage(msg) {
    setMessages(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, timestamp: new Date(), ...msg }]);
  }

  const handleSend = useCallback(async (text) => {
    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
  
    // Check if user wants to export
    const lower = text.toLowerCase();
    const isExport = lower.includes('export') || lower.includes('download') ||
      lower.includes('excel') || lower.includes('csv') ||
      lower.includes('word') || lower.includes('pdf') ||
      lower.includes('file') || lower.includes('report file') ||
      lower.includes('send me') || lower.includes('give me file');
  
    if (isExport) {
      setIsTyping(true);
      try {
        // Filter based on what user asked
        let expensesToExport = expenses;
        const today = new Date().toISOString().split('T')[0];
        const monthStr = today.substring(0, 7);
  
        if (lower.includes('today')) {
          expensesToExport = expenses.filter(e => e.date === today);
        } else if (lower.includes('month') || lower.includes('monthly')) {
          expensesToExport = expenses.filter(e => e.date?.startsWith(monthStr));
        }
  
        if (expensesToExport.length === 0) {
          appendMessage({ role: 'assistant', content: 'No expenses found for that period to export.' });
          setIsTyping(false);
          return;
        }
  
        // Determine export type
        const title = lower.includes('today') ? "Today's Expense Report" :
          lower.includes('month') ? "Monthly Expense Report" : "All Expenses Report";
  
        appendMessage({
          role: 'assistant',
          content: `Preparing your export with ${expensesToExport.length} entries... 📊`,
        });
  
        if (lower.includes('csv') || lower.includes('excel')) {
          await exportAsCSV(expensesToExport, title.replace(/\s/g, '_'));
          appendMessage({ role: 'assistant', content: '✅ CSV file ready! You can open it in Excel or Google Sheets.' });
        } else {
          await exportAsText(expensesToExport, title);
          appendMessage({ role: 'assistant', content: '✅ Report file ready! You can save or share it.' });
        }
  
      } catch (e) {
        appendMessage({ role: 'assistant', content: '⚠️ Export failed: ' + e.message });
      } finally {
        setIsTyping(false);
      }
      return;
    }
  
    // Normal AI processing
    setIsTyping(true);
    try {
      const result = await processMessage(text, expenses);
      let saved = [];
      if (result.expenses?.length > 0) {
        saved = await addMultipleExpenses(result.expenses);
      }
      const aiId = `a-${Date.now()}`;
      setMessages((prev) => [...prev, { id: aiId, role: 'assistant', content: result.reply, timestamp: new Date() }]);
      if (saved.length > 0) {
        setPendingExpenses((prev) => ({ ...prev, [aiId]: result.expenses }));
      }
    } catch (e) {
      appendMessage({ role: 'assistant', content: '⚠️ Error: ' + e.message });
    } finally {
      setIsTyping(false);
    }
  }, [expenses, addMultipleExpenses]);

  const handleMicPress = useCallback(async () => {
    if (isRecording) {
      try {
        await recordingRef.current?.stopAndUnloadAsync();
        const uri = recordingRef.current?.getURI();
        recordingRef.current = null;
        setIsRecording(false);
        if (uri) {
          appendMessage({ role: 'assistant', content: '🎤 Transcribing your voice...' });
          try {
            const transcript = await transcribeAudio(uri);
            if (transcript) await handleSend(transcript);
            else appendMessage({ role: 'assistant', content: '⚠️ Could not understand. Please type instead.' });
          } catch (e) {
            appendMessage({ role: 'assistant', content: '⚠️ Transcription error: ' + e.message });
          }
        }
      } catch (e) {
        recordingRef.current = null;
        setIsRecording(false);
        appendMessage({ role: 'assistant', content: '⚠️ Recording error: ' + e.message });
      }
    } else {
      try {
        const { status } = await Audio.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Enable microphone in Settings → Apps → Expo Go → Permissions');
          return;
        }
        await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
        const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
        recordingRef.current = recording;
        setIsRecording(true);
        appendMessage({ role: 'assistant', content: '🎤 Recording... tap mic again to stop.' });
      } catch (e) {
        appendMessage({ role: 'assistant', content: '⚠️ Mic error: ' + e.message });
      }
    }
  }, [isRecording, handleSend]);

  const handleAttach = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Photo access needed for receipts.');
        return;
      }
  
      const result = await ImagePicker.launchImageLibraryAsync({
        quality: 1,
        base64: false,
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
      });
  
      if (result.canceled || !result.assets?.length) return;
  
      const asset = result.assets[0];
  
      // Convert to JPEG (fixes iPhone HEIC photos)
      const converted = await ImageManipulator.manipulateAsync(
        asset.uri,
        [],
        {
          compress: 0.8,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        }
      );
  
      setMessages(prev => [...prev, {
        id: `u-${Date.now()}`,
        role: 'user',
        content: '📎 [Receipt uploaded — scanning...]',
        timestamp: new Date(),
      }]);
  
      setIsTyping(true);
  
      try {
        const ocrResult = await scanReceiptWithClaude(converted.base64, 'image/jpeg');
  
        if (ocrResult.success && ocrResult.expenses?.length > 0) {
          const saved = await addMultipleExpenses(ocrResult.expenses);
          const aiId = `a-${Date.now()}`;
          setMessages(prev => [...prev, {
            id: aiId,
            role: 'assistant',
            content: ocrResult.reply,
            timestamp: new Date(),
          }]);
          setPendingExpenses(prev => ({ ...prev, [aiId]: ocrResult.expenses }));
        } else {
          appendMessage({
            role: 'assistant',
            content: ocrResult.reply || '⚠️ Could not read the receipt. Please try a clearer photo.',
          });
        }
      } catch (e) {
        appendMessage({ role: 'assistant', content: '⚠️ Receipt scan failed: ' + e.message });
      } finally {
        setIsTyping(false);
      }
  
    } catch (e) {
      console.error('attach error:', e);
    }
  }, [addMultipleExpenses]);

  const renderItem = useCallback(({ item }) => {
    return (
      <View>
        <ChatBubble message={item} />
        {item.role === 'assistant' && pendingExpenses[item.id]?.length > 0 && (
          <ExpenseBadge expenses={pendingExpenses[item.id]} />
        )}
      </View>
    );
  }, [pendingExpenses]);
  
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.aiDot} />
          <Text style={styles.headerTitle}>Expensy</Text>
        </View>
        <TouchableOpacity
          style={styles.clearBtn}
          onPress={() => { setMessages([WELCOME]); setPendingExpenses({}); }}
        >
          <Ionicons name="create-outline" size={22} color={C.textSub} />
        </TouchableOpacity>
      </View>

      {/* Suggestion chips */}
      <View style={styles.chipsRow}>
        {['Spent 500 on food', 'Show today', 'Monthly total'].map((chip) => (
          <TouchableOpacity
            key={chip}
            style={styles.chip}
            onPress={() => handleSend(chip)}
            disabled={isTyping}
          >
            <Text style={styles.chipText}>{chip}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={isTyping ? <TypingIndicator /> : null}
        />
        <InputBar
          onSend={handleSend}
          onMicPress={handleMicPress}
          onAttachPress={handleAttach}
          isRecording={isRecording}
          disabled={isTyping}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: C.white,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  aiDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: C.teal,
  },
  headerTitle: { color: C.text, fontSize: 16, fontWeight: '700' },
  clearBtn: { width: 36, height: 36, alignItems: 'flex-end', justifyContent: 'center' },

  chipsRow: {
    flexDirection: 'row', paddingHorizontal: 16,
    paddingVertical: 10, gap: 8,
    backgroundColor: C.white,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  chip: {
    backgroundColor: C.purpleLt, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  chipText: { color: C.purple, fontSize: 12, fontWeight: '600' },

  listContent: { paddingTop: 12, paddingBottom: 12 },
});
