/**
 * @file GroupListScreen.tsx - Main group list interface
 * @description Displays list of user's groups and group discovery. Basic version for navigation testing.
 * @module screens/main
 */

import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

/**
 * Main screen displaying user's groups and group discovery
 * @returns {JSX.Element} GroupListScreen component
 */
export const GroupListScreen: React.FC = () => {
  const { theme } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Groups
        </Text>
      </View>
      
      <View style={styles.content}>
        <Text style={[styles.placeholder, { color: theme.colors.placeholder }]}>
          Group list will appear here
        </Text>
        <Text style={[styles.subtext, { color: theme.colors.placeholder }]}>
          Full UI coming in T104
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  placeholder: {
    fontSize: 18,
    marginBottom: 8,
  },
  subtext: {
    fontSize: 14,
  },
}); 