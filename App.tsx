/**
 * @file App.tsx - Main application entry point
 * @description Root component for StudySnap educational camera app
 * @module StudySnap
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GluestackUIProvider } from '@gluestack-ui/themed';
import { config } from '@gluestack-ui/config';
import { LoginScreen } from './src/screens/auth/LoginScreen';
import { SignupScreen } from './src/screens/auth/SignupScreen';
import { RootStackParamList, AuthStackParamList, RootNavigationProp } from './src/types/navigation';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { AuthProvider } from './src/contexts/AuthContext';
import { useAuth } from './src/hooks/useAuth';
import { useTheme } from './src/hooks/useTheme';

// Create navigation stacks
const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();

/**
 * Placeholder for MainTabs
 * TODO: Implement main tab navigation
 */
const MainTabs = () => {
  const { theme, mode, toggleMode } = useTheme();
  const { signOut, user } = useAuth();
  
  const handleLogout = async () => {
    try {
      await signOut();
      // Navigation will be handled by auth state change
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <View style={[styles.placeholder, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.placeholderText, { color: theme.colors.primary }]}>
        StudySnap Main App
      </Text>
      <Text style={[styles.placeholderSubtext, { color: theme.colors.text }]}>
        Current Mode: {mode.charAt(0).toUpperCase() + mode.slice(1)}
      </Text>
      {user?.email && (
        <Text style={[styles.userText, { color: theme.colors.text }]}>
          Logged in as: {user.email}
        </Text>
      )}
      
      <TouchableOpacity 
        style={[styles.modeButton, { backgroundColor: theme.colors.primary }]} 
        onPress={toggleMode}
      >
        <Text style={styles.modeButtonText}>
          Switch to {mode === 'study' ? 'Social' : 'Study'} Mode
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

/**
 * Auth stack navigator
 * @returns {React.ReactElement} Auth navigation stack
 */
const AuthNavigator = () => (
  <AuthStack.Navigator
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: '#FFFFFF' },
    }}
  >
    <AuthStack.Screen name="LoginScreen" component={LoginScreen} />
    <AuthStack.Screen name="SignupScreen" component={SignupScreen} />
  </AuthStack.Navigator>
);

/**
 * App navigator with auth state handling
 * @returns {React.ReactElement} Navigation based on auth state
 */
const AppNavigator = () => {
  const { user, loading } = useAuth();
  
  // Show simple loading screen while checking auth state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007EA7" />
      </View>
    );
  }
  
  return (
    <NavigationContainer>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade', // Add smooth transition
          animationDuration: 200,
        }}
      >
        {user ? (
          // User is authenticated - show main app
          <RootStack.Screen 
            name="MainTabs" 
            component={MainTabs}
            options={{
              animation: 'slide_from_right',
            }}
          />
        ) : (
          // User is not authenticated - show auth screens
          <RootStack.Screen 
            name="Auth" 
            component={AuthNavigator}
            options={{
              animation: 'slide_from_left',
            }}
          />
        )}
      </RootStack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
};

/**
 * Main App component for StudySnap
 * @returns {React.ReactElement} The root application component
 */
export default function App(): React.ReactElement {
  // Log app initialization for debugging
  console.log('StudySnap App initialized - Expo SDK 53.0.12');
  console.log('React Native version: 0.79.4');
  console.log('TypeScript version: 5.8.3');
  console.log('Navigation structure loaded');
  
  return (
    <GluestackUIProvider config={config}>
      <AuthProvider>
        <ThemeProvider>
          <AppNavigator />
        </ThemeProvider>
      </AuthProvider>
    </GluestackUIProvider>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  placeholderText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#003459',
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 8,
  },
  userText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 20,
  },
  modeButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  modeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#EF4444',
    borderRadius: 8,
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});
