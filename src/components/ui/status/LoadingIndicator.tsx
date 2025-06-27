/**
 * @file LoadingIndicator.tsx - Loading spinner component
 * @description Theme-aware loading indicator with various sizes
 */

import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface LoadingIndicatorProps {
  /** Size of the spinner */
  size?: 'small' | 'large';
  /** Loading message */
  message?: string;
  /** Full screen overlay */
  fullScreen?: boolean;
  /** Custom color */
  color?: string;
  /** Container style */
  style?: ViewStyle;
}

/**
 * Theme-aware loading indicator
 * @param {LoadingIndicatorProps} props - Component props
 * @returns {JSX.Element} Loading indicator
 */
export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  size = 'large',
  message,
  fullScreen = false,
  color,
  style,
}) => {
  const { theme } = useTheme();
  const indicatorColor = color || theme.colors.primary;

  const content = (
    <>
      <ActivityIndicator size={size} color={indicatorColor} />
      {message && (
        <Text style={[styles.message, { color: theme.colors.text }]}>
          {message}
        </Text>
      )}
    </>
  );

  if (fullScreen) {
    return (
      <View 
        style={[
          styles.fullScreenContainer, 
          { backgroundColor: theme.colors.background },
          style
        ]}
      >
        {content}
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  fullScreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  message: {
    marginTop: 12,
    fontSize: 16,
    textAlign: 'center',
  },
}); 