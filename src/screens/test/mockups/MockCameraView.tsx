/**
 * @file MockCameraView.tsx - Camera screen mockup
 * @description Visual mockup of the main camera interface
 */

import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView as ExpoCamera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import Slider from '@react-native-community/slider';
import { MaterialIcons } from '@expo/vector-icons';
import { ModeToggle } from '../../../components/camera/ModeToggle';
import { useCamera } from '../../../hooks/useCamera';
import { dayTheme, nightTheme } from '../../../constants/themes';

interface MockCameraViewProps {
  mode: 'day' | 'night';
  onModeToggle: () => void;
  onNavigateLeft: () => void;
  onNavigateRight: () => void;
  onExit?: () => void;
  onLogout?: () => void;
  isInTestMode?: boolean; // Add prop to determine context
}

export const MockCameraView = ({ mode, onModeToggle, onNavigateLeft, onNavigateRight, onExit, onLogout, isInTestMode = false }: MockCameraViewProps) => {
  const [showControls, setShowControls] = useState(false);
  const [showCameraSubmenu, setShowCameraSubmenu] = useState(false);
  const [flashMode, setFlashMode] = useState<'off' | 'on' | 'auto'>('off');
  const [zoomLevel, setZoomLevel] = useState(0);
  const [cameraFacing, setCameraFacing] = useState<'back' | 'front'>('back');
  const theme = mode === 'day' ? dayTheme : nightTheme;
  const cameraRef = useRef<ExpoCamera | null>(null);
  const { isGranted } = useCamera();
  
  const toggleFlashMode = () => {
    setFlashMode(prev => {
      switch (prev) {
        case 'off': return 'on';
        case 'on': return 'auto';
        case 'auto': return 'off';
        default: return 'off';
      }
    });
  };
  
  const toggleCameraFacing = () => {
    setCameraFacing(prev => prev === 'back' ? 'front' : 'back');
  };
  
  const getFlashIcon = () => {
    switch (flashMode) {
      case 'off': return 'flash-off';
      case 'on': return 'flash-on';
      case 'auto': return 'flash-auto';
      default: return 'flash-off';
    }
  };
  
  const openGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
    });
    
    if (!result.canceled && result.assets[0]) {
      console.log('Selected image:', result.assets[0].uri);
      // In a real app, this would handle the selected image
    }
  };
  
  return (
    <View style={styles.container}>
      {/* Camera View - fills entire screen */}
      {isGranted ? (
        <ExpoCamera
          style={StyleSheet.absoluteFill}
          facing={cameraFacing}
          flash={flashMode}
          zoom={zoomLevel}
          ref={cameraRef}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.cardBorder }]} />
      )}
      
      {/* Navigation Chevrons */}
      <TouchableOpacity 
        style={styles.leftArrow}
        onPress={onNavigateLeft}
      >
        <Text style={[styles.chevron, { color: '#FBFF12' }]}>‹</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.rightArrow}
        onPress={onNavigateRight}
      >
        <Text style={[styles.chevron, { color: '#00A8E8' }]}>›</Text>
      </TouchableOpacity>
      
      {/* Center Message */}
      <View style={styles.centerMessage}>
        <Text style={styles.helperText}>
          {mode === 'day' ? 'Point at your notes!' : 'Capture the moment!'}
        </Text>
      </View>
      
      {/* Camera submenu (when visible) */}
      {showCameraSubmenu && (
        <View style={styles.cameraSubmenuContainer}>
          <View style={[styles.cameraSubmenu, { backgroundColor: theme.colors.background + 'E6' }]}>
            <TouchableOpacity 
              style={styles.submenuHeader}
              onPress={() => setShowCameraSubmenu(false)}
            >
              <MaterialIcons name="arrow-back" size={24} color={theme.colors.text} />
            </TouchableOpacity>
            
            {/* Flash control */}
            <TouchableOpacity style={styles.controlItem} onPress={toggleFlashMode}>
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
            <TouchableOpacity style={styles.controlItem} onPress={toggleCameraFacing}>
              <MaterialIcons
                name="flip-camera-ios"
                size={24}
                color={theme.colors.text}
              />
              <Text style={[styles.controlLabel, { color: theme.colors.text }]}>
                {cameraFacing === 'back' ? 'Back' : 'Front'}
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
      
      {/* Expanded controls menu (when visible) */}
      {showControls && !showCameraSubmenu && (
        <View style={styles.expandedControlsContainer}>
          <View style={[styles.expandedControls, { backgroundColor: theme.colors.background + 'E6' }]}>
            
            {/* Mode toggle */}
            <View style={styles.controlItem}>
              <ModeToggle 
                style={{ width: 140, height: 32 }}
                onModeChange={onModeToggle}
              />
            </View>
            
            {/* Camera submenu button */}
            <TouchableOpacity 
              style={styles.controlItem} 
              onPress={() => setShowCameraSubmenu(true)}
            >
              <MaterialIcons
                name="camera"
                size={24}
                color={theme.colors.text}
              />
              <Text style={[styles.controlLabel, { color: theme.colors.text }]}>
                Camera
              </Text>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={theme.colors.text}
                style={{ marginLeft: 'auto' }}
              />
            </TouchableOpacity>
            
            {/* Gallery */}
            <TouchableOpacity style={styles.controlItem} onPress={openGallery}>
              <MaterialIcons
                name="photo-library"
                size={24}
                color={theme.colors.text}
              />
              <Text style={[styles.controlLabel, { color: theme.colors.text }]}>
                Gallery
              </Text>
            </TouchableOpacity>
            
            {/* Enter Test Mode button */}
            {onExit && (
              <TouchableOpacity style={styles.controlItem} onPress={onExit}>
                <MaterialIcons
                  name="science"
                  size={24}
                  color={theme.colors.text}
                />
                <Text style={[styles.controlLabel, { color: theme.colors.text }]}>
                  {isInTestMode ? 'Exit Test Mode' : 'Enter Test Mode'}
                </Text>
              </TouchableOpacity>
            )}
            
            {/* Log Out button */}
            {onLogout && (
              <TouchableOpacity style={styles.controlItem} onPress={onLogout}>
                <MaterialIcons
                  name="logout"
                  size={24}
                  color={theme.colors.text}
                />
                <Text style={[styles.controlLabel, { color: theme.colors.text }]}>
                  Log Out
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
      
      {/* Bottom controls */}
      <View style={styles.bottomControls}>
        {/* Controls toggle button - left side */}
        <TouchableOpacity 
          style={[styles.controlsToggle, { backgroundColor: theme.colors.accent }]} 
          onPress={() => {
            setShowControls(!showControls);
            if (showCameraSubmenu) setShowCameraSubmenu(false);
          }}
        >
          <MaterialIcons
            name={(showControls || showCameraSubmenu) ? "close" : "tune"}
            size={28}
            color={theme.colors.background}
          />
        </TouchableOpacity>
        
        {/* Capture button - center (EXACT SAME AS CAMERA TEST) */}
        <TouchableOpacity 
          style={[
            styles.captureButton, 
            { 
              backgroundColor: 'transparent',
              borderColor: mode === 'day' ? theme.colors.accent : '#FFFC00',
              borderWidth: 6,
            }
          ]} 
          onPress={() => console.log('Capture')}
        >
          <View style={[
            styles.captureButtonInner,
            { backgroundColor: mode === 'day' ? theme.colors.accent : '#FFFC00' }
          ]} />
        </TouchableOpacity>
        
        {/* Spacer for balance */}
        <View style={styles.spacer} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  leftArrow: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  rightArrow: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  chevron: {
    fontSize: 40,
    fontWeight: '600',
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
  cameraSubmenuContainer: {
    position: 'absolute',
    bottom: 120,
    left: 20,
  },
  cameraSubmenu: {
    borderRadius: 20,
    padding: 16,
    minWidth: 180,
    gap: 16,
  },
  submenuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  submenuTitle: {
    fontSize: 16,
    fontWeight: '600',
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
  bottomControls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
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
  spacer: {
    width: 56,
  },
}); 