/**
 * @file OCRBadge.tsx - OCR indicator badge
 * @description Badge showing OCR processing status
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface OCRBadgeProps {
  /** OCR status */
  status?: 'pending' | 'processing' | 'complete' | 'error';
  /** Badge text */
  text?: string;
  /** Badge size */
  size?: 'small' | 'medium' | 'large';
  /** Container style */
  style?: ViewStyle;
}

/**
 * OCR status indicator badge
 * @param {OCRBadgeProps} props - Component props
 * @returns {JSX.Element} OCR badge
 */
export const OCRBadge: React.FC<OCRBadgeProps> = ({
  status = 'complete',
  text = 'OCR',
  size = 'medium',
  style,
}) => {
  const { theme } = useTheme();

  const getStatusColor = () => {
    switch (status) {
      case 'pending':
        return theme.colors.muted;
      case 'processing':
        return theme.colors.warning;
      case 'error':
        return theme.colors.destructive;
      default:
        return theme.colors.primary;
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { paddingHorizontal: 6, paddingVertical: 2, fontSize: 10 };
      case 'large':
        return { paddingHorizontal: 12, paddingVertical: 6, fontSize: 14 };
      default:
        return { paddingHorizontal: 8, paddingVertical: 4, fontSize: 12 };
    }
  };

  const sizeStyles = getSizeStyles();
  const backgroundColor = getStatusColor();
  const textColor = backgroundColor === theme.colors.muted 
    ? theme.colors.text 
    : theme.colors.background;

  const getStatusText = () => {
    if (text) return text;
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'processing':
        return 'Processing...';
      case 'error':
        return 'Error';
      default:
        return 'OCR';
    }
  };

  return (
    <View 
      style={[
        styles.badge,
        {
          backgroundColor,
          paddingHorizontal: sizeStyles.paddingHorizontal,
          paddingVertical: sizeStyles.paddingVertical,
        },
        style,
      ]}
    >
      <Text 
        style={[
          styles.text,
          {
            color: textColor,
            fontSize: sizeStyles.fontSize,
          },
        ]}
      >
        {getStatusText()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
}); 