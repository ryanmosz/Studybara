/**
 * @file themes.ts - Color theme definitions
 * @description Defines Day and Night mode color palettes for Studybara
 * @module constants/themes
 */

/**
 * Color properties for theme
 */
export interface ThemeColors {
  // Primary Palette
  background: string;
  text: string;
  primary: string;
  secondary: string;
  accent: string;
  
  // UI Elements
  card: string;
  cardBorder: string;
  border: string; // Alias for cardBorder
  inputBackground: string;
  muted: string; // Muted background color
  
  // Status Colors
  success: string;
  error: string;
  destructive: string; // Alias for error
  warning: string;
  info: string;
  
  // Neutral
  disabled: string;
  placeholder: string;
  textSecondary: string; // Alias for placeholder
  
  // Shadows (iOS)
  shadow: string;
}

/**
 * Capture button theme properties
 */
export interface CaptureButtonTheme {
  background: string;
  border: string;
  icon: string;
}

/**
 * Mode toggle theme properties
 */
export interface ModeToggleTheme {
  active: string;
  inactive: string;
  text: string;
}

/**
 * Complete theme structure
 */
export interface Theme {
  name: 'day' | 'night';
  mode: 'light' | 'dark'; // UI mode
  colors: ThemeColors;
  captureButton: CaptureButtonTheme;
  modeToggle: ModeToggleTheme;
}

/**
 * Day mode theme - Professional blue palette
 * Light theme for daytime use
 */
export const dayTheme: Theme = {
  name: 'day',
  mode: 'light',
  colors: {
    // Primary Palette
    background: '#FFFFFF',
    text: '#00171F',
    primary: '#003459',
    secondary: '#007EA7',
    accent: '#00A8E8',
    
    // UI Elements
    card: '#FFFFFF',
    cardBorder: '#E5E7EB',
    border: '#E5E7EB', // Alias for cardBorder
    inputBackground: '#F3F4F6',
    muted: '#F9FAFB', // Light gray background
    
    // Status Colors
    success: '#10B981',
    error: '#EF4444',
    destructive: '#EF4444', // Alias for error
    warning: '#F59E0B',
    info: '#007EA7',
    
    // Neutral
    disabled: '#6B7280',
    placeholder: '#9CA3AF',
    textSecondary: '#9CA3AF', // Alias for placeholder
    
    // Shadows (iOS)
    shadow: 'rgba(0, 23, 31, 0.1)',
  },
  
  // Mode-specific UI
  captureButton: {
    background: '#00A8E8',
    border: '#003459',
    icon: '#FFFFFF'
  },
  
  modeToggle: {
    active: '#003459',
    inactive: '#E5E7EB',
    text: '#FFFFFF'
  }
};

/**
 * Night mode theme - Vibrant dark palette
 * Dark theme for nighttime use
 */
export const nightTheme: Theme = {
  name: 'night',
  mode: 'dark',
  colors: {
    // Primary Palette
    background: '#0C0F0A',
    text: '#FFFFFF',
    primary: '#FF206E',
    secondary: '#41EAD4',
    accent: '#FBFF12',
    
    // UI Elements
    card: '#1A1D18',
    cardBorder: '#2A2D28',
    border: '#2A2D28', // Alias for cardBorder
    inputBackground: '#1A1D18',
    muted: '#25282B', // Dark gray background
    
    // Status Colors
    success: '#10B981',
    error: '#EF4444',
    destructive: '#EF4444', // Alias for error
    warning: '#F59E0B',
    info: '#41EAD4',
    
    // Neutral
    disabled: '#6B7280',
    placeholder: '#9CA3AF',
    textSecondary: '#9CA3AF', // Alias for placeholder
    
    // Shadows (iOS)
    shadow: 'rgba(255, 32, 110, 0.2)',
  },
  
  // Mode-specific UI
  captureButton: {
    background: '#FF206E',
    border: '#FBFF12',
    icon: '#0C0F0A'
  },
  
  modeToggle: {
    active: '#FF206E',
    inactive: 'rgba(255, 255, 255, 0.1)',
    text: '#FFFFFF'
  }
};

/**
 * Get theme by mode
 * @param mode - 'day' or 'night'
 * @returns The corresponding theme object
 */
export const getThemeByMode = (mode: 'day' | 'night'): Theme => {
  return mode === 'day' ? dayTheme : nightTheme;
};
