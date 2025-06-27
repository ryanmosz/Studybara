/**
 * @file MockCameraView.tsx - Camera screen mockup
 * @description Visual mockup of the main camera interface
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { 
  SwipeIndicator, 
  MockCaptureButton, 
  IconButton,
  ModeToggle,
  PlaceholderImage
} from './MockupComponents';

interface MockCameraViewProps {
  mode: 'study' | 'social';
  onModeToggle: () => void;
}

export const MockCameraView = ({ mode, onModeToggle }: MockCameraViewProps) => {
  return (
    <View style={styles.container}>
      {/* Camera View Background */}
      <View style={styles.cameraView}>
        <PlaceholderImage aspectRatio="portrait" theme={mode} />
      </View>
      
      {/* Top Controls */}
      <View style={styles.topControls}>
        <IconButton icon="flash-outline" theme={mode} size={28} />
        <IconButton icon="camera-reverse-outline" theme={mode} size={28} />
      </View>
      
      {/* Swipe Indicators */}
      <SwipeIndicator direction="left" text="Social" theme={mode} />
      <SwipeIndicator direction="right" text="Classes" theme={mode} />
      
      {/* Center Message */}
      <View style={styles.centerMessage}>
        <Text style={styles.helperText}>
          {mode === 'study' ? 'Point at your notes!' : 'Capture the moment!'}
        </Text>
      </View>
      
      {/* Bottom Controls */}
      <View style={styles.bottomControls}>
        {/* Mode Toggle */}
        <ModeToggle mode={mode} onToggle={onModeToggle} />
        
        {/* Capture Button */}
        <View style={styles.captureContainer}>
          <MockCaptureButton theme={mode} />
        </View>
        
        {/* Recent Photo Thumbnail */}
        <View style={styles.recentPhoto}>
          <View style={styles.thumbnail}>
            <Text style={styles.thumbnailText}>📷</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraView: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  topControls: {
    position: 'absolute',
    top: 50,
    right: 16,
    flexDirection: 'row',
    gap: 16,
  },
  centerMessage: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  helperText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 50,
    alignItems: 'center',
  },
  captureContainer: {
    marginTop: 30,
    marginBottom: 20,
  },
  recentPhoto: {
    position: 'absolute',
    bottom: 60,
    left: 30,
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  thumbnailText: {
    fontSize: 20,
  },
}); 