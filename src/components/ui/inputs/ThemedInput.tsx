/**
 * @file ThemedInput.tsx - Theme-aware text input
 * @description Text input component that adapts to current theme
 */

import React, { forwardRef } from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TextInputProps,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface ThemedInputProps extends Omit<TextInputProps, 'style'> {
  /** Input label */
  label?: string;
  /** Error message */
  error?: string;
  /** Helper text */
  helperText?: string;
  /** Left icon */
  leftIcon?: React.ReactNode;
  /** Right icon */
  rightIcon?: React.ReactNode;
  /** Container style */
  containerStyle?: ViewStyle;
  /** Input style */
  inputStyle?: TextStyle;
  /** Label style */
  labelStyle?: TextStyle;
  /** Size variant */
  size?: 'small' | 'medium' | 'large';
  /** Visual variant */
  variant?: 'default' | 'filled' | 'underline';
}

/**
 * Theme-aware text input component
 * @param {ThemedInputProps} props - Component props
 * @param {React.Ref<TextInput>} ref - TextInput ref
 * @returns {JSX.Element} Themed input
 */
export const ThemedInput = forwardRef<TextInput, ThemedInputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      containerStyle,
      inputStyle,
      labelStyle,
      size = 'medium',
      variant = 'default',
      editable = true,
      ...textInputProps
    },
    ref
  ) => {
    const { theme } = useTheme();

    const getInputContainerStyles = (): ViewStyle => {
      const baseStyle: ViewStyle = {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 8,
      };

      // Size styles
      switch (size) {
        case 'small':
          baseStyle.minHeight = 36;
          baseStyle.paddingHorizontal = 12;
          break;
        case 'large':
          baseStyle.minHeight = 56;
          baseStyle.paddingHorizontal = 16;
          break;
        default:
          baseStyle.minHeight = 44;
          baseStyle.paddingHorizontal = 14;
      }

      // Variant styles
      switch (variant) {
        case 'filled':
          baseStyle.backgroundColor = theme.colors.muted;
          break;
        case 'underline':
          baseStyle.borderBottomWidth = 1;
          baseStyle.borderBottomColor = theme.colors.border;
          baseStyle.borderRadius = 0;
          baseStyle.paddingHorizontal = 0;
          break;
        default:
          baseStyle.borderWidth = 1;
          baseStyle.borderColor = error ? theme.colors.destructive : theme.colors.border;
          baseStyle.backgroundColor = theme.colors.background;
      }

      if (!editable) {
        baseStyle.opacity = 0.6;
      }

      return baseStyle;
    };

    const getInputStyles = (): TextStyle => {
      const baseStyle: TextStyle = {
        flex: 1,
        color: theme.colors.text,
      };

      switch (size) {
        case 'small':
          baseStyle.fontSize = 14;
          break;
        case 'large':
          baseStyle.fontSize = 18;
          break;
        default:
          baseStyle.fontSize = 16;
      }

      return baseStyle;
    };

    const placeholderColor = theme.colors.textSecondary;

    return (
      <View style={[styles.container, containerStyle]}>
        {label && (
          <Text 
            style={[
              styles.label, 
              { color: theme.colors.text },
              labelStyle
            ]}
          >
            {label}
          </Text>
        )}

        <View style={getInputContainerStyles()}>
          {leftIcon && (
            <View style={styles.leftIcon}>{leftIcon}</View>
          )}

          <TextInput
            ref={ref}
            style={[getInputStyles(), inputStyle]}
            placeholderTextColor={placeholderColor}
            editable={editable}
            {...textInputProps}
          />

          {rightIcon && (
            <View style={styles.rightIcon}>{rightIcon}</View>
          )}
        </View>

        {error && (
          <Text style={[styles.error, { color: theme.colors.destructive }]}>
            {error}
          </Text>
        )}

        {helperText && !error && (
          <Text style={[styles.helperText, { color: theme.colors.textSecondary }]}>
            {helperText}
          </Text>
        )}
      </View>
    );
  }
);

ThemedInput.displayName = 'ThemedInput';

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  leftIcon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
  error: {
    fontSize: 12,
    marginTop: 4,
  },
  helperText: {
    fontSize: 12,
    marginTop: 4,
  },
}); 