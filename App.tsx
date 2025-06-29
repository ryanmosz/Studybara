/**
 * @file App.tsx - Main application entry point
 * @description Root component for Studybara educational camera app
 * @module Studybara
 */

import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GluestackUIProvider } from '@gluestack-ui/themed';
import { config } from '@gluestack-ui/config';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { LoginScreen } from './src/screens/auth/LoginScreen';
import { SignupScreen } from './src/screens/auth/SignupScreen';
import { RootStackParamList, AuthStackParamList, RootNavigationProp } from './src/types/navigation';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Platform, SafeAreaView, Alert, Image, Animated, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { AuthProvider } from './src/contexts/AuthContext';
import { useAuth } from './src/hooks/useAuth';
import { useTheme } from './src/hooks/useTheme';
import { CameraView } from './src/components/camera/CameraView';
import { PhotoPreview } from './src/components/camera/PhotoPreview';
import { ModeToggle } from './src/components/camera/ModeToggle';
import * as MediaLibrary from 'expo-media-library';
import UIMockupScreen from './src/screens/test/UIMockupScreen';
import { CameraScreen } from './src/screens/main/CameraScreen';
import { SwipeableScreens, SwipeableScreensWithRef, SwipeableScreensRef } from './src/components/ui/layout/SwipeableScreens';
import { GroupListScreen } from './src/screens/main/GroupListScreen';
import { PageIndicator } from './src/components/ui/layout/PageIndicator';

// Create navigation stacks
const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();

/**
 * Placeholder for MainTabs
 * TODO: Implement main tab navigation
 */
