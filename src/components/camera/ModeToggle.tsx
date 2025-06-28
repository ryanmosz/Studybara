/**
 * @file ModeToggle.tsx - Mode switching component
 * @description Segmented control for toggling between Day and Night modes
 * @module components/camera
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';

/**
 * Props for ModeToggle component
 */
export interface ModeToggleProps {
  /** Optional style overrides for the container */
  style?: StyleProp<ViewStyle>;
  /** Whether the toggle is disabled */
  disabled?: boolean;
  /** Callback when mode changes */
  onModeChange?: (mode: 'day' | 'night') => void;
}

/**
 * Mode toggle component for switching between Day and Night modes
 * @param {ModeToggleProps} props - Component props
 * @returns {React.ReactElement} Segmented control toggle
 */
export const ModeToggle: React.FC<ModeToggleProps> = ({ 
  style, 
  disabled = false, 
  onModeChange 
}) => {
  const { theme, mode, toggleMode } = useTheme();
  const slideAnim = useRef(new Animated.Value(mode === 'day' ? 0 : 1)).current;
  const fadeAnimDay = useRef(new Animated.Value(mode === 'day' ? 1 : 0.6)).current;
  const fadeAnimNight = useRef(new Animated.Value(mode === 'night' ? 1 : 0.6)).current;

  /**
   * Animate slider position and text opacity when mode changes
   */
  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: mode === 'day' ? 0 : 1,
        duration: 250,
        useNativeDriver: false,
      }),
      Animated.timing(fadeAnimDay, {
        toValue: mode === 'day' ? 1 : 0.6,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnimNight, {
        toValue: mode === 'night' ? 1 : 0.6,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }, [mode, slideAnim, fadeAnimDay, fadeAnimNight]);

  /**
   * Handle mode toggle
   */
  const handleToggle = () => {
    if (disabled) return;

    const newMode = mode === 'day' ? 'night' : 'day';
    console.log(`[ModeToggle] Switching mode from ${mode} to ${newMode}`);
    console.log(`🔄 MODE TOGGLE: ${mode.toUpperCase()} → ${newMode.toUpperCase()}`);

    // Add haptic feedback on iOS
    if (Platform.OS === 'ios') {
      // React Native doesn't have built-in haptics, but we can add visual feedback
      // In production, you'd use expo-haptics
    }

    toggleMode();
    onModeChange?.(newMode);
  };

  /**
   * Handle direct mode selection
   */
  const handleModeSelect = (selectedMode: 'day' | 'night') => {
    if (disabled || mode === selectedMode) return;

    console.log(`[ModeToggle] Direct selection: ${selectedMode} (from ${mode})`);
    console.log(`🔄 MODE TOGGLE: ${mode.toUpperCase()} → ${selectedMode.toUpperCase()}`);
    toggleMode();
    onModeChange?.(selectedMode);
  };

  // Calculate slider position based on container width
  const containerWidth = (style && StyleSheet.flatten(style).width as number) || 200;
  const containerHeight = (style && StyleSheet.flatten(style).height as number) || 40;
  const sliderWidth = (containerWidth - 4) / 2 - 2; // Half width minus padding and gap
  const borderRadius = containerHeight / 2; // Dynamic border radius
  
  const sliderTranslateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, containerWidth / 2 + 2], // Half container width plus padding
  });

  // Dynamic styles based on theme
  const containerBg = mode === 'day' 
    ? theme.colors.inputBackground 
    : 'rgba(255, 255, 255, 0.1)';

  const sliderBg = mode === 'day'
    ? theme.modeToggle.active
    : theme.modeToggle.active;

  return (
    <View 
      style={[
        styles.container, 
        { 
          backgroundColor: containerBg,
          borderRadius: borderRadius,
        },
        disabled && styles.disabled,
        style
      ]}
    >
      {/* Animated slider background */}
      <Animated.View
        style={[
          styles.slider,
          {
            backgroundColor: sliderBg,
            transform: [{ translateX: sliderTranslateX }],
            width: sliderWidth,
            borderRadius: borderRadius - 2, // Slightly smaller radius for inner element
          },
        ]}
      />

      {/* Day button */}
      <TouchableOpacity
        style={styles.modeButton}
        onPress={() => handleModeSelect('day')}
        activeOpacity={0.8}
        disabled={disabled}
      >
        <Animated.Text
          style={[
            styles.modeText,
            {
              color: mode === 'day' ? '#FFFFFF' : theme.colors.text,
              opacity: fadeAnimDay,
            },
          ]}
        >
          Day
        </Animated.Text>
      </TouchableOpacity>

      {/* Night button */}
      <TouchableOpacity
        style={styles.modeButton}
        onPress={() => handleModeSelect('night')}
        activeOpacity={0.8}
        disabled={disabled}
      >
        <Animated.Text
          style={[
            styles.modeText,
            {
              color: mode === 'night' ? '#FFFFFF' : theme.colors.text,
              opacity: fadeAnimNight,
            },
          ]}
        >
          Night
        </Animated.Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 200,
    height: 40,
    borderRadius: 20,
    flexDirection: 'row',
    padding: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  slider: {
    position: 'absolute',
    height: '100%',
    borderRadius: 18,
    top: 0,
  },
  modeButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  modeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
}); 