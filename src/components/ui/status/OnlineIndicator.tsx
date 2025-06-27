/**
 * @file OnlineIndicator.tsx - Online status indicator
 * @description Shows user online/offline status with dot
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface OnlineIndicatorProps {
  /** Online status */
  isOnline: boolean;
  /** Indicator size */
  size?: 'small' | 'medium' | 'large';
  /** Show offline state */
  showOffline?: boolean;
  /** Position relative to parent */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  /** Custom online color */
  onlineColor?: string;
  /** Custom offline color */
  offlineColor?: string;
  /** Container style */
  style?: ViewStyle;
}

/**
 * Online status indicator component
 * @param {OnlineIndicatorProps} props - Component props
 * @returns {JSX.Element} Online indicator
 */
export const OnlineIndicator: React.FC<OnlineIndicatorProps> = ({
  isOnline,
  size = 'medium',
  showOffline = false,
  position = 'bottom-right',
  onlineColor,
  offlineColor,
  style,
}) => {
  const { theme } = useTheme();

  // Don't show indicator if offline and showOffline is false
  if (!isOnline && !showOffline) return null;

  const getSizeStyles = (): ViewStyle => {
    switch (size) {
      case 'small':
        return { width: 8, height: 8, borderWidth: 1.5 };
      case 'large':
        return { width: 16, height: 16, borderWidth: 3 };
      default:
        return { width: 12, height: 12, borderWidth: 2 };
    }
  };

  const getPositionStyles = (): ViewStyle => {
    const offset = 0;
    switch (position) {
      case 'top-left':
        return { top: offset, left: offset };
      case 'bottom-left':
        return { bottom: offset, left: offset };
      case 'top-right':
        return { top: offset, right: offset };
      default:
        return { bottom: offset, right: offset };
    }
  };

  const defaultOnlineColor = '#10B981'; // Green
  const defaultOfflineColor = theme.colors.muted;
  
  const indicatorColor = isOnline 
    ? (onlineColor || defaultOnlineColor)
    : (offlineColor || defaultOfflineColor);

  return (
    <View
      style={[
        styles.indicator,
        getSizeStyles(),
        getPositionStyles(),
        {
          backgroundColor: indicatorColor,
          borderColor: theme.colors.background,
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  indicator: {
    position: 'absolute',
    borderRadius: 999,
    zIndex: 1,
  },
}); 