// Original main screen content (preserved for test mode)
const OriginalMainScreen = () => {
  const { theme, mode, toggleMode } = useTheme();
  const { signOut, user } = useAuth();
  
  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };
  
  return (
    <SafeAreaView style={[styles.mainContainer, { backgroundColor: theme.colors.background }]}>
      <View style={styles.mainContent}>
        {/* Transparent Logo */}
        <Image 
          source={require('./assets/studybara-transparent.png')}
          style={styles.transparentLogo}
          resizeMode="contain"
        />
        
        <Text style={[styles.appTitle, { color: theme.colors.text }]}>
          Studybara
        </Text>
        {user?.email && (
          <Text style={[styles.userInfo, { color: theme.colors.placeholder }]}>
            {user.email}
          </Text>
        )}
        
        {/* Mode Toggle */}
        <ModeToggle style={{ marginTop: 20, marginBottom: 20 }} />
        
        {/* Main interface will be built here later */}
        <View style={styles.mainInterfacePlaceholder}>
          <Text style={[styles.placeholderText, { color: theme.colors.placeholder }]}>
            Main interface coming soon...
          </Text>
        </View>
      </View>
      
      {/* Logout button */}
      <TouchableOpacity 
        style={[styles.logoutButton, styles.mainLogoutButton]} 
        onPress={handleLogout}
      >
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const MainTabs = () => {
  const { theme, mode, toggleMode } = useTheme();
  const { signOut, user } = useAuth();
  const [isTestMode, setIsTestMode] = React.useState(false);
  const [activeTest, setActiveTest] = React.useState<string | null>(null);
  const [showOriginalMain, setShowOriginalMain] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1); // Start on Camera
  const [showIndicators, setShowIndicators] = React.useState(true);
  const [preselectedGroup, setPreselectedGroup] = React.useState<{id: string, name: string} | null>(null);
  const fadeTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const indicatorOpacity = React.useRef(new Animated.Value(1)).current;
  const swipeableRef = React.useRef<ScrollView>(null);
  
  // Auto-hide indicators after 3 seconds
  const startFadeTimer = React.useCallback(() => {
    // Clear any existing timer
    if (fadeTimeoutRef.current) {
      clearTimeout(fadeTimeoutRef.current);
    }
    
    // Set new timer
    fadeTimeoutRef.current = setTimeout(() => {
      setShowIndicators(false);
    }, 500);
  }, []);
  
  // Show indicators and restart timer
  const handlePageChange = React.useCallback((index: number) => {
    setCurrentPage(index);
    setShowIndicators(true);
    startFadeTimer();
  }, [startFadeTimer]);
  
  // Initial fade timer
  React.useEffect(() => {
    startFadeTimer();
    
    // Cleanup on unmount
    return () => {
      if (fadeTimeoutRef.current) {
        clearTimeout(fadeTimeoutRef.current);
      }
    };
  }, [startFadeTimer]);
  
  // Animate indicator opacity
  React.useEffect(() => {
    Animated.timing(indicatorOpacity, {
      toValue: showIndicators ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [showIndicators, indicatorOpacity]);
  
  const handleLogout = async () => {
    try {
      await signOut();
      // Navigation will be handled by auth state change
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Render test content based on active test
  const renderTestContent = () => {
    switch (activeTest) {
      case 'theme':
        return <ThemeTestScreen onBack={() => setActiveTest(null)} />;
      case 'uimockup':
        return <UIMockupScreen onExit={() => setActiveTest(null)} />;
      default:
        return (
          <View style={styles.testButtonsContainer}>
            <Text style={[styles.testModeTitle, { color: theme.colors.text }]}>
              Test Mode
            </Text>
            
            <TouchableOpacity 
              style={[styles.testButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => setActiveTest('theme')}
            >
              <Text style={styles.testButtonText}>Theme Colors Test</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.testButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => setActiveTest('camera')}
            >
              <Text style={styles.testButtonText}>Camera Test</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.testButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => setActiveTest('uimockup')}
            >
              <Text style={styles.testButtonText}>UI Mockup Preview</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.testButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => setActiveTest('originalMain')}
            >
              <Text style={styles.testButtonText}>View Original Main Screen</Text>
            </TouchableOpacity>
            
            {/* Add more test buttons here as features are developed */}
          </View>
        );
    }
  };

  // Handle fullscreen cases first
  if (isTestMode && activeTest === 'camera') {
    // Let CameraTestScreen handle its own rendering
    return <CameraTestScreen onBack={() => {
      setActiveTest(null);
      setIsTestMode(false);
    }} />;
  }
  
  if (isTestMode && activeTest === 'uimockup') {
    // UI Mockup is fullscreen
    return <UIMockupScreen onExit={() => {
      setActiveTest(null);
      setIsTestMode(false);
    }} />;
  }
  
  if (isTestMode && activeTest === 'originalMain') {
    // Show original main screen with back button
    return (
      <View style={{ flex: 1 }}>
        <OriginalMainScreen />
        <TouchableOpacity 
          style={{
            position: 'absolute',
            top: 50,
            left: 20,
            padding: 10,
            backgroundColor: 'rgba(0,0,0,0.1)',
            borderRadius: 8,
          }}
          onPress={() => setActiveTest(null)}
        >
          <Text style={{ color: theme.colors.primary, fontSize: 16 }}>
            ← Back to Test Mode
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Test mode interface (non-camera tests)
  if (isTestMode) {
    return (
      <SafeAreaView style={[styles.mainContainer, { backgroundColor: theme.colors.background }]}>
        {/* Test mode header */}
        <View style={[styles.testModeHeader, { backgroundColor: theme.colors.card }]}>
          <TouchableOpacity 
            style={styles.exitTestMode}
            onPress={() => {
              setIsTestMode(false);
              setActiveTest(null);
            }}
          >
            <Text style={[styles.exitTestModeText, { color: theme.colors.primary }]}>
              ← Exit Test Mode
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Test content */}
        {renderTestContent()}
      </SafeAreaView>
    );
  }

  // Main interface - Swipeable screens (GroupList on left, Camera on right)
  // Start on Camera screen (index 1)
  return (
    <View style={{ flex: 1 }}>
      <SwipeableScreens 
        ref={swipeableRef}
        initialIndex={1}
        onPageChange={handlePageChange}
      >
        <GroupListScreen 
          onNavigateToCamera={(groupId, groupName) => {
            // Set preselected group if provided
            if (groupId && groupName) {
              setPreselectedGroup({ id: groupId, name: groupName });
            }
            // Navigate to camera screen (index 1)
            swipeableRef.current?.scrollTo({
              x: Dimensions.get('window').width,
              animated: true,
            });
            setCurrentPage(1);
          }}
        />
        <CameraScreen
          mode={mode}
          onModeToggle={toggleMode}
          preselectedGroupId={preselectedGroup?.id}
          preselectedGroupName={preselectedGroup?.name}
          onNavigateLeft={() => {
            // Clear preselected group when leaving camera
            setPreselectedGroup(null);
            // Navigate to groups screen (index 0)
            swipeableRef.current?.scrollTo({
              x: 0,
              animated: true,
            });
            setCurrentPage(0);
          }}
          onNavigateRight={() => console.log('Navigate right')}
          onExit={() => setIsTestMode(true)}
          onLogout={handleLogout}
          onPhotoSent={() => {
            // Clear preselected group after sending
            setPreselectedGroup(null);
          }}
        />
      </SwipeableScreens>
      
      {/* Page indicators like in the mockup */}
      <Animated.View
        style={{
          position: 'absolute',
          bottom: 20,
          left: 0,
          right: 0,
          alignItems: 'center',
          opacity: indicatorOpacity,
        }}
        pointerEvents={showIndicators ? 'auto' : 'none'}
      >
        <PageIndicator 
          currentIndex={currentPage} 
          total={2}
          activeColor={mode === 'day' ? theme.colors.accent : '#FFFC00'}
          inactiveColor={mode === 'day' ? theme.colors.accent : '#FFFC00'}
        />
      </Animated.View>
    </View>
  );
};

/**
 * Theme test screen component
 */
const ThemeTestScreen = ({ onBack }: { onBack: () => void }) => {
  const { theme, mode, toggleMode } = useTheme();
  
  return (
    <ScrollView style={styles.testScreenContainer}>
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={[styles.backButtonText, { color: theme.colors.primary }]}>
          ← Back to Tests
        </Text>
      </TouchableOpacity>
      
      <View style={styles.themeTestSection}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Theme Colors Test
        </Text>
        
        <Text style={[styles.placeholderSubtext, { color: theme.colors.text }]}>
          Current Mode: {mode.charAt(0).toUpperCase() + mode.slice(1)}
        </Text>
        
        {/* Mode Toggle Button */}
        <View style={[styles.mainModeToggle, { 
          backgroundColor: mode === 'day' ? '#E5E7EB' : 'rgba(255, 255, 255, 0.1)'
        }]}>
          <TouchableOpacity 
            style={[
              styles.mainToggleOption, 
              mode === 'day' && styles.mainToggleActive,
              { backgroundColor: mode === 'day' ? theme.colors.primary : 'transparent' }
            ]}
            onPress={() => mode !== 'day' && toggleMode()}
          >
            <Text style={[
              styles.mainToggleText,
              { color: mode === 'day' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.4)' }
            ]}>
              Day
            </Text>
          </TouchableOpacity>
                    <TouchableOpacity 
            style={[
              styles.mainToggleOption,
              mode === 'night' && styles.mainToggleActive,
              { backgroundColor: mode === 'night' ? theme.colors.primary : 'transparent' }
            ]}
            onPress={() => mode !== 'night' && toggleMode()}
          >
            <Text style={[
              styles.mainToggleText,
              { color: mode === 'night' ? '#0C0F0A' : 'rgba(0, 0, 0, 0.4)' }
            ]}>
              Night
            </Text>
          </TouchableOpacity>
        </View>
        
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
        
        <View style={styles.captureButtonRow}>
          <View style={[styles.captureButtonExample, { 
            backgroundColor: 'transparent',
                          borderColor: mode === 'day' ? theme.colors.accent : '#FFFC00',
            borderWidth: 6,
          }]}>
            <View style={[
              styles.captureButtonInner,
              { backgroundColor: mode === 'day' ? theme.colors.accent : '#FFFC00' }
            ]} />
          </View>
          <Text style={[styles.captureButtonLabel, { color: theme.colors.text }]}>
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
      </View>
    </ScrollView>
  );
};

/**
 * Camera test screen component
 */
const CameraTestScreen = ({ onBack }: { onBack: () => void }) => {
  const { theme, mode } = useTheme();
  const [capturedPhoto, setCapturedPhoto] = React.useState<string | null>(null);
  const [showCamera, setShowCamera] = React.useState(true);
  
  const handlePhotoCaptured = (photoUri: string) => {
    console.log('Photo captured:', photoUri);
    setCapturedPhoto(photoUri);
    setShowCamera(false);
  };
  
  const handleRetake = () => {
    setCapturedPhoto(null);
    setShowCamera(true);
  };
  
  const handleBackToTests = () => {
    // Reset camera state and go back to tests
    setCapturedPhoto(null);
    setShowCamera(true);
    onBack();
  };
  
  const handleConfirm = async (photoUri: string) => {
    console.log('Photo confirmed:', photoUri);
    
    try {
      // Save the photo to the device's media library
      const asset = await MediaLibrary.createAssetAsync(photoUri);
      console.log('Photo saved to gallery:', asset.uri);
      
      // Show success message
      Alert.alert(
        'Photo Saved',
        'Photo saved to your photo gallery!',
        [{ text: 'OK', onPress: handleRetake }]
      );
    } catch (error) {
      console.error('Failed to save photo:', error);
      Alert.alert(
        'Save Failed',
        'Failed to save photo to gallery. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };
  
  // If showing camera, render fullscreen camera view
  if (showCamera && !capturedPhoto) {
    return (
      <View style={{ flex: 1 }}>
        <CameraView 
          onPhotoCaptured={handlePhotoCaptured}
          style={{ flex: 1 }}
        />
        {/* Back button overlay */}
        <TouchableOpacity 
          style={{
            position: 'absolute',
            top: 50,
            left: 20,
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999,
          }}
          onPress={handleBackToTests}
        >
          <Text style={{ 
            fontSize: 40, 
            color: theme.colors.accent,
            fontWeight: '600',
          }}>‹</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  // Photo preview screen using PhotoPreview component
  if (capturedPhoto) {
    return (
      <PhotoPreview
        photoUri={capturedPhoto}
        onRetake={handleRetake}
        onConfirm={handleConfirm}
      />
    );
  }
  
  return null;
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
 * Main App component for Studybara
 * @returns {React.ReactElement} The root application component
 */
export default function App(): React.ReactElement {
  // Log app initialization for debugging
  console.log('Studybara App initialized - Expo SDK 53.0.13');
  console.log('React Native version: 0.79.4');
  console.log('TypeScript version: 5.8.3');
  console.log('Navigation structure loaded');
  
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
  
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GluestackUIProvider config={config}>
        <AuthProvider>
          <ThemeProvider>
            <AppNavigator />
          </ThemeProvider>
        </AuthProvider>
      </GluestackUIProvider>
    </GestureHandlerRootView>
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
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  transparentLogo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  userInfo: {
    fontSize: 14,
    marginBottom: 40,
  },
  mainInterfacePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainLogoutButton: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
  },
  testButton: {
    marginVertical: 8,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
    maxWidth: 300,
  },
  testHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    paddingTop: 50,
  },
  testTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  testContent: {
    flex: 1,
    padding: 20,
  },
  cameraBackButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBackChevron: {
    fontSize: 40,
    fontWeight: '600',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  modeDisplay: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  modeText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  button: {
    padding: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  resultsContainer: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  resultText: {
    fontSize: 16,
    marginBottom: 8,
  },
  checklistContainer: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  checklistItem: {
    fontSize: 16,
    marginBottom: 8,
    lineHeight: 24,
  },
  noteContainer: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  noteText: {
    fontSize: 14,
    fontWeight: '600',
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
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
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
  testModeToggle: {
    padding: 12,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 80, // Increased to avoid overlap with logout button
  },
  testModeToggleText: {
    fontSize: 16,
    fontWeight: '600',
  },
  testModeHeader: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  exitTestMode: {
    padding: 8,
    borderRadius: 8,
  },
  exitTestModeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  testScreenContainer: {
    flex: 1,
  },
  backButton: {
    padding: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginLeft: 16,
    marginTop: 16,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  testButtonsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  testModeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
  },
  testButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  captureButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    gap: 20,
  },
  captureButtonInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  captureButtonLabel: {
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
