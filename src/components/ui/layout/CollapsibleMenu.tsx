/**
 * @file CollapsibleMenu.tsx - Expandable menu component
 * @description Menu that can be toggled open/closed with smooth animation
 */

import React, { useState, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Animated,
  StyleSheet,
  ViewStyle,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface CollapsibleMenuProps {
  /** Menu trigger component */
  trigger: React.ReactNode;
  /** Menu content when expanded */
  children: React.ReactNode;
  /** Initial collapsed state */
  initiallyCollapsed?: boolean;
  /** Animation duration in ms */
  animationDuration?: number;
  /** Menu container style */
  menuStyle?: ViewStyle;
  /** Trigger container style */
  triggerStyle?: ViewStyle;
  /** Callback when menu state changes */
  onToggle?: (isOpen: boolean) => void;
  /** Position of menu relative to trigger */
  position?: 'above' | 'below';
}

/**
 * Collapsible menu component with smooth animations
 * @param {CollapsibleMenuProps} props - Component props
 * @returns {JSX.Element} Collapsible menu
 */
export const CollapsibleMenu: React.FC<CollapsibleMenuProps> = ({
  trigger,
  children,
  initiallyCollapsed = true,
  animationDuration = 300,
  menuStyle,
  triggerStyle,
  onToggle,
  position = 'below',
}) => {
  const { theme } = useTheme();
  const [isCollapsed, setIsCollapsed] = useState(initiallyCollapsed);
  const animatedHeight = useRef(new Animated.Value(initiallyCollapsed ? 0 : 1)).current;

  const toggleMenu = () => {
    const newState = !isCollapsed;
    
    // Configure animation
    LayoutAnimation.configureNext({
      duration: animationDuration,
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },
    });

    // Animate height
    Animated.timing(animatedHeight, {
      toValue: newState ? 0 : 1,
      duration: animationDuration,
      useNativeDriver: false,
    }).start();

    setIsCollapsed(newState);
    onToggle?.(!newState);
  };

  const menuContainerStyle: ViewStyle = {
    overflow: 'hidden',
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    ...menuStyle,
  };

  const animatedStyle = {
    opacity: animatedHeight,
    transform: [
      {
        scaleY: animatedHeight,
      },
    ],
  };

  return (
    <View style={styles.container}>
      {position === 'above' && !isCollapsed && (
        <Animated.View style={[menuContainerStyle, animatedStyle, styles.menuAbove]}>
          {children}
        </Animated.View>
      )}

      <TouchableOpacity
        style={[styles.trigger, triggerStyle]}
        onPress={toggleMenu}
        activeOpacity={0.7}
      >
        {trigger}
      </TouchableOpacity>

      {position === 'below' && !isCollapsed && (
        <Animated.View style={[menuContainerStyle, animatedStyle, styles.menuBelow]}>
          {children}
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Container for both trigger and menu
  },
  trigger: {
    // Trigger button container
  },
  menuAbove: {
    marginBottom: 8,
  },
  menuBelow: {
    marginTop: 8,
  },
}); 