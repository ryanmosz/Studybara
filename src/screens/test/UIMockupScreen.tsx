/**
 * @file UIMockupScreen.tsx - Main UI mockup container
 * @description Container for swipeable UI mockup screens showcasing app design
 */

import React, { useState, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { MockCameraView } from './mockups/MockCameraView';
import { MockSocialView } from './mockups/MockSocialView';
import { MockClassesView } from './mockups/MockClassesView';
import { 
  ScreenContainer, 
  SwipeableScreens, 
  PageIndicator 
} from '../../components/ui';
import { dayTheme, nightTheme } from '../../constants/themes';

interface UIMockupScreenProps {
  onExit?: () => void;
}

export default function UIMockupScreen({ onExit }: UIMockupScreenProps) {
  const [currentPage, setCurrentPage] = useState(1); // Start on camera (center)
  const [mode, setMode] = useState<'day' | 'night'>('day');
  const swipeableRef = useRef<any>(null);

  // Navigate to specific page
  const navigateToPage = (pageIndex: number) => {
    // This will be handled by SwipeableScreens internally
    setCurrentPage(pageIndex);
  };

  // Toggle between day and night modes
  const handleModeToggle = () => {
    setMode(prev => prev === 'day' ? 'night' : 'day');
  };

  // Get background color based on current page and mode
  const getBackgroundColor = () => {
    if (currentPage === 0) return nightTheme.colors.background; // Social
    if (currentPage === 2) return dayTheme.colors.background; // Classes
    return '#000'; // Camera
  };

  // Get page indicator colors based on current page and mode
  const getPageIndicatorColors = () => {
    if (currentPage === 0) {
      // Social page - always night theme (yellow)
      return { active: '#FFFC00', inactive: '#FFFC00' };
    } else if (currentPage === 2) {
      // Classes page - always day theme (blue)
      return { active: dayTheme.colors.accent, inactive: dayTheme.colors.accent };
    } else {
      // Camera page - based on current mode
      return {
        active: mode === 'day' ? dayTheme.colors.accent : '#FFFC00',
        inactive: mode === 'day' ? dayTheme.colors.accent : '#FFFC00'
      };
    }
  };

  return (
    <ScreenContainer 
      backgroundColor={getBackgroundColor()} 
      style={styles.container}
    >
      <SwipeableScreens
        ref={swipeableRef}
        initialIndex={1}
        onPageChange={setCurrentPage}
      >
        {/* Social View (Left) */}
        <MockSocialView />

        {/* Camera View (Center) */}
        <MockCameraView 
          mode={mode} 
          onModeToggle={handleModeToggle}
          onNavigateLeft={() => navigateToPage(0)}
          onNavigateRight={() => navigateToPage(2)}
          onExit={onExit}
          isInTestMode={true}
        />

        {/* Classes View (Right) */}
        <MockClassesView />
      </SwipeableScreens>

      {/* Page Indicator */}
      <PageIndicator 
        currentIndex={currentPage} 
        total={3}
        activeColor={getPageIndicatorColors().active}
        inactiveColor={getPageIndicatorColors().inactive}
        style={styles.pageIndicator}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pageIndicator: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
}); 