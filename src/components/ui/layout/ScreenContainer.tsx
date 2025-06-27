/**
 * @file ScreenContainer.tsx - Base container for screens
 * @description Provides consistent layout, safe areas, and theme-aware backgrounds
 */

import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../hooks/useTheme';

interface ScreenContainerProps {
  children: React.ReactNode;
  /** Override the theme-based background color */
  backgroundColor?: string;
  /** Use SafeAreaView wrapper */
  useSafeArea?: boolean;
  /** Add default padding */
  padded?: boolean;
  /** Additional styles */
  style?: ViewStyle;
  /** Edges to apply safe area to */
  edges?: Array<'top' | 'bottom' | 'left' | 'right'>;
}

/**
 * Base container component for screens with theme support
 * @param {ScreenContainerProps} props - Component props
 * @returns {JSX.Element} Themed screen container
 */
export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  backgroundColor,
  useSafeArea = true,
  padded = false,
  style,
  edges = ['top', 'bottom']
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  
  const containerStyle: ViewStyle = {
    flex: 1,
    backgroundColor: backgroundColor || theme.colors.background,
    ...(padded && { padding: 16 }),
    ...style
  };

  // If not using SafeAreaView but need to respect safe areas
  const unsafeContainerStyle: ViewStyle = {
    ...containerStyle,
    paddingTop: edges.includes('top') ? insets.top : 0,
    paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
    paddingLeft: edges.includes('left') ? insets.left : 0,
    paddingRight: edges.includes('right') ? insets.right : 0,
  };

  if (useSafeArea) {
    return (
      <SafeAreaView style={containerStyle} edges={edges}>
        {children}
      </SafeAreaView>
    );
  }

  return (
    <View style={unsafeContainerStyle}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
}); 