/**
 * @file PageIndicator.tsx - Page position indicator dots
 * @description Shows current page position with animated dots
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface PageIndicatorProps {
  /** Total number of pages */
  total: number;
  /** Current page index (0-based) */
  currentIndex: number;
  /** Dot size */
  dotSize?: number;
  /** Space between dots */
  dotSpacing?: number;
  /** Active dot color (defaults to theme primary) */
  activeColor?: string;
  /** Inactive dot color (defaults to theme border) */
  inactiveColor?: string;
  /** Container style */
  style?: ViewStyle;
}

/**
 * Page indicator dots component
 * @param {PageIndicatorProps} props - Component props
 * @returns {JSX.Element} Page indicator dots
 */
export const PageIndicator: React.FC<PageIndicatorProps> = ({
  total,
  currentIndex,
  dotSize = 8,
  dotSpacing = 8,
  activeColor,
  inactiveColor,
  style,
}) => {
  const { theme } = useTheme();

  const activeDotColor = activeColor || theme.colors.primary;
  const inactiveDotColor = inactiveColor || theme.colors.border;

  return (
    <View style={[styles.container, style]}>
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: index === currentIndex ? activeDotColor : inactiveDotColor,
              marginHorizontal: dotSpacing / 2,
              opacity: index === currentIndex ? 1 : 0.3,
              transform: [{ scale: index === currentIndex ? 1.2 : 1 }],
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    // Individual dot styles are applied inline
  },
}); 