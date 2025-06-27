/**
 * @file PhotoPreview.tsx
 * @description Photo preview screen with retake/confirm buttons
 * @module components/camera
 */

import React from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  Text,
  Dimensions,
  SafeAreaView,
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
}) => {
  const { theme, mode } = useTheme();

  const handleConfirm = () => {
    onConfirm(photoUri);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Photo Display */}
      <View style={styles.photoContainer}>
        <Image 
          source={{ uri: photoUri }} 
          style={styles.photo}
          resizeMode="contain"
        />
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        {/* Action buttons */}
        <View style={styles.buttonsRow}>
          {/* Retake button */}
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: theme.colors.error }]}
            onPress={onRetake}
          >
            <MaterialIcons name="refresh" size={24} color="#FFFFFF" />
            <Text style={styles.buttonText}>Retake</Text>
          </TouchableOpacity>

          {/* Confirm button */}
          <TouchableOpacity 
            style={[
              styles.actionButton, 
              styles.confirmButton,
              { backgroundColor: mode === 'study' ? theme.colors.primary : theme.colors.secondary }
            ]}
            onPress={handleConfirm}
          >
            <MaterialIcons name="check" size={24} color="#FFFFFF" />
            <Text style={styles.buttonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  photoContainer: {
    flex: 1,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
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
}); 