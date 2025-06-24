/**
 * @file LoadingSpinner.tsx - Loading indicator component
 * @description Reusable loading spinner with theme-aware colors
 * @module components/ui
 */

import React from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

interface LoadingSpinnerProps {
  /** Size of the spinner */
  size?: 'small' | 'large';
  /** Color of the spinner (defaults to theme primary) */
  color?: string;
  /** Whether to show full screen overlay */
  fullScreen?: boolean;
}

/**
 * LoadingSpinner component for showing loading states
 * @param {LoadingSpinnerProps} props - Component props
 * @returns {React.ReactElement} Loading spinner component
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color = '#007EA7', // Study theme secondary color
  fullScreen = false,
}) => {
  if (fullScreen) {
    return (
      <View style={styles.fullScreenContainer}>
        <ActivityIndicator size={size} color={color} />
      </View>
    );
  }

  return <ActivityIndicator size={size} color={color} />;
};

const styles = StyleSheet.create({
  fullScreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    zIndex: 1000,
  },
}); 