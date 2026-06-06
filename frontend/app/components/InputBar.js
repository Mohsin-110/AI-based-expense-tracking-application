// app/components/InputBar.js
import React, { useState } from 'react';
import {
  View, TextInput, TouchableOpacity,
  StyleSheet, Text, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg:      '#FFFFFF',
  border:  '#E8EAFF',
  input:   '#F4F6FF',
  purple:  '#5B5BD6',
  muted:   '#AAAACC',
  red:     '#EF4444',
  text:    '#1A1A2E',
};

export default function InputBar({
  onSend, onMicPress, onAttachPress,
  isRecording = false, disabled = false,
}) {
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0 && !disabled;

  function handleSend() {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  }

  return (
    <View style={styles.container}>
      {isRecording && (
        <View style={styles.recordingBanner}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingText}>Recording… tap mic to stop</Text>
        </View>
      )}

      <View style={styles.row}>
        {/* Attach */}
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onAttachPress}
          disabled={disabled}
        >
          <Ionicons
            name="attach"
            size={22}
            color={disabled ? C.muted : C.purple}
          />
        </TouchableOpacity>

        {/* Input */}
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder={isRecording ? 'Listening…' : 'Type your expense…'}
          placeholderTextColor={C.muted}
          multiline
          maxLength={500}
          editable={!disabled && !isRecording}
          returnKeyType="send"
        />

        {/* Mic */}
        <TouchableOpacity
          style={[styles.iconBtn, isRecording && styles.micActive]}
          onPress={onMicPress}
          disabled={disabled}
        >
          <Ionicons
            name={isRecording ? 'stop' : 'mic'}
            size={21}
            color={isRecording ? C.red : disabled ? C.muted : C.purple}
          />
        </TouchableOpacity>

        {/* Send */}
        <TouchableOpacity
          style={[styles.sendBtn, canSend && styles.sendBtnActive]}
          onPress={handleSend}
          disabled={!canSend}
        >
          {disabled
            ? <ActivityIndicator size="small" color="#fff" />
            : <Ionicons name="arrow-up" size={18} color={canSend ? '#fff' : C.muted} />
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: C.bg,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingBottom: 8,
    paddingTop: 6,
  },
  recordingBanner: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 6, gap: 8,
  },
  recordingDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: C.red,
  },
  recordingText: { color: C.red, fontSize: 13, fontWeight: '500' },
  row: {
    flexDirection: 'row', alignItems: 'flex-end',
    paddingHorizontal: 12, gap: 4,
  },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center',
  },
  micActive: { backgroundColor: '#FEE2E2' },
  input: {
    flex: 1,
    backgroundColor: C.input,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: C.text,
    fontSize: 15,
    maxHeight: 120,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  sendBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: C.input,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: C.border,
  },
  sendBtnActive: {
    backgroundColor: C.purple,
    borderColor: C.purple,
    shadowColor: C.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
});
