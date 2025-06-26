/**
 * @file App.tsx - Main application entry point
 * @description Root component for Studybara educational camera app
 * @module Studybara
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
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Platform } from 'react-native';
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

  // Log theme testing info
  console.log('Theme Test - Current mode:', mode);
  console.log('Theme Test - Primary color:', theme.colors.primary);
  console.log('Theme Test - Background color:', theme.colors.background);

  return (
    <ScrollView style={[styles.mainContainer, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.placeholder, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.placeholderText, { color: theme.colors.primary }]}>
          Studybara
        </Text>
        <Text style={[styles.placeholderSubtext, { color: theme.colors.text }]}>
          Current Mode: {mode.charAt(0).toUpperCase() + mode.slice(1)}
        </Text>
        {user?.email && (
          <Text style={[styles.userText, { color: theme.colors.text }]}>
            Logged in as: {user.email}
          </Text>
        )}
        
        {/* Improved Mode Toggle Button */}
        <View style={[styles.mainModeToggle, { 
          backgroundColor: mode === 'study' ? '#E5E7EB' : 'rgba(255, 255, 255, 0.1)'
        }]}>
          <TouchableOpacity 
            style={[
              styles.mainToggleOption, 
              mode === 'study' && styles.mainToggleActive,
              { backgroundColor: mode === 'study' ? theme.colors.primary : 'transparent' }
            ]}
            onPress={() => mode !== 'study' && toggleMode()}
          >
            <Text style={[
              styles.mainToggleText,
              { color: mode === 'study' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)' }
            ]}>
              Study
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.mainToggleOption, 
              mode === 'social' && styles.mainToggleActive,
              { backgroundColor: mode === 'social' ? theme.colors.primary : 'transparent' }
            ]}
            onPress={() => mode !== 'social' && toggleMode()}
          >
            <Text style={[
              styles.mainToggleText,
              { color: mode === 'social' ? '#0C0F0A' : 'rgba(0, 0, 0, 0.4)' }
            ]}>
              Social
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Theme Color Test Grid */}
        <View style={styles.themeTestSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Theme Colors Test
          </Text>
          
          {/* Primary Colors */}
          <View style={styles.colorRow}>
            <ColorSwatch label="Background" color={theme.colors.background} />
            <ColorSwatch label="Text" color={theme.colors.text} />
          </View>
          
          <View style={styles.colorRow}>
            <ColorSwatch label="Primary" color={theme.colors.primary} />
            <ColorSwatch label="Secondary" color={theme.colors.secondary} />
          </View>
          
          <View style={styles.colorRow}>
            <ColorSwatch label="Accent" color={theme.colors.accent} />
            <ColorSwatch label="Card" color={theme.colors.card} />
          </View>
          
          {/* UI Elements */}
          <Text style={[styles.subsectionTitle, { color: theme.colors.text }]}>
            UI Element Colors
          </Text>
          
          <View style={styles.colorRow}>
            <ColorSwatch label="Success" color={theme.colors.success} />
            <ColorSwatch label="Error" color={theme.colors.error} />
          </View>
          
          <View style={styles.colorRow}>
            <ColorSwatch label="Warning" color={theme.colors.warning} />
            <ColorSwatch label="Info" color={theme.colors.info} />
          </View>
          
          {/* Mode-Specific UI */}
          <Text style={[styles.subsectionTitle, { color: theme.colors.text }]}>
            Mode-Specific Elements
          </Text>
          
          <View style={[styles.captureButtonExample, { 
            backgroundColor: theme.captureButton.background,
            borderColor: theme.captureButton.border,
          }]}>
            <Text style={{ color: theme.captureButton.icon }}>
              Capture Button
            </Text>
          </View>
          
          {/* Theme Example Components */}
          <View style={[styles.exampleCard, { 
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.cardBorder,
          }]}>
            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
              Example Card Component
            </Text>
            <Text style={[styles.cardContent, { color: theme.colors.placeholder }]}>
              This card demonstrates theme colors
            </Text>
          </View>
          
          <View style={[styles.inputExample, { 
            backgroundColor: theme.colors.inputBackground,
            borderColor: theme.colors.cardBorder,
          }]}>
            <Text style={{ color: theme.colors.placeholder }}>
              Example Input Field
            </Text>
          </View>
          
          {/* Mode Toggle Example */}
          <View style={[styles.modeToggleContainer, { 
            backgroundColor: mode === 'study' ? '#E5E7EB' : 'rgba(255, 255, 255, 0.1)'
          }]}>
            <View 
              style={[
                styles.modeToggleOption, 
                mode === 'study' && styles.modeToggleActive,
                { backgroundColor: mode === 'study' ? theme.colors.primary : 'transparent' }
              ]}
            >
              <Text style={[
                styles.modeToggleText,
                { color: mode === 'study' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)' }
              ]}>
                Study
              </Text>
            </View>
            <View 
              style={[
                styles.modeToggleOption, 
                mode === 'social' && styles.modeToggleActive,
                { backgroundColor: mode === 'social' ? theme.colors.primary : 'transparent' }
              ]}
            >
              <Text style={[
                styles.modeToggleText,
                { color: mode === 'social' ? '#0C0F0A' : 'rgba(0, 0, 0, 0.4)' }
              ]}>
                Social
              </Text>
            </View>
          </View>
        </View>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
 * Main App component for Studybara
 * @returns {React.ReactElement} The root application component
 */
export default function App(): React.ReactElement {
  // Log app initialization for debugging
  console.log('Studybara App initialized - Expo SDK 53.0.12');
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
  mainContainer: {
    flex: 1,
  },
  themeTestSection: {
    padding: 20,
    width: '100%',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 20,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  colorSwatch: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  colorBox: {
    width: '100%',
    height: 50,
    borderRadius: 8,
    marginBottom: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  colorLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  colorValue: {
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  captureButtonExample: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    alignSelf: 'center',
  },
  mainModeToggle: {
    flexDirection: 'row',
    marginBottom: 20,
    alignSelf: 'center',
    width: 200,
    borderRadius: 25,
    padding: 4,
    height: 48,
  },
  mainToggleOption: {
    flex: 1,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  mainToggleActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  mainToggleText: {
    fontSize: 16,
    fontWeight: '600',
  },
  exampleCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardContent: {
    fontSize: 14,
  },
  inputExample: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
  },
  modeToggleContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    alignSelf: 'center',
    width: '80%',
    borderRadius: 25,
    padding: 4,
    height: 48,
  },
  modeToggleOption: {
    flex: 1,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  modeToggleActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  modeToggleText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

/**
 * Color swatch component for theme testing
 */
const ColorSwatch = ({ label, color }: { label: string; color: string }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.colorSwatch}>
      <View style={[styles.colorBox, { backgroundColor: color }]} />
      <Text style={[styles.colorLabel, { color: theme.colors.text }]}>{label}</Text>
      <Text style={[styles.colorValue, { color: theme.colors.placeholder }]}>{color}</Text>
    </View>
  );
};
