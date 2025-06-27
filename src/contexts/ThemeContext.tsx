/**
 * @file ThemeContext.tsx - Theme context provider
 * @description Manages global theme state and mode switching for StudySnap
 * @module contexts
 */

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Theme, studyTheme, socialTheme } from '../constants/themes';

/**
 * Theme context value interface
 */
export interface ThemeContextValue {
  theme: Theme;
  mode: 'study' | 'social';
  setMode: (mode: 'study' | 'social') => void;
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
  const [mode, setModeState] = useState<'study' | 'social'>('study');
  const [theme, setTheme] = useState<Theme>(studyTheme);

  /**
   * Load saved mode preference from storage
   */
  useEffect(() => {
    const loadSavedMode = async () => {
      try {
        const savedMode = await AsyncStorage.getItem(MODE_STORAGE_KEY);
        if (savedMode === 'social') {
          setModeState('social');
          setTheme(socialTheme);
        }
      } catch (error) {
        console.error('Error loading saved mode:', error);
      }
    };
    loadSavedMode();
  }, []);

  /**
   * Set mode and update theme accordingly
   * @param {('study' | 'social')} newMode - The mode to set
   */
  const setMode = async (newMode: 'study' | 'social') => {
    console.log(`[ThemeContext] Setting mode to: ${newMode}`);
    console.log(`🎨 THEME CHANGE: ${newMode.toUpperCase()} MODE`);
    try {
      // Update state
      setModeState(newMode);
      setTheme(newMode === 'study' ? studyTheme : socialTheme);
      
      // Persist to storage
      await AsyncStorage.setItem(MODE_STORAGE_KEY, newMode);
      console.log(`[ThemeContext] Mode saved to storage: ${newMode}`);
    } catch (error) {
      console.error('[ThemeContext] Error saving mode preference:', error);
    }
  };

  /**
   * Toggle between study and social modes
   */
  const toggleMode = () => {
    const newMode = mode === 'study' ? 'social' : 'study';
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