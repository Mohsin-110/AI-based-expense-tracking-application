import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider } from './app/context/AuthContext';
import { ExpenseProvider } from './app/context/ExpenseContext';
import AppNavigator from './app/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#0a0a0f" />
      <AuthProvider>
        <ExpenseProvider>
          <AppNavigator />
        </ExpenseProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}