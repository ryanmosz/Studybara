/**
 * @file SwipeableScreens.tsx - Horizontal swipe navigation container
 * @description Enables swipe navigation between screens with smooth transitions
 */

import React, { useRef, useState, useCallback } from 'react';
import {
  ScrollView,
  View,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ViewStyle,
  StyleSheet,
  LayoutChangeEvent,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SwipeableScreensProps {
  children: React.ReactNode[];
  /** Initial screen index */
  initialIndex?: number;
  /** Callback when page changes */
  onPageChange?: (index: number) => void;
  /** Enable/disable swiping */
  scrollEnabled?: boolean;
  /** Show horizontal scroll indicator */
  showScrollIndicator?: boolean;
  /** Additional container styles */
  style?: ViewStyle;
}

/**
 * Container for swipeable screens with page tracking
 * @param {SwipeableScreensProps} props - Component props
 * @returns {JSX.Element} Swipeable screens container
 */
export const SwipeableScreens = React.forwardRef<ScrollView, SwipeableScreensProps>(({
  children,
  initialIndex = 0,
  onPageChange,
  scrollEnabled = true,
  showScrollIndicator = false,
  style,
}, ref) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [screenWidth, setScreenWidth] = useState(SCREEN_WIDTH);
  
  // Expose ref
  React.useImperativeHandle(ref, () => scrollViewRef.current as ScrollView);

  // Handle layout changes for responsive behavior
  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setScreenWidth(width);
  }, []);

  // Handle scroll to update current page
  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const newIndex = Math.round(offsetX / screenWidth);
      
      if (newIndex !== currentIndex && newIndex >= 0 && newIndex < children.length) {
        setCurrentIndex(newIndex);
        onPageChange?.(newIndex);
      }
    },
    [currentIndex, screenWidth, children.length, onPageChange]
  );

  // Navigate to specific screen
  const navigateToScreen = useCallback(
    (index: number) => {
      if (index >= 0 && index < children.length) {
        scrollViewRef.current?.scrollTo({
          x: index * screenWidth,
          animated: true,
        });
      }
    },
    [screenWidth, children.length]
  );

  // Scroll to initial index on mount
  React.useEffect(() => {
    if (initialIndex > 0) {
      // Use setTimeout to ensure layout is complete
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({
          x: initialIndex * screenWidth,
          animated: false,
        });
      }, 0);
    }
  }, [initialIndex, screenWidth]);

  return (
    <View style={[styles.container, style]} onLayout={handleLayout}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        scrollEnabled={scrollEnabled}
        showsHorizontalScrollIndicator={showScrollIndicator}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        decelerationRate="fast"
        snapToInterval={screenWidth}
        snapToAlignment="center"
        overScrollMode="never"
        bounces={false}
      >
        {React.Children.map(children, (child, index) => (
          <View key={index} style={{ width: screenWidth }}>
            {child}
          </View>
        ))}
      </ScrollView>
    </View>
  );
});

SwipeableScreens.displayName = 'SwipeableScreens';

// Export ref type for TypeScript users
export interface SwipeableScreensRef {
  navigateToScreen: (index: number) => void;
  getCurrentIndex: () => number;
}

// Create with forwardRef for ref access
export const SwipeableScreensWithRef = React.forwardRef<
  SwipeableScreensRef,
  SwipeableScreensProps
>((props, ref) => {
  const internalRef = useRef<SwipeableScreensRef>(null);
  
  React.useImperativeHandle(ref, () => ({
    navigateToScreen: (index: number) => internalRef.current?.navigateToScreen(index),
    getCurrentIndex: () => internalRef.current?.getCurrentIndex() || 0,
  }));

  return <SwipeableScreens {...props} ref={internalRef as any} />;
});

SwipeableScreensWithRef.displayName = 'SwipeableScreensWithRef';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
}); 