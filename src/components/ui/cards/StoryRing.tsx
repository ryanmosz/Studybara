/**
 * @file StoryRing.tsx - Instagram-style story ring
 * @description Circular story preview with gradient ring
 */

import React from 'react';
import { 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../../hooks/useTheme';

interface StoryRingProps {
  /** User avatar URL or icon */
  avatar?: string;
  /** User name */
  name: string;
  /** Whether story has been viewed */
  viewed?: boolean;
  /** Show "Your Story" label */
  isOwnStory?: boolean;
  /** Show add button instead of avatar */
  isAddButton?: boolean;
  /** Ring size */
  size?: 'small' | 'medium' | 'large';
  /** Press handler */
  onPress?: () => void;
  /** Additional container styles */
  style?: ViewStyle;
}

/**
 * Instagram-style story ring component
 * @param {StoryRingProps} props - Component props
 * @returns {JSX.Element} Story ring
 */
export const StoryRing: React.FC<StoryRingProps> = ({
  avatar,
  name,
  viewed = false,
  isOwnStory = false,
  isAddButton = false,
  size = 'medium',
  onPress,
  style,
}) => {
  const { theme } = useTheme();

  const getSizeValue = () => {
    switch (size) {
      case 'small': return 56;
      case 'large': return 80;
      default: return 68;
    }
  };

  const ringSize = getSizeValue();
  const imageSize = ringSize - 8;

  const renderContent = () => {
    if (isAddButton) {
      return (
        <View 
          style={[
            styles.addButton, 
            { 
              width: imageSize, 
              height: imageSize,
              backgroundColor: theme.colors.primary,
            }
          ]}
        >
          <Text style={[styles.addText, { color: theme.colors.background }]}>
            +
          </Text>
        </View>
      );
    }

    if (avatar) {
      return (
        <Image 
          source={{ uri: avatar }} 
          style={[
            styles.avatar,
            { width: imageSize, height: imageSize }
          ]}
        />
      );
    }

    // Default avatar with initial
    const initial = name.charAt(0).toUpperCase();
    return (
      <View 
        style={[
          styles.defaultAvatar,
          { 
            width: imageSize, 
            height: imageSize,
            backgroundColor: theme.colors.primary,
          }
        ]}
      >
        <Text style={[styles.initial, { color: theme.colors.background }]}>
          {initial}
        </Text>
      </View>
    );
  };

  const ringColors = viewed 
    ? [theme.colors.cardBorder, theme.colors.cardBorder]
    : ['#FF206E', '#FBFF12', '#41EAD4'];

  return (
    <TouchableOpacity 
      style={[styles.container, style]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={{ width: ringSize, height: ringSize }}>
        <LinearGradient
          colors={ringColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.ring,
            { 
              width: ringSize, 
              height: ringSize,
              opacity: viewed ? 0.5 : 1,
            }
          ]}
        >
          <View style={styles.innerRing}>
            {renderContent()}
          </View>
        </LinearGradient>
      </View>
      
      <Text 
        style={[
          styles.name, 
          { color: theme.colors.text },
          size === 'small' && styles.smallName
        ]}
        numberOfLines={1}
      >
        {isOwnStory ? 'Your Story' : name}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginHorizontal: 8,
  },
  ring: {
    borderRadius: 999,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerRing: {
    borderRadius: 999,
    padding: 2,
    backgroundColor: '#000',
  },
  avatar: {
    borderRadius: 999,
  },
  defaultAvatar: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontSize: 24,
    fontWeight: '600',
  },
  addButton: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    fontSize: 32,
    fontWeight: '300',
  },
  name: {
    marginTop: 4,
    fontSize: 12,
    textAlign: 'center',
    width: 68,
  },
  smallName: {
    fontSize: 10,
    width: 56,
  },
}); 