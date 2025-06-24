/**
 * SnapConnect Color Themes
 * Ready to copy into your React Native project
 */

export const studyTheme = {
  name: 'study',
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
    inputBackground: '#F3F4F6',
    
    // Status Colors
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    info: '#007EA7',
    
    // Neutral
    disabled: '#6B7280',
    placeholder: '#9CA3AF',
    
    // Shadows (iOS)
    shadow: 'rgba(0, 23, 31, 0.1)',
  },
  
  // Mode-specific UI
  captureButton: {
    background: '#003459',
    border: '#00A8E8',
    icon: '#FFFFFF'
  },
  
  modeToggle: {
    active: '#003459',
    inactive: '#E5E7EB',
    text: '#FFFFFF'
  }
};

export const socialTheme = {
  name: 'social',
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
    inputBackground: '#1A1D18',
    
    // Status Colors
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    info: '#41EAD4',
    
    // Neutral
    disabled: '#6B7280',
    placeholder: '#9CA3AF',
    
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
    inactive: '#2A2D28',
    text: '#FFFFFF'
  }
};

// Usage in your app:
// import { studyTheme, socialTheme } from './themes';
// const theme = currentMode === 'study' ? studyTheme : socialTheme; 