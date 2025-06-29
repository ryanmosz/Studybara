/**
 * @file CameraScreen.tsx - Main camera screen for Studybara
 * @description Full-featured camera interface with group selection and capture functionality
 */

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Animated, Image } from 'react-native';
import { CameraView as ExpoCamera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import Slider from '@react-native-community/slider';
import { MaterialIcons } from '@expo/vector-icons';
import { ModeToggle } from '../../components/camera/ModeToggle';
import { PhotoPreview } from '../../components/camera/PhotoPreview';
import { useCamera } from '../../hooks/useCamera';
import { dayTheme, nightTheme } from '../../constants/themes';

interface CameraScreenProps {
  mode: 'day' | 'night';
  onModeToggle: () => void;
  onNavigateLeft: () => void;
  onNavigateRight: () => void;
  onExit?: () => void;
  onLogout?: () => void;
  isInTestMode?: boolean;
}

export const CameraScreen = ({ mode, onModeToggle, onNavigateLeft, onNavigateRight, onExit, onLogout, isInTestMode = false }: CameraScreenProps) => {
  const [showControls, setShowControls] = useState(false);
  const [showCameraSubmenu, setShowCameraSubmenu] = useState(false);
  const [showGroupsSubmenu, setShowGroupsSubmenu] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [showSendingOverlay, setShowSendingOverlay] = useState(false);
  const [flashMode, setFlashMode] = useState<'off' | 'on' | 'auto'>('off');
  const [zoomLevel, setZoomLevel] = useState(0);
  const [cameraFacing, setCameraFacing] = useState<'back' | 'front'>('back');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const theme = mode === 'day' ? dayTheme : nightTheme;
  const cameraRef = useRef<ExpoCamera | null>(null);
  const { isGranted } = useCamera();
  
  // Animation values for shutter effect
  const shutterAnimation = useRef(new Animated.Value(0)).current;
  const sendingOpacity = useRef(new Animated.Value(0)).current;
  
  // Mock groups data for now
  const mockGroups = [
    { id: '1', name: 'CS61A Study Group', memberCount: 12 },
    { id: '2', name: 'Physics 7A', memberCount: 8 },
    { id: '3', name: 'Math 1B Help', memberCount: 15 },
    { id: '4', name: 'Chem Lab Partners', memberCount: 4 },
  ];
  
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
  
  // Shutter animation effect
  const playShutterAnimation = () => {
    Animated.sequence([
      Animated.timing(shutterAnimation, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shutterAnimation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };
  
  // Handle photo capture
  const handleCapture = async () => {
    if (!cameraRef.current || isCapturing) return;

    console.log('CameraScreen: Starting photo capture...');
    setIsCapturing(true);
    
    // Play shutter animation
    playShutterAnimation();

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        exif: false,
      });

      console.log('CameraScreen: Photo captured successfully:', photo.uri);
      
      // Preload the image before showing preview
      Image.prefetch(photo.uri).then(() => {
        // Small delay to let shutter animation complete smoothly
        setTimeout(() => {
          setCapturedPhoto(photo.uri);
        }, 350);
      });
    } catch (error) {
      console.error('CameraScreen: Failed to capture photo:', error);
      setIsCapturing(false);
    } finally {
      setTimeout(() => setIsCapturing(false), 300);
    }
  };
  
  // Handle retake - smooth transition
  const handleRetake = () => {
    // Keep camera ready to prevent re-initialization
    setCapturedPhoto(null);
  };
  
  // Handle confirm - saves to camera roll with loading state or sends to group
  const handleConfirm = async (photoUri: string, caption?: string) => {
    console.log('Photo confirmed:', photoUri, 'Caption:', caption);
    setIsSaving(true);
    
    if (selectedGroup) {
      // Send to group (mock for now)
      const groupName = mockGroups.find(g => g.id === selectedGroup)?.name;
      console.log(`Sending photo to ${groupName} with caption: ${caption}`);
      
      // Show sending overlay
      setShowSendingOverlay(true);
      Animated.timing(sendingOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      
      // Simulate sending delay
      setTimeout(() => {
        setCapturedPhoto(null);
        setIsSaving(false);
        
        // Hide overlay after a bit
        setTimeout(() => {
          Animated.timing(sendingOpacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }).start(() => {
            setShowSendingOverlay(false);
          });
        }, 1200);
      }, 1000);
    } else {
      // Save to gallery
      try {
        const asset = await MediaLibrary.createAssetAsync(photoUri);
        console.log('Photo saved to gallery:', asset.uri);
        
        // Smooth transition back to camera
        setTimeout(() => {
          setCapturedPhoto(null);
          setIsSaving(false);
        }, 100);
      } catch (error) {
        console.error('Failed to save photo:', error);
        setIsSaving(false);
        // Show error but still go back to camera
        setTimeout(() => {
          setCapturedPhoto(null);
        }, 100);
      }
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
  
  // Handle group selection
  const handleGroupSelect = (groupId: string, groupName: string) => {
    setSelectedGroup(groupId);
    
    // Show overlay and auto-close menu after 1 second
    setTimeout(() => {
      setShowGroupsSubmenu(false);
      setShowControls(false);
      
      // Show sending overlay
      setShowSendingOverlay(true);
      Animated.timing(sendingOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      
      // Hide overlay after 2-3 seconds
      setTimeout(() => {
        Animated.timing(sendingOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          setShowSendingOverlay(false);
        });
      }, 1500);
    }, 1000);
  };
  
  return (
    <View style={styles.container}>
      {/* Camera View - always mounted */}
      <View style={StyleSheet.absoluteFill}>
        {isGranted ? (
          <ExpoCamera
            style={StyleSheet.absoluteFill}
            facing={cameraFacing}
            flash={flashMode}
            zoom={zoomLevel}
            ref={cameraRef}
            onCameraReady={() => setIsCameraReady(true)}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.cardBorder }]} />
        )}
      </View>
      
      {/* Photo Preview overlay - show on top when we have a photo */}
      {capturedPhoto && (
        <View style={StyleSheet.absoluteFill}>
          <PhotoPreview
            photoUri={capturedPhoto}
            onRetake={handleRetake}
            onConfirm={handleConfirm}
            disabled={isSaving}
            selectedGroupId={selectedGroup}
            selectedGroupName={mockGroups.find(g => g.id === selectedGroup)?.name}
          />
          {/* Loading overlay while saving */}
          {isSaving && (
            <View style={styles.loadingOverlay}>
              <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={[styles.loadingText, { color: theme.colors.text }]}>
                  {selectedGroup ? 'Sending...' : 'Saving to gallery...'}
                </Text>
              </View>
            </View>
          )}
        </View>
      )}
      
      {/* Shutter animation overlay */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: 'black',
            opacity: shutterAnimation,
            pointerEvents: 'none',
          },
        ]}
      />
      
      {/* Only show UI controls when not in preview mode */}
      {!capturedPhoto && (
        <>
          {/* Sending overlay */}
          {showSendingOverlay && (
            <Animated.View
              style={[
                styles.sendingOverlay,
                {
                  opacity: sendingOpacity,
                }
              ]}
              pointerEvents="none"
            >
              <View style={[styles.sendingContainer, { backgroundColor: theme.colors.background }]}>
                <MaterialIcons name="send" size={24} color={theme.colors.accent} />
                <Text style={[styles.sendingText, { color: theme.colors.text }]}>
                  Sending to {mockGroups.find(g => g.id === selectedGroup)?.name}
                </Text>
              </View>
            </Animated.View>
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
          
          {/* Groups submenu (when visible) */}
          {showGroupsSubmenu && (
            <View style={styles.groupsSubmenuContainer}>
              <View style={[styles.groupsSubmenu, { backgroundColor: theme.colors.background + 'E6' }]}>
                <TouchableOpacity 
                  style={styles.submenuHeader}
                  onPress={() => setShowGroupsSubmenu(false)}
                >
                  <MaterialIcons name="arrow-back" size={24} color={theme.colors.text} />
                  <Text style={[styles.submenuTitle, { color: theme.colors.text, marginLeft: 12 }]}>
                    Select Group
                  </Text>
                </TouchableOpacity>
                
                {/* Group list with radio buttons */}
                {mockGroups.map((group) => (
                  <TouchableOpacity
                    key={group.id}
                    style={[
                      styles.groupItem,
                      selectedGroup === group.id && { backgroundColor: theme.colors.accent + '20' }
                    ]}
                    onPress={() => handleGroupSelect(group.id, group.name)}
                  >
                    <View style={styles.radioButton}>
                      {selectedGroup === group.id && (
                        <View style={[styles.radioButtonDot, { backgroundColor: theme.colors.accent }]} />
                      )}
                    </View>
                    <View style={styles.groupInfo}>
                      <Text style={[styles.groupName, { color: theme.colors.text }]}>
                        {group.name}
                      </Text>
                      <Text style={[styles.groupMembers, { color: theme.colors.placeholder }]}>
                        {group.memberCount} members
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
          
          {/* Expanded controls menu (when visible) */}
          {showControls && !showCameraSubmenu && !showGroupsSubmenu && (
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
                
                {/* Groups submenu button - placeholder for now */}
                <TouchableOpacity 
                  style={styles.controlItem} 
                  onPress={() => setShowGroupsSubmenu(true)}
                >
                  <MaterialIcons
                    name="group"
                    size={24}
                    color={theme.colors.text}
                  />
                  <Text style={[styles.controlLabel, { color: theme.colors.text }]}>
                    Groups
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
                if (showGroupsSubmenu) setShowGroupsSubmenu(false);
              }}
            >
              <MaterialIcons
                name={(showControls || showCameraSubmenu || showGroupsSubmenu) ? "close" : "tune"}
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
                  borderColor: mode === 'day' ? theme.colors.accent : '#FFFC00',
                  borderWidth: 6,
                }
              ]} 
              onPress={handleCapture}
              disabled={isCapturing}
              activeOpacity={0.7}
            >
              <View style={[
                styles.captureButtonInner,
                { backgroundColor: mode === 'day' ? theme.colors.accent : '#FFFC00' }
              ]} />
            </TouchableOpacity>
            
            {/* Spacer for balance */}
            <View style={styles.spacer} />
          </View>
        </>
      )}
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
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  groupsSubmenuContainer: {
    position: 'absolute',
    bottom: 120,
    left: 20,
  },
  groupsSubmenu: {
    borderRadius: 20,
    padding: 16,
    minWidth: 180,
    gap: 16,
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#888',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 14,
    fontWeight: '600',
  },
  groupMembers: {
    fontSize: 12,
  },
  sendingOverlay: {
    position: 'absolute',
    bottom: 150,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  sendingContainer: {
    padding: 16,
    paddingHorizontal: 24,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sendingText: {
    fontSize: 14,
    fontWeight: '500',
  },
}); 