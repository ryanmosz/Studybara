/**
 * @file MockupComponents.tsx - Shared UI components for mockup screens
 * @description Reusable components for the UI mockup test screens
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { studyTheme, socialTheme } from '../../../../constants/themes';

type ThemeMode = 'study' | 'social';

/**
 * Swipe indicator showing adjacent screens
 */
export const SwipeIndicator = ({ 
  direction, 
  text,
  theme = 'study' 
}: { 
  direction: 'left' | 'right';
  text: string;
  theme?: ThemeMode;
}) => {
  const colors = theme === 'study' ? studyTheme.colors : socialTheme.colors;
  
  return (
    <View style={[
      styles.swipeIndicator,
      direction === 'left' ? styles.swipeLeft : styles.swipeRight
    ]}>
      <Text style={[styles.swipeText, { color: colors.placeholder }]}>
        {direction === 'left' ? '← ' : ''}{text}{direction === 'right' ? ' →' : ''}
      </Text>
    </View>
  );
};

/**
 * Page dots indicator for current screen position
 */
export const PageDots = ({ 
  currentIndex, 
  total 
}: { 
  currentIndex: number;
  total: number;
}) => {
  return (
    <View style={styles.pageDots}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i === currentIndex && styles.activeDot
          ]}
        />
      ))}
    </View>
  );
};

/**
 * Large circular capture button
 */
export const MockCaptureButton = ({ theme = 'study' }: { theme?: ThemeMode }) => {
  const colors = theme === 'study' ? studyTheme.colors : socialTheme.colors;
  
  return (
    <Pressable style={[styles.captureButton, { borderColor: colors.primary }]}>
      <View style={[styles.captureInner, { backgroundColor: colors.primary }]} />
    </Pressable>
  );
};

/**
 * Icon button for various actions
 */
export const IconButton = ({ 
  icon, 
  position,
  theme = 'study',
  size = 24
}: { 
  icon: string;
  position?: 'top-left' | 'top-right';
  theme?: ThemeMode;
  size?: number;
}) => {
  const colors = theme === 'study' ? studyTheme.colors : socialTheme.colors;
  
  return (
    <Pressable style={[
      styles.iconButton,
      position === 'top-left' && styles.topLeft,
      position === 'top-right' && styles.topRight
    ]}>
      <Ionicons name={icon as any} size={size} color={colors.text} />
    </Pressable>
  );
};

/**
 * Story ring component for social view
 */
export const StoryRing = ({ 
  emoji, 
  username,
  hasStory = true,
  isOwn = false 
}: {
  emoji: string;
  username: string;
  hasStory?: boolean;
  isOwn?: boolean;
}) => {
  return (
    <View style={styles.storyContainer}>
      <View style={[
        styles.storyRing,
        hasStory && styles.activeStory,
        isOwn && styles.ownStory
      ]}>
        <Text style={styles.storyEmoji}>{emoji}</Text>
      </View>
      <Text style={styles.storyUsername}>{username}</Text>
    </View>
  );
};

/**
 * Class card for classes view
 */
export const ClassCard = ({ 
  icon, 
  name,
  isActive = false 
}: {
  icon: string;
  name: string;
  isActive?: boolean;
}) => {
  return (
    <Pressable style={[styles.classCard, isActive && styles.activeClass]}>
      <Text style={styles.classIcon}>{icon}</Text>
      <Text style={[styles.className, isActive && styles.activeClassName]}>{name}</Text>
    </Pressable>
  );
};

/**
 * Mode toggle switch
 */
export const ModeToggle = ({ 
  mode,
  onToggle 
}: {
  mode: 'study' | 'social';
  onToggle?: () => void;
}) => {
  const isStudy = mode === 'study';
  const colors = isStudy ? studyTheme.colors : socialTheme.colors;
  
  return (
    <Pressable 
      style={[styles.modeToggle, { backgroundColor: colors.cardBorder }]}
      onPress={onToggle}
    >
      <View style={[
        styles.toggleSlider,
        { backgroundColor: colors.primary },
        !isStudy && styles.toggleSliderRight
      ]} />
      <Text style={[styles.toggleText, styles.toggleTextLeft, isStudy && { color: colors.primary }]}>
        STUDY
      </Text>
      <Text style={[styles.toggleText, styles.toggleTextRight, !isStudy && { color: colors.background }]}>
        SOCIAL
      </Text>
    </Pressable>
  );
};

/**
 * Section header for lists
 */
export const SectionHeader = ({ 
  title,
  rightElement,
  theme = 'study' 
}: {
  title: string;
  rightElement?: React.ReactNode;
  theme?: ThemeMode;
}) => {
  const colors = theme === 'study' ? studyTheme.colors : socialTheme.colors;
  
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {rightElement}
    </View>
  );
};

/**
 * Placeholder for images
 */
export const PlaceholderImage = ({ 
  aspectRatio = 'square',
  theme = 'study' 
}: {
  aspectRatio?: 'square' | 'portrait' | 'landscape';
  theme?: ThemeMode;
}) => {
  const colors = theme === 'study' ? studyTheme.colors : socialTheme.colors;
  const ratios = {
    square: 1,
    portrait: 3/4,
    landscape: 16/9
  };
  
  return (
    <View style={[
      styles.placeholder,
      { backgroundColor: colors.cardBorder, aspectRatio: ratios[aspectRatio] }
    ]}>
      <Ionicons name="image-outline" size={40} color={colors.placeholder} />
    </View>
  );
};

const styles = StyleSheet.create({
  // Swipe Indicators
  swipeIndicator: {
    position: 'absolute',
    top: 60,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  swipeLeft: {
    left: 16,
  },
  swipeRight: {
    right: 16,
  },
  swipeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  
  // Page Dots
  pageDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
  },
  activeDot: {
    backgroundColor: '#6B7280',
  },
  
  // Capture Button
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  
  // Icon Button
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topLeft: {
    position: 'absolute',
    top: 50,
    left: 16,
  },
  topRight: {
    position: 'absolute',
    top: 50,
    right: 16,
  },
  
  // Story Ring
  storyContainer: {
    alignItems: 'center',
    marginHorizontal: 8,
  },
  storyRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  activeStory: {
    borderColor: '#FF206E',
    borderWidth: 3,
  },
  ownStory: {
    borderColor: '#6B7280',
  },
  storyEmoji: {
    fontSize: 24,
  },
  storyUsername: {
    fontSize: 11,
    color: '#6B7280',
  },
  
  // Class Card
  classCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  activeClass: {
    backgroundColor: 'rgba(0, 52, 89, 0.1)',
  },
  classIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  className: {
    fontSize: 16,
    color: '#00171F',
  },
  activeClassName: {
    fontWeight: '600',
    color: '#003459',
  },
  
  // Mode Toggle
  modeToggle: {
    width: 200,
    height: 44,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  toggleSlider: {
    position: 'absolute',
    width: 96,
    height: 36,
    borderRadius: 18,
    left: 4,
  },
  toggleSliderRight: {
    left: 100,
  },
  toggleText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  toggleTextLeft: {
    color: '#6B7280',
  },
  toggleTextRight: {
    color: '#6B7280',
  },
  
  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  
  // Placeholder
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    overflow: 'hidden',
  },
}); 