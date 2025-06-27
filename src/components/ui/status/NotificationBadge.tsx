/**
 * @file NotificationBadge.tsx - Notification count badge
 * @description Red dot/count badge for notifications
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface NotificationBadgeProps {
  /** Notification count */
  count: number;
  /** Show dot only (no count) */
  dot?: boolean;
  /** Max count to display */
  maxCount?: number;
  /** Badge size */
  size?: 'small' | 'medium' | 'large';
  /** Position relative to parent */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  /** Custom badge color */
  color?: string;
  /** Container style */
  style?: ViewStyle;
}

/**
 * Notification count badge component
 * @param {NotificationBadgeProps} props - Component props
 * @returns {JSX.Element} Notification badge
 */
export const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count,
  dot = false,
  maxCount = 99,
  size = 'medium',
  position = 'top-right',
  color,
  style,
}) => {
  const { theme } = useTheme();
  
  // Don't show badge if count is 0
  if (count === 0 && !dot) return null;

  const badgeColor = color || theme.colors.destructive;
  
  const getSizeStyles = () => {
    if (dot) {
      switch (size) {
        case 'small': return { width: 6, height: 6 };
        case 'large': return { width: 12, height: 12 };
        default: return { width: 8, height: 8 };
      }
    }
    
    switch (size) {
      case 'small': return { minWidth: 16, height: 16, fontSize: 10 };
      case 'large': return { minWidth: 24, height: 24, fontSize: 14 };
      default: return { minWidth: 20, height: 20, fontSize: 12 };
    }
  };

  const getPositionStyles = (): ViewStyle => {
    const offset = dot ? -2 : -8;
    switch (position) {
      case 'top-left':
        return { top: offset, left: offset };
      case 'bottom-right':
        return { bottom: offset, right: offset };
      case 'bottom-left':
        return { bottom: offset, left: offset };
      default:
        return { top: offset, right: offset };
    }
  };

  const sizeStyles = getSizeStyles();
  const displayCount = count > maxCount ? `${maxCount}+` : count.toString();

  return (
    <View 
      style={[
        styles.badge,
        getPositionStyles(),
        {
          backgroundColor: badgeColor,
          borderRadius: dot ? 999 : sizeStyles.height! / 2,
          ...sizeStyles,
        },
        style,
      ]}
    >
      {!dot && (
        <Text 
          style={[
            styles.text, 
            { 
              fontSize: sizeStyles.fontSize,
              color: '#FFFFFF',
            }
          ]}
        >
          {displayCount}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    zIndex: 1,
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
}); 