/**
 * @file useTheme.ts - Theme hook
 * @description Hook to access current theme and mode switching functionality
 * @module hooks
 */

import { useContext } from 'react';
import { ThemeContext, ThemeContextValue } from '../contexts/ThemeContext';

/**
 * Hook to access theme context
 * @returns {ThemeContextValue} Theme context value with theme, mode, and switching functions
 * @throws {Error} If used outside of ThemeProvider
 */
export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  
  return context;
}; 