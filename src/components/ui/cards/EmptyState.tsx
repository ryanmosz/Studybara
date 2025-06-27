/**
 * @file EmptyState.tsx - Empty state placeholder
 * @description Component for showing helpful messages when content is empty
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface EmptyStateProps {
  /** Main message */
  title: string;
  /** Optional description */
  description?: string;
  /** Optional icon/emoji */
  icon?: string;
  /** Optional action button */
  action?: React.ReactNode;
  /** Container style */
  style?: ViewStyle;
}

/**
 * Empty state placeholder component
 * @param {EmptyStateProps} props - Component props
 * @returns {JSX.Element} Empty state
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  style,
}) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, style]}>
      {icon && (
        <Text style={styles.icon}>{icon}</Text>
      )}
      
      <Text style={[styles.title, { color: theme.colors.text }]}>
        {title}
      </Text>
      
      {description && (
        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
          {description}
        </Text>
      )}
      
      {action && (
        <View style={styles.actionContainer}>
          {action}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  actionContainer: {
    marginTop: 24,
  },
}); 