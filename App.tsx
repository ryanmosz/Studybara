/**
 * @file App.tsx - Main application entry point
 * @description Root component for StudySnap educational camera app
 * @module StudySnap
 */

import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import React from 'react';

/**
 * Main App component for StudySnap
 * @returns {React.ReactElement} The root application component
 */
export default function App(): React.ReactElement {
  // Log app initialization for debugging
  console.log('StudySnap App initialized - Expo SDK 53.0.12');
  console.log('React Native version: 0.79.4');
  console.log('TypeScript version: 5.8.3');
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>StudySnap</Text>
      <Text style={styles.subtitle}>Educational Camera App</Text>
      <Text style={styles.info}>✅ Project setup complete! Hot reload is working!</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#011627', // Study mode blue theme color
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  info: {
    fontSize: 16,
    color: '#333',
  },
});
