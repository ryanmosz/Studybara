/**
 * @file MediaOverlay.tsx - Media overlay component
 * @description Overlay for text and UI elements on photos/videos
 */

import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ViewStyle, 
  TextStyle,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MediaOverlayProps {
  /** Overlay content */
  children: React.ReactNode;
  /** Position of overlay */
  position?: 'top' | 'bottom' | 'center' | 'full';
  /** Show gradient background */
  gradient?: boolean;
  /** Gradient colors */
  gradientColors?: string[];
  /** Background color (if not gradient) */
  backgroundColor?: string;
  /** Padding */
  padding?: number;
  /** Container style */
  style?: ViewStyle;
}

/**
 * Overlay component for media content
 * @param {MediaOverlayProps} props - Component props
 * @returns {JSX.Element} Media overlay
 */
export const MediaOverlay: React.FC<MediaOverlayProps> = ({
  children,
  position = 'bottom',
  gradient = true,
  gradientColors = ['transparent', 'rgba(0,0,0,0.7)'],
  backgroundColor = 'rgba(0,0,0,0.5)',
  padding = 16,
  style,
}) => {
  const getPositionStyles = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      position: 'absolute',
      left: 0,
      right: 0,
      padding,
    };

    switch (position) {
      case 'top':
        return { ...baseStyle, top: 0 };
      case 'center':
        return { 
          ...baseStyle, 
          top: 0, 
          bottom: 0, 
          justifyContent: 'center',
          alignItems: 'center',
        };
      case 'full':
        return { ...baseStyle, top: 0, bottom: 0 };
      default:
        return { ...baseStyle, bottom: 0 };
    }
  };

  const containerStyle: ViewStyle = {
    ...getPositionStyles(),
    ...style,
  };

  if (gradient && position !== 'center') {
    // Adjust gradient direction based on position
    const gradientProps = position === 'top' 
      ? { colors: [...gradientColors].reverse() }
      : { colors: gradientColors };

    return (
      <LinearGradient
        {...gradientProps}
        style={containerStyle}
      >
        {children}
      </LinearGradient>
    );
  }

  return (
    <View 
      style={[
        containerStyle,
        !gradient && { backgroundColor },
      ]}
    >
      {children}
    </View>
  );
};

// Pre-built overlay text component
interface OverlayTextProps {
  /** Text content */
  children: string;
  /** Text size */
  size?: 'small' | 'medium' | 'large';
  /** Text color */
  color?: string;
  /** Text style */
  style?: TextStyle;
}

export const OverlayText: React.FC<OverlayTextProps> = ({
  children,
  size = 'medium',
  color = '#FFFFFF',
  style,
}) => {
  const getSizeStyles = (): TextStyle => {
    switch (size) {
      case 'small':
        return { fontSize: 14, lineHeight: 20 };
      case 'large':
        return { fontSize: 20, lineHeight: 28 };
      default:
        return { fontSize: 16, lineHeight: 24 };
    }
  };

  return (
    <Text 
      style={[
        styles.overlayText,
        getSizeStyles(),
        { color },
        style,
      ]}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  overlayText: {
    fontWeight: '500',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
}); 