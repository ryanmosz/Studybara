/**
 * @file CameraView.tsx
 * @description Main camera preview component for StudySnap. Uses Expo SDK 53 non-deprecated APIs and themed UI.
 * @module components/camera
 */

import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
  Linking,
  SafeAreaView,
  StyleProp,
  ViewStyle,
  ActivityIndicator,
} from 'react-native';
import { CameraView as ExpoCamera } from 'expo-camera';
import { MaterialIcons } from '@expo/vector-icons';

import { useCamera } from '../../hooks/useCamera';
import { useTheme } from '../../hooks/useTheme';

/**
 * Camera facing type
 */
type CameraFacing = 'back' | 'front';

/**
 * Props accepted by {@link CameraView}.
 */
export interface CameraViewProps {
  /** Optional callback invoked when the underlying Camera reference mounts and is ready. */
  onCameraReady?: () => void;
  /** Callback invoked when a photo is captured successfully */
  onPhotoCaptured?: (photoUri: string) => void;
  /** Additional style overrides for the root container. */
  style?: StyleProp<ViewStyle>;
}

/**
 * Primary camera preview component. Handles:
 * – Permission gating via {@link useCamera}
 * – Front/back camera toggle
 * – Themed styling
 * – Photo capture functionality
 * – Basic error states
 */
export const CameraView: React.FC<CameraViewProps> = ({ onCameraReady, onPhotoCaptured, style }) => {
  const cameraRef = useRef<ExpoCamera | null>(null);
  const { status, isGranted, requestPermission } = useCamera();
  const { theme, mode } = useTheme();

  const [cameraFacing, setCameraFacing] = useState<CameraFacing>('back');
  const [isCapturing, setIsCapturing] = useState(false);

  const toggleCameraType = useCallback(() => {
    setCameraFacing((prev) => (prev === 'back' ? 'front' : 'back'));
  }, []);

  /**
   * Captures a photo using the camera
   */
  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || isCapturing) return;

    console.log('CameraView: Starting photo capture...');
    setIsCapturing(true);

    try {
      // SDK 53 uses takePictureAsync method
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        exif: false,
      });

      console.log('CameraView: Photo captured successfully:', photo.uri);
      
      // Notify parent component of captured photo
      onPhotoCaptured?.(photo.uri);
    } catch (error) {
      console.error('CameraView: Failed to capture photo:', error);
      // In production, show user-friendly error message
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, onPhotoCaptured]);

  /* -------------------------------------------------------------------------- */
  /*                               Render states                                */
  /* -------------------------------------------------------------------------- */
  
  // Debug logging
  console.log('CameraView render - Permission status:', status, 'isGranted:', isGranted);
  
  if (!isGranted) {
    // Permission not granted – provide minimal UI to request or direct to Settings
    const handleRequestPermission = async () => {
      console.log('Permission button clicked - requesting permission...');
      try {
        const granted = await requestPermission();
        console.log('Permission request result:', granted);
      } catch (error) {
        console.error('Permission request error:', error);
      }
    };
    
    return (
      <SafeAreaView style={[styles.permissionContainer, { backgroundColor: theme.colors.background }, style]}>        
        <Text style={[styles.permissionText, { color: theme.colors.text }]}>Camera access is required to take photos.</Text>
        <TouchableOpacity 
          style={[styles.permissionButton, { backgroundColor: theme.colors.primary }]} 
          onPress={handleRequestPermission}
        >
          <Text style={[styles.permissionButtonText, { color: theme.colors.background }]}>Grant Permission</Text>
        </TouchableOpacity>
        {status === 'denied' && Platform.OS === 'ios' && (
          <TouchableOpacity
            style={[styles.permissionButton, { backgroundColor: theme.colors.accent, marginTop: 8 }]}
            onPress={() => Linking.openSettings()}
          >
            <Text style={[styles.permissionButtonText, { color: theme.colors.background }]}>Open Settings</Text>
          </TouchableOpacity>
        )}
      </SafeAreaView>
    );
  }

  /* --------------------------------- Granted -------------------------------- */
  return (
    <View style={[styles.container, style]}>      
      <ExpoCamera
        style={StyleSheet.absoluteFill}
        facing={cameraFacing}
        ref={(ref) => {
          cameraRef.current = ref;
          if (ref && onCameraReady) onCameraReady();
        }}
      />
      
      {/* Camera controls overlay - outside of CameraView */}
      <View style={styles.controlsContainer}>
        {/* Flip button */}
        <TouchableOpacity 
          style={[styles.flipButton, { backgroundColor: theme.colors.accent }]} 
          onPress={toggleCameraType}
          disabled={isCapturing}
        >
          <MaterialIcons
            name="flip-camera-ios"
            size={28}
            color={theme.colors.background}
          />
        </TouchableOpacity>
        
        {/* Capture button */}
        <TouchableOpacity 
          style={[
            styles.captureButton, 
            { 
              backgroundColor: mode === 'study' ? theme.colors.primary : theme.colors.secondary,
              borderColor: mode === 'study' ? theme.colors.primary : theme.colors.secondary,
            }
          ]} 
          onPress={handleCapture}
          disabled={isCapturing}
          activeOpacity={0.7}
        >
          {isCapturing ? (
            <ActivityIndicator size="large" color={theme.colors.background} />
          ) : (
            <View style={[
              styles.captureButtonInner,
              { backgroundColor: theme.colors.background }
            ]} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    position: 'relative',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 50,
    alignItems: 'center',
  },
  flipButton: {
    position: 'absolute',
    bottom: 42,
    right: 24,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  permissionButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 