/**
 * @file SearchBar.tsx - Search input component
 * @description Search bar with icon and clear functionality
 */

import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextInputProps,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface SearchBarProps extends Omit<TextInputProps, 'style'> {
  /** Search query value */
  value: string;
  /** Query change handler */
  onChangeText: (text: string) => void;
  /** Search submit handler */
  onSubmit?: () => void;
  /** Clear button press handler */
  onClear?: () => void;
  /** Show clear button */
  showClear?: boolean;
  /** Container style */
  style?: ViewStyle;
  /** Search icon */
  searchIcon?: React.ReactNode;
  /** Clear icon */
  clearIcon?: React.ReactNode;
}

/**
 * Search bar input component
 * @param {SearchBarProps} props - Component props
 * @returns {JSX.Element} Search bar
 */
export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onSubmit,
  onClear,
  showClear = true,
  style,
  searchIcon,
  clearIcon,
  placeholder = 'Search...',
  ...textInputProps
}) => {
  const { theme } = useTheme();
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    onChangeText('');
    onClear?.();
    inputRef.current?.focus();
  };

  const containerStyle: ViewStyle = {
    backgroundColor: theme.colors.muted,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 40,
    ...(isFocused && {
      borderWidth: 1,
      borderColor: theme.colors.primary,
    }),
  };

  return (
    <View style={[containerStyle, style]}>
      {searchIcon || (
        <Text style={[styles.icon, { color: theme.colors.textSecondary }]}>
          🔍
        </Text>
      )}

      <TextInput
        ref={inputRef}
        style={[styles.input, { color: theme.colors.text }]}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textSecondary}
        returnKeyType="search"
        {...textInputProps}
      />

      {showClear && value.length > 0 && (
        <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
          {clearIcon || (
            <Text style={[styles.clearIcon, { color: theme.colors.textSecondary }]}>
              ✕
            </Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  icon: {
    marginRight: 8,
    fontSize: 16,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
  clearButton: {
    marginLeft: 8,
    padding: 4,
  },
  clearIcon: {
    fontSize: 14,
  },
}); 