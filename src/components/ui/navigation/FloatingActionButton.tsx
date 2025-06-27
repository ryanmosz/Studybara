/**
 * @file FloatingActionButton.tsx - FAB component
 * @description Floating action button for primary actions
 */

import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ViewStyle, 
  TextStyle,
  Animated,
  GestureResponderEvent,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface FloatingActionButtonProps {
  /** Button press handler */
  onPress: (event: GestureResponderEvent) => void;
  /** Icon or text content */
  children?: React.ReactNode;
  /** Button size */
  size?: 'small' | 'medium' | 'large';
  /** Position on screen */
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  /** Custom background color */
  backgroundColor?: string;
  /** Custom icon/text color */
  color?: string;
  /** Additional container styles */
  style?: ViewStyle;
  /** Additional text styles */
  textStyle?: TextStyle;
  /** Show shadow */
  elevation?: boolean;
}

/**
 * Floating action button component
 * @param {FloatingActionButtonProps} props - Component props
 * @returns {JSX.Element} Floating action button
 */
export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onPress,
  children = '+',
  size = 'medium',
  position = 'bottom-right',
  backgroundColor,
  color,
  style,
  textStyle,
  elevation = true,
}) => {
  const { theme } = useTheme();
  const scaleValue = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const getSizeStyles = (): ViewStyle => {
    switch (size) {
      case 'small':
        return { width: 40, height: 40, borderRadius: 20 };
      case 'large':
        return { width: 64, height: 64, borderRadius: 32 };
      default:
        return { width: 56, height: 56, borderRadius: 28 };
    }
  };

  const getPositionStyles = (): ViewStyle => {
    const base = { position: 'absolute' as const, margin: 16 };
    switch (position) {
      case 'bottom-left':
        return { ...base, bottom: 0, left: 0 };
      case 'bottom-center':
        return { ...base, bottom: 0, left: '50%', marginLeft: -28 };
      default:
        return { ...base, bottom: 0, right: 0 };
    }
  };

  const buttonStyle: ViewStyle = {
    backgroundColor: backgroundColor || theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...getSizeStyles(),
    ...getPositionStyles(),
    ...(elevation && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 8,
    }),
    ...style,
  };

  const contentColor = color || theme.colors.background;

  return (
    <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
      <TouchableOpacity
        style={buttonStyle}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.8}
      >
        {typeof children === 'string' ? (
          <Text style={[styles.text, { color: contentColor }, textStyle]}>
            {children}
          </Text>
        ) : (
          children
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  text: {
    fontSize: 24,
    fontWeight: '300',
  },
}); 