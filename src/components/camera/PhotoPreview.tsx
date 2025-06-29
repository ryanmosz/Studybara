/**
 * @file PhotoPreview.tsx
 * @description Photo preview screen with retake/confirm buttons
 * @module components/camera
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  Text,
  Dimensions,
  Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

/**
 * Props for PhotoPreview component
 */
export interface PhotoPreviewProps {
  /** URI of the captured photo */
  photoUri: string;
  /** Callback when user wants to retake the photo */
  onRetake: () => void;
  /** Callback when user confirms the photo */
  onConfirm: (photoUri: string) => void;
  /** Whether buttons are disabled (e.g., during save) */
  disabled?: boolean;
}

/**
 * Photo preview component with retake/confirm actions
 * @param {PhotoPreviewProps} props - Component props
 * @returns {React.ReactElement} Photo preview component
 */
export const PhotoPreview: React.FC<PhotoPreviewProps> = ({
  photoUri,
  onRetake,
  onConfirm,
  disabled = false,
}) => {
  const { theme, mode } = useTheme();
  const [imageLoaded, setImageLoaded] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Preload the image
    Image.prefetch(photoUri).then(() => {
      setImageLoaded(true);
      // Fade in the preview
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  }, [photoUri]);

  const handleConfirm = () => {
    if (!disabled) {
      onConfirm(photoUri);
    }
  };

  const handleRetake = () => {
    if (!disabled) {
      onRetake();
    }
  };

  return (
    <View style={styles.container}>
      {/* Keep camera view visible until image loads to prevent black flash */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}>
        {/* Photo Display - full screen to match camera view */}
        <Image 
          source={{ uri: photoUri }} 
          style={styles.photo}
          resizeMode="cover"
          onLoadEnd={() => setImageLoaded(true)}
        />

        {/* Controls overlay - only show after image loads */}
        {imageLoaded && (
          <View style={styles.controlsOverlay}>
            {/* Action buttons */}
            <View style={styles.buttonsRow}>
              {/* Retake button */}
              <TouchableOpacity 
                style={[
                  styles.actionButton, 
                  { backgroundColor: theme.colors.error },
                  disabled && styles.disabledButton
                ]}
                onPress={handleRetake}
                disabled={disabled}
              >
                <MaterialIcons name="refresh" size={24} color="#FFFFFF" />
                <Text style={styles.buttonText}>Retake</Text>
              </TouchableOpacity>

              {/* Confirm button */}
              <TouchableOpacity 
                style={[
                  styles.actionButton, 
                  styles.confirmButton,
                  { backgroundColor: mode === 'day' ? theme.colors.primary : theme.colors.secondary },
                  disabled && styles.disabledButton
                ]}
                onPress={handleConfirm}
                disabled={disabled}
              >
                <MaterialIcons name="check" size={24} color="#FFFFFF" />
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent', // Changed from black to transparent
  },
  photo: {
    width: screenWidth,
    height: screenHeight,
  },
  controlsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 50,
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
  },
  confirmButton: {
    minWidth: 120,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
}); 