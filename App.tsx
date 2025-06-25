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
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { signOut } from './src/services/supabase';

// Create navigation stacks
const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();

/**
 * Placeholder for MainTabs
 * TODO: Implement main tab navigation
 */
const MainTabs = () => {
  const navigation = useNavigation<RootNavigationProp>();
  
  const handleLogout = async () => {
    try {
      await signOut();
      // Reset navigation to auth stack
      navigation.reset({
        index: 0,
        routes: [{ name: 'Auth' }],
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <View style={styles.placeholder}>
      <Text style={styles.placeholderText}>Main App - Camera, Groups, Profile</Text>
      <Text style={styles.placeholderSubtext}>To be implemented</Text>
      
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
      <NavigationContainer>
        <RootStack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          <RootStack.Screen name="Auth" component={AuthNavigator} />
          <RootStack.Screen name="MainTabs" component={MainTabs} />
        </RootStack.Navigator>
        <StatusBar style="auto" />
      </NavigationContainer>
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
  },
  logoutButton: {
    marginTop: 40,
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
});
