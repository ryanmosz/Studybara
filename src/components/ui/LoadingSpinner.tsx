/**
 * @file LoadingSpinner.tsx - Simple loading spinner component
 * @description Provides a simple activity indicator for loading states
 * @module components/ui
 */

import React from 'react';
import { ActivityIndicator, ActivityIndicatorProps } from 'react-native';

interface LoadingSpinnerProps extends ActivityIndicatorProps {
  /** Custom color (defaults to white for buttons) */
  color?: string;
  /** Size of the spinner */
  size?: 'small' | 'large' | number;
}

/**
 * Simple loading spinner component
 * @param {LoadingSpinnerProps} props - Component props
 * @returns {React.ReactElement} Loading spinner
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  color = '#FFFFFF',
  size = 'small',
  ...props
}) => {
  return (
    <ActivityIndicator 
      size={size} 
      color={color}
      {...props}
    />
  );
};

export default LoadingSpinner; 