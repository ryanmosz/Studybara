/**
 * @file PhotoThumbnail.tsx - Photo thumbnail component
 * @description Consistent photo preview with loading states
 */

import React, { useState } from 'react';
import { 
  View, 
  Image, 
  StyleSheet, 
  ViewStyle, 
  ActivityIndicator,
  TouchableOpacity,
  ImageStyle,
  Text,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface PhotoThumbnailProps {
  /** Image URI */
  uri: string;
  /** Thumbnail size */
  size?: 'small' | 'medium' | 'large' | 'full';
  /** Aspect ratio */
  aspectRatio?: number;
  /** Border radius */
  borderRadius?: number;
  /** Press handler */
  onPress?: () => void;
  /** Container style */
  style?: ViewStyle;
  /** Image style */
  imageStyle?: ImageStyle;
  /** Resize mode */
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
  /** Show loading spinner */
  showLoading?: boolean;
}

/**
 * Photo thumbnail component with loading state
 * @param {PhotoThumbnailProps} props - Component props
 * @returns {JSX.Element} Photo thumbnail
 */
export const PhotoThumbnail: React.FC<PhotoThumbnailProps> = ({
  uri,
  size = 'medium',
  aspectRatio = 1,
  borderRadius = 8,
  onPress,
  style,
  imageStyle,
  resizeMode = 'cover',
  showLoading = true,
}) => {
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const getSizeStyles = (): ViewStyle => {
    switch (size) {
      case 'small':
        return { width: 60, height: 60 };
      case 'large':
        return { width: 200, height: 200 };
      case 'full':
        return { width: '100%', aspectRatio };
      default:
        return { width: 120, height: 120 };
    }
  };

  const containerStyles: ViewStyle = {
    ...getSizeStyles(),
    borderRadius,
    overflow: 'hidden',
    backgroundColor: theme.colors.muted,
    ...style,
  };

  const imageStyles: ImageStyle = {
    width: '100%',
    height: '100%',
    ...imageStyle,
  };

  const content = (
    <>
      {showLoading && loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      )}
      
      {!error ? (
        <Image
          source={{ uri }}
          style={imageStyles}
          resizeMode={resizeMode}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setError(true);
          }}
        />
      ) : (
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: theme.colors.textSecondary }]}>
            📷
          </Text>
        </View>
      )}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity 
        style={containerStyles} 
        onPress={onPress}
        activeOpacity={0.8}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View style={containerStyles}>
      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  errorContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 32,
  },
}); 