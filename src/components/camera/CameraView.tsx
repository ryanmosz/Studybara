/**
 * @file CameraView.tsx
 * @description Main camera preview component for Studybara. Uses Expo SDK 53 non-deprecated APIs and themed UI.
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
import Slider from '@react-native-community/slider';
import { CameraView as ExpoCamera, FlashMode } from 'expo-camera';
import { MaterialIcons } from '@expo/vector-icons';

import { useCamera } from '../../hooks/useCamera';
import { useTheme } from '../../hooks/useTheme';
import { ModeToggle } from './ModeToggle';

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
  const { status, mediaLibraryStatus, isGranted, isDenied, isLoading, requestPermission } = useCamera();
  const { theme, mode } = useTheme();

  const [cameraFacing, setCameraFacing] = useState<CameraFacing>('back');
  const [isCapturing, setIsCapturing] = useState(false);
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [zoomLevel, setZoomLevel] = useState(0);
  const [showControls, setShowControls] = useState(false);

  const toggleCameraType = useCallback(() => {
    setCameraFacing((prev) => (prev === 'back' ? 'front' : 'back'));
  }, []);
  
  const toggleFlashMode = useCallback(() => {
    setFlashMode((prev) => {
      switch (prev) {
        case 'off': return 'on';
        case 'on': return 'auto';
        case 'auto': return 'off';
        default: return 'off';
      }
    });
  }, []);
  
  const getFlashIcon = () => {
    switch (flashMode) {
      case 'off': return 'flash-off';
      case 'on': return 'flash-on';
      case 'auto': return 'flash-auto';
      default: return 'flash-off';
    }
  };
  
  const toggleControls = useCallback(() => {
    setShowControls((prev) => !prev);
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
  console.log('CameraView render - Permission status:', status, 'isGranted:', isGranted, 'isLoading:', isLoading);
  
  // Don't show anything while permissions are loading
  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: 'black' }, style]}>
        <ActivityIndicator size="large" color={theme.colors.accent} />
      </View>
    );
  }
  
  if (!isGranted) {
    // Permission not granted – provide minimal UI to request or direct to Settings
    const handleRequestPermission = async () => {
      console.log('Permission button clicked - requesting permissions...');
      console.log('Current camera status before request:', status);
      console.log('Current media library status before request:', mediaLibraryStatus);
      try {
        const granted = await requestPermission();
        console.log('Permission request result:', granted);
        console.log('New camera status after request:', status);
        console.log('New media library status after request:', mediaLibraryStatus);
      } catch (error) {
        console.error('Permission request error:', error);
      }
    };
    
    return (
      <SafeAreaView style={[styles.permissionContainer, { backgroundColor: theme.colors.background }, style]}>        
        <Text style={[styles.permissionText, { color: theme.colors.text }]}>
          Camera and photo library access are required to take and save photos.
        </Text>
        
        {/* Show Open Settings as primary action when either permission is denied */}
        {isDenied ? (
          <>
            <TouchableOpacity
              style={[styles.permissionButton, { backgroundColor: theme.colors.accent }]}
              onPress={() => {
                console.log('Opening iOS Settings...');
                Linking.openSettings();
              }}
            >
              <Text style={[styles.permissionButtonText, { color: theme.colors.background }]}>
                Open Settings to Enable Access
              </Text>
            </TouchableOpacity>
            
            <Text style={[styles.permissionText, { color: theme.colors.info, fontSize: 12, marginTop: 16, paddingHorizontal: 40, textAlign: 'center' }]}>
              Note: You may need to restart the app after granting permissions in Expo Go
            </Text>
          </>
        ) : (
          <>
            <TouchableOpacity 
              style={[styles.permissionButton, { backgroundColor: theme.colors.accent }]} 
              onPress={handleRequestPermission}
            >
              <Text style={[styles.permissionButtonText, { color: theme.colors.background }]}>
                Grant Camera & Photo Access
              </Text>
            </TouchableOpacity>
            
            {/* Expo Go workaround - sometimes permissions are already granted but not detected */}
            {(status === 'undetermined' || mediaLibraryStatus === 'undetermined') && (
              <TouchableOpacity
                style={[styles.permissionButton, { backgroundColor: theme.colors.info, marginTop: 8 }]}
                onPress={() => {
                  console.log('Forcing permission check...');
                  // Force a re-render by requesting again
                  requestPermission();
                }}
              >
                <Text style={[styles.permissionButtonText, { color: theme.colors.background }]}>
                  Check Permission Status
                </Text>
              </TouchableOpacity>
            )}
          </>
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
        flash={flashMode}
        zoom={zoomLevel}
        ref={(ref) => {
          cameraRef.current = ref;
          if (ref && onCameraReady) onCameraReady();
        }}
      />
      
      {/* Bottom controls */}
      <View style={styles.bottomContainer}>
        {/* Controls toggle button - left side */}
        <TouchableOpacity 
          style={[styles.controlsToggle, { backgroundColor: theme.colors.accent }]} 
          onPress={toggleControls}
          disabled={isCapturing}
        >
          <MaterialIcons
            name={showControls ? "close" : "tune"}
            size={28}
            color={theme.colors.background}
          />
        </TouchableOpacity>
        
        {/* Capture button - center */}
        <TouchableOpacity 
          style={[
            styles.captureButton, 
            { 
              backgroundColor: 'transparent',
              borderColor: mode === 'study' ? theme.colors.accent : '#FFFC00',
              borderWidth: 6,
            }
          ]} 
          onPress={handleCapture}
          disabled={isCapturing}
          activeOpacity={0.7}
        >
          {isCapturing ? (
            <ActivityIndicator size="large" color={mode === 'study' ? theme.colors.accent : '#FFFC00'} />
          ) : (
            <View style={[
              styles.captureButtonInner,
              { backgroundColor: mode === 'study' ? theme.colors.accent : '#FFFC00' }
            ]} />
          )}
        </TouchableOpacity>
        
        {/* Spacer for balance */}
        <View style={styles.spacer} />
      </View>
      
      {/* Expanded controls menu */}
      {showControls && (
        <View style={styles.expandedControlsContainer}>
          <View style={[styles.expandedControls, { backgroundColor: theme.colors.background + 'E6' }]}>
            
            {/* Mode toggle */}
            <View style={styles.controlItem}>
              <ModeToggle 
                style={{ width: 140, height: 32 }}
                disabled={isCapturing}
              />
            </View>
            
            {/* Flash control */}
            <TouchableOpacity 
              style={styles.controlItem} 
              onPress={toggleFlashMode}
              disabled={isCapturing}
            >
              <MaterialIcons
                name={getFlashIcon()}
                size={24}
                color={theme.colors.text}
              />
              <Text style={[styles.controlLabel, { color: theme.colors.text }]}>
                {flashMode.charAt(0).toUpperCase() + flashMode.slice(1)}
              </Text>
            </TouchableOpacity>
            
            {/* Camera flip */}
            <TouchableOpacity 
              style={styles.controlItem} 
              onPress={toggleCameraType}
              disabled={isCapturing}
            >
              <MaterialIcons
                name="flip-camera-ios"
                size={24}
                color={theme.colors.text}
              />
              <Text style={[styles.controlLabel, { color: theme.colors.text }]}>
                Flip
              </Text>
            </TouchableOpacity>
            
            {/* Zoom control */}
            <View style={styles.zoomControlItem}>
              <View style={styles.zoomHeader}>
                <MaterialIcons name="zoom-in" size={24} color={theme.colors.text} />
                <Text style={[styles.controlLabel, { color: theme.colors.text }]}>
                  Zoom {(zoomLevel * 100).toFixed(0)}%
                </Text>
              </View>
              <Slider
                style={styles.zoomSlider}
                value={zoomLevel}
                onValueChange={setZoomLevel}
                minimumValue={0}
                maximumValue={1}
                minimumTrackTintColor={theme.colors.accent}
                maximumTrackTintColor={theme.colors.placeholder}
                thumbTintColor={theme.colors.accent}
              />
            </View>
          </View>
        </View>
      )}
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
  bottomContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  expandedControlsContainer: {
    position: 'absolute',
    bottom: 120,
    left: 20,
  },
  expandedControls: {
    borderRadius: 20,
    padding: 16,
    minWidth: 160,
    gap: 16,
  },
  spacer: {
    width: 56,
  },
  controlItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  controlLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  zoomControlItem: {
    gap: 8,
  },
  zoomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  zoomSlider: {
    width: 140,
    height: 40,
  },
  controlsToggle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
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