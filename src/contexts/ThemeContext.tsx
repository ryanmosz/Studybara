/**
 * @file ThemeContext.tsx - Theme context provider
 * @description Manages global theme state and mode switching for Studybara
 * @module contexts
 */

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Theme, dayTheme, nightTheme } from '../constants/themes';

/**
 * Theme context value interface
 */
export interface ThemeContextValue {
  theme: Theme;
  mode: 'day' | 'night';
  setMode: (mode: 'day' | 'night') => void;
  toggleMode: () => void;
}

/**
 * Theme context
 */
export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

/**
 * Theme provider props
 */
interface ThemeProviderProps {
  children: ReactNode;
}

const MODE_STORAGE_KEY = '@Studybara:mode';

/**
 * Theme provider component
 * @param {ThemeProviderProps} props - Provider props with children
 * @returns {React.ReactElement} Theme provider wrapping children
 */
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [mode, setModeState] = useState<'day' | 'night'>('day');
  const [theme, setTheme] = useState<Theme>(dayTheme);

  /**
   * Load saved mode preference from storage
   */
  useEffect(() => {
    const loadSavedMode = async () => {
      try {
        const savedMode = await AsyncStorage.getItem(MODE_STORAGE_KEY);
        // Handle migration from old values
        if (savedMode === 'social' || savedMode === 'night') {
          setModeState('night');
          setTheme(nightTheme);
        } else if (savedMode === 'study' || savedMode === 'day') {
          // Migrate old 'study' to 'day' or keep 'day'
          setModeState('day');
          setTheme(dayTheme);
          if (savedMode === 'study') {
            await AsyncStorage.setItem(MODE_STORAGE_KEY, 'day');
          }
        } else {
          // No saved mode, keep default (day)
          setModeState('day');
          setTheme(dayTheme);
        }
      } catch (error) {
        console.error('Error loading saved mode:', error);
        // On error, ensure we have a valid theme
        setModeState('day');
        setTheme(dayTheme);
      }
    };
    loadSavedMode();
  }, []);

  /**
   * Set mode and update theme accordingly
   * @param {('day' | 'night')} newMode - The mode to set
   */
  const setMode = async (newMode: 'day' | 'night') => {
    console.log(`[ThemeContext] Setting mode to: ${newMode}`);
    console.log(`🎨 THEME CHANGE: ${newMode.toUpperCase()} MODE`);
    try {
      // Update state
      setModeState(newMode);
      setTheme(newMode === 'day' ? dayTheme : nightTheme);
      
      // Persist to storage
      await AsyncStorage.setItem(MODE_STORAGE_KEY, newMode);
      console.log(`[ThemeContext] Mode saved to storage: ${newMode}`);
    } catch (error) {
      console.error('[ThemeContext] Error saving mode preference:', error);
    }
  };

  /**
   * Toggle between day and night modes
   */
  const toggleMode = () => {
    const newMode = mode === 'day' ? 'night' : 'day';
    setMode(newMode);
  };

  const contextValue: ThemeContextValue = {
    theme,
    mode,
    setMode,
    toggleMode,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}; 