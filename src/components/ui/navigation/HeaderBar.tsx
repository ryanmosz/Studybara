/**
 * @file HeaderBar.tsx - Consistent header component
 * @description Header bar with title and action buttons
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HeaderBarProps {
  /** Header title */
  title?: string;
  /** Left action component */
  leftAction?: React.ReactNode;
  /** Right action component */
  rightAction?: React.ReactNode;
  /** Show back button */
  showBack?: boolean;
  /** Back button press handler */
  onBackPress?: () => void;
  /** Custom back button component */
  backButton?: React.ReactNode;
  /** Header container style */
  style?: ViewStyle;
  /** Title text style */
  titleStyle?: TextStyle;
  /** Use safe area padding */
  useSafeArea?: boolean;
}

/**
 * Consistent header bar component
 * @param {HeaderBarProps} props - Component props
 * @returns {JSX.Element} Header bar
 */
export const HeaderBar: React.FC<HeaderBarProps> = ({
  title,
  leftAction,
  rightAction,
  showBack,
  onBackPress,
  backButton,
  style,
  titleStyle,
  useSafeArea = true,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const headerStyle: ViewStyle = {
    paddingTop: useSafeArea ? insets.top : 0,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    ...style,
  };

  const renderLeftAction = () => {
    if (showBack) {
      return (
        <TouchableOpacity onPress={onBackPress} style={styles.actionButton}>
          {backButton || (
            <Text style={[styles.backText, { color: theme.colors.primary }]}>
              ←
            </Text>
          )}
        </TouchableOpacity>
      );
    }
    return leftAction;
  };

  return (
    <View style={[styles.container, headerStyle]}>
      <View style={styles.content}>
        <View style={styles.leftAction}>
          {renderLeftAction()}
        </View>

        <View style={styles.titleContainer}>
          {title && (
            <Text 
              style={[
                styles.title, 
                { color: theme.colors.text },
                titleStyle
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
          )}
        </View>

        <View style={styles.rightAction}>
          {rightAction}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Styles applied inline
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 16,
  },
  leftAction: {
    flex: 1,
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 3,
    alignItems: 'center',
  },
  rightAction: {
    flex: 1,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  actionButton: {
    padding: 8,
  },
  backText: {
    fontSize: 24,
    fontWeight: '300',
  },
}); 