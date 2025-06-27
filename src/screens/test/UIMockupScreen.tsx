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
import { studyTheme, socialTheme } from '../../constants/themes';

interface UIMockupScreenProps {
  onExit?: () => void;
}

export default function UIMockupScreen({ onExit }: UIMockupScreenProps) {
  const [currentPage, setCurrentPage] = useState(1); // Start on camera (center)
  const [mode, setMode] = useState<'study' | 'social'>('study');
  const swipeableRef = useRef<any>(null);

  // Navigate to specific page
  const navigateToPage = (pageIndex: number) => {
    // This will be handled by SwipeableScreens internally
    setCurrentPage(pageIndex);
  };

  // Toggle between study and social modes
  const handleModeToggle = () => {
    setMode(prev => prev === 'study' ? 'social' : 'study');
  };

  // Get background color based on current page and mode
  const getBackgroundColor = () => {
    if (currentPage === 0) return socialTheme.colors.background; // Social
    if (currentPage === 2) return studyTheme.colors.background; // Classes
    return '#000'; // Camera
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
        />

        {/* Classes View (Right) */}
        <MockClassesView />
      </SwipeableScreens>

      {/* Page Indicator */}
      <PageIndicator 
        currentIndex={currentPage} 
        total={3}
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