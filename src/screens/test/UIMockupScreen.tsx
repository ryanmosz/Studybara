/**
 * @file UIMockupScreen.tsx - Main UI mockup container
 * @description Container for swipeable UI mockup screens showcasing app design
 */

import React, { useState, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MockCameraView } from './mockups/MockCameraView';
import { MockSocialView } from './mockups/MockSocialView';
import { MockClassesView } from './mockups/MockClassesView';
import { PageDots } from './mockups/MockupComponents';
import { studyTheme, socialTheme } from '../../constants/themes';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface UIMockupScreenProps {
  onExit?: () => void;
}

export default function UIMockupScreen({ onExit }: UIMockupScreenProps) {
  const [currentPage, setCurrentPage] = useState(1); // Start on camera (center)
  const [mode, setMode] = useState<'study' | 'social'>('study');
  const scrollViewRef = useRef<ScrollView>(null);

  // Handle scroll to update current page
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const newPage = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentPage(newPage);
  };

  // Navigate to specific page
  const navigateToPage = (pageIndex: number) => {
    scrollViewRef.current?.scrollTo({ x: pageIndex * SCREEN_WIDTH, animated: true });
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

  React.useEffect(() => {
    // Start on camera screen (center)
    scrollViewRef.current?.scrollTo({ x: SCREEN_WIDTH, animated: false });
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: getBackgroundColor() }]}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={SCREEN_WIDTH}
        snapToAlignment="center"
      >
        {/* Social View (Left) */}
        <View style={styles.screen}>
          <MockSocialView />
        </View>

        {/* Camera View (Center) */}
        <View style={styles.screen}>
          <MockCameraView 
            mode={mode} 
            onModeToggle={handleModeToggle}
            onNavigateLeft={() => navigateToPage(0)}
            onNavigateRight={() => navigateToPage(2)}
            onExit={onExit}
          />
        </View>

        {/* Classes View (Right) */}
        <View style={styles.screen}>
          <MockClassesView />
        </View>
      </ScrollView>

      {/* Page Indicator */}
      <View style={styles.pageIndicator}>
        <PageDots currentIndex={currentPage} total={3} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screen: {
    width: SCREEN_WIDTH,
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