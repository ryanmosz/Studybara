/**
 * @file MessageCard.tsx - Dual-use message card
 * @description Card component for displaying study/social messages
 */

import React from 'react';
import { 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  ViewStyle,
  Dimensions,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MessageCardProps {
  /** Message mode */
  mode: 'study' | 'social';
  /** Thumbnail image URL */
  thumbnailUrl?: string;
  /** Preview text */
  previewText?: string;
  /** Sender/contributor name */
  author: string;
  /** Timestamp or expiry info */
  timeInfo: string;
  /** Show OCR badge for study mode */
  hasOCR?: boolean;
  /** Card press handler */
  onPress?: () => void;
  /** Additional container styles */
  style?: ViewStyle;
  /** Card width */
  width?: number;
}

/**
 * Dual-use message card for study and social content
 * @param {MessageCardProps} props - Component props
 * @returns {JSX.Element} Message card
 */
export const MessageCard: React.FC<MessageCardProps> = ({
  mode,
  thumbnailUrl,
  previewText,
  author,
  timeInfo,
  hasOCR = false,
  onPress,
  style,
  width = SCREEN_WIDTH - 32,
}) => {
  const { theme } = useTheme();

  const cardStyle: ViewStyle = {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    overflow: 'hidden',
    width,
    ...(theme.mode === 'dark' && {
      borderWidth: 1,
      borderColor: theme.colors.border,
    }),
    ...style,
  };

  const renderOCRBadge = () => {
    if (mode !== 'study' || !hasOCR) return null;

    return (
      <View style={[styles.ocrBadge, { backgroundColor: theme.colors.primary }]}>
        <Text style={[styles.ocrText, { color: theme.colors.background }]}>
          OCR
        </Text>
      </View>
    );
  };

  const renderTimeInfo = () => {
    const isExpiring = mode === 'social' && timeInfo.includes('left');
    const color = isExpiring ? theme.colors.destructive : theme.colors.textSecondary;

    return (
      <Text style={[styles.timeInfo, { color }]}>
        {timeInfo}
      </Text>
    );
  };

  return (
    <TouchableOpacity 
      style={cardStyle} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      {thumbnailUrl && (
        <View style={styles.thumbnailContainer}>
          <Image 
            source={{ uri: thumbnailUrl }} 
            style={styles.thumbnail}
            resizeMode="cover"
          />
          {renderOCRBadge()}
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <Text 
            style={[styles.author, { color: theme.colors.text }]}
            numberOfLines={1}
          >
            {mode === 'study' ? `📚 ${author}` : author}
          </Text>
          {renderTimeInfo()}
        </View>

        {previewText && (
          <Text 
            style={[styles.preview, { color: theme.colors.textSecondary }]}
            numberOfLines={2}
          >
            {previewText}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  thumbnailContainer: {
    position: 'relative',
    height: 200,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  ocrBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  ocrText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  author: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  timeInfo: {
    fontSize: 14,
    marginLeft: 8,
  },
  preview: {
    fontSize: 14,
    lineHeight: 20,
  },
}); 