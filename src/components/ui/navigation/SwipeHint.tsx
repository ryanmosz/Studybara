/**
 * @file SwipeHint.tsx - Swipe direction indicators
 * @description Edge chevrons showing available swipe directions
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface SwipeHintProps {
  /** Direction of the hint */
  direction: 'left' | 'right';
  /** Custom color (defaults to theme-based) */
  color?: string;
  /** Size of the chevron */
  size?: number;
  /** Additional container styles */
  style?: ViewStyle;
  /** Additional text styles */
  textStyle?: TextStyle;
  /** Opacity of the hint */
  opacity?: number;
}

/**
 * Swipe hint chevron component
 * @param {SwipeHintProps} props - Component props
 * @returns {JSX.Element} Swipe hint chevron
 */
export const SwipeHint: React.FC<SwipeHintProps> = ({
  direction,
  color,
  size = 24,
  style,
  textStyle,
  opacity = 0.8,
}) => {
  const { theme } = useTheme();
  
  // Default colors based on direction
  const defaultColor = direction === 'left' 
    ? '#FBFF12' // Yellow for social
    : '#00A8E8'; // Light blue for classes
  
  const chevronColor = color || defaultColor;
  const chevron = direction === 'left' ? '‹' : '›';

  return (
    <View 
      style={[
        styles.container,
        direction === 'left' ? styles.leftContainer : styles.rightContainer,
        { opacity },
        style,
      ]}
    >
      <Text 
        style={[
          styles.chevron,
          { color: chevronColor, fontSize: size },
          textStyle,
        ]}
      >
        {chevron}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: '50%',
    marginTop: -20,
    padding: 10,
    zIndex: 10,
  },
  leftContainer: {
    left: 10,
  },
  rightContainer: {
    right: 10,
  },
  chevron: {
    fontWeight: '300',
  },
}); 