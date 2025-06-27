/**
 * @file InviteCodeInput.tsx - Invite code input component
 * @description Specialized input for entering group invite codes
 */

import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface InviteCodeInputProps {
  /** Current code value */
  value: string;
  /** Code change handler */
  onChangeText: (code: string) => void;
  /** Submit handler */
  onSubmit?: () => void;
  /** Error message */
  error?: string;
  /** Max code length */
  maxLength?: number;
  /** Container style */
  style?: ViewStyle;
  /** Input style */
  inputStyle?: TextStyle;
}

/**
 * Invite code input component with formatting
 * @param {InviteCodeInputProps} props - Component props
 * @returns {JSX.Element} Invite code input
 */
export const InviteCodeInput: React.FC<InviteCodeInputProps> = ({
  value,
  onChangeText,
  onSubmit,
  error,
  maxLength = 6,
  style,
  inputStyle,
}) => {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const handleChange = (text: string) => {
    // Convert to uppercase and remove non-alphanumeric characters
    const formatted = text.toUpperCase().replace(/[^A-Z0-9]/g, '');
    onChangeText(formatted);
  };

  const containerStyle: ViewStyle = {
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: error 
      ? theme.colors.destructive 
      : isFocused 
        ? theme.colors.primary 
        : theme.colors.border,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  };

  const inputStyles: TextStyle = {
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: 8,
    color: theme.colors.text,
    textAlign: 'center',
    ...inputStyle,
  };

  return (
    <View style={style}>
      <View style={containerStyle}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
          Enter Invite Code
        </Text>
        
        <TextInput
          style={inputStyles}
          value={value}
          onChangeText={handleChange}
          onSubmitEditing={onSubmit}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={'······'.slice(0, maxLength)}
          placeholderTextColor={theme.colors.muted}
          maxLength={maxLength}
          autoCapitalize="characters"
          autoCorrect={false}
          returnKeyType="join"
        />
        
        <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
          {value.length}/{maxLength}
        </Text>
      </View>
      
      {error && (
        <Text style={[styles.error, { color: theme.colors.destructive }]}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    marginBottom: 12,
  },
  hint: {
    fontSize: 12,
    marginTop: 8,
  },
  error: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
}); 