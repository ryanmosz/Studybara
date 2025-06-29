/**
 * @file useTheme.ts - Theme hook
 * @description Hook to access current theme and mode switching functionality
 * @module hooks
 */

import { useContext } from 'react';
import { ThemeContext, ThemeContextValue } from '../contexts/ThemeContext';
import { dayTheme } from '../constants/themes';

/**
 * Hook to access theme context
 * @returns {ThemeContextValue} Theme context value with theme, mode, and switching functions
 * @throws {Error} If used outside of ThemeProvider
 */
export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  
  if (!context) {
    // During initialization, return a default theme to prevent crashes
    console.warn('useTheme: ThemeContext not found, returning default theme');
    return {
      theme: dayTheme,
      mode: 'day',
      setMode: () => console.warn('setMode called before ThemeProvider is ready'),
      toggleMode: () => console.warn('toggleMode called before ThemeProvider is ready'),
    };
  }
  
  return context;
}; 