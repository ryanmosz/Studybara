/**
 * @file CameraScreen.tsx - Main camera screen for Studybara
 * @description Full-featured camera interface with group selection and capture functionality
 */

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Animated, Image, Dimensions } from 'react-native';
import { CameraView as ExpoCamera, CameraType, FlashMode } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import Slider from '@react-native-community/slider';
import { MaterialIcons } from '@expo/vector-icons';
import { ModeToggle } from '../../components/camera/ModeToggle';
import { PhotoPreview } from '../../components/camera/PhotoPreview';
import { useCamera } from '../../hooks/useCamera';
import { dayTheme, nightTheme } from '../../constants/themes';
import { Toast } from '../../components/ui/Toast';
import { useTheme } from '../../hooks/useTheme';
import { sendPhotoMessage } from '../../services/messages';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../hooks/useAuth';

interface CameraScreenProps {
  mode: 'day' | 'night';
  onModeToggle: () => void;
  onNavigateLeft: () => void;
  onNavigateRight: () => void;
  onExit?: () => void;
  onLogout?: () => void;
  isInTestMode?: boolean;
  preselectedGroupId?: string;
  preselectedGroupName?: string;
  onPhotoSent?: () => void;
}

export const CameraScreen = ({ mode, onModeToggle, onNavigateLeft, onNavigateRight, onExit, onLogout, isInTestMode = false, preselectedGroupId, preselectedGroupName, onPhotoSent }: CameraScreenProps) => {
  const [showControls, setShowControls] = useState(false);
  const [showCameraSubmenu, setShowCameraSubmenu] = useState(false);
  const [showSendingOverlay, setShowSendingOverlay] = useState(false);
  const [flashMode, setFlashMode] = useState<'off' | 'on' | 'auto'>('off');
  const [zoomLevel, setZoomLevel] = useState(0);
  const [cameraFacing, setCameraFacing] = useState<'back' | 'front'>('back');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [capturedPhotoBase64, setCapturedPhotoBase64] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [sendingGroupName, setSendingGroupName] = useState<string>('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [isSending, setIsSending] = useState(false);
  const theme = mode === 'day' ? dayTheme : nightTheme;
  const cameraRef = useRef<ExpoCamera | null>(null);
  const { isGranted } = useCamera();
  const { user } = useAuth();
  const { theme: currentTheme } = useTheme();
  
  // Animation values for shutter effect
  const shutterAnimation = useRef(new Animated.Value(0)).current;
  const sendingOpacity = useRef(new Animated.Value(0)).current;
  
  // Mock groups data for now - MUST match IDs from GroupListScreen
  const mockGroups = [
    { id: '1', name: 'CS 101 Study Group', memberCount: 8 },
    { id: '2', name: 'John Doe', memberCount: 1 },
    { id: '3', name: 'Math 201 Group', memberCount: 5 },
    { id: '4', name: 'Sarah Wilson', memberCount: 1 },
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
        base64: true,  // Enable base64 to have it as backup
        exif: false,
      });

      console.log('CameraScreen: Photo captured successfully:', photo.uri);
      console.log('CameraScreen: Base64 data available:', !!photo.base64);
      console.log('CameraScreen: Base64 length:', photo.base64?.length || 0);
      
      // Store base64 data if available
      if (photo.base64) {
        setCapturedPhotoBase64(photo.base64);
        console.log('CameraScreen: Stored base64 data, length:', photo.base64.length);
      } else {
        console.warn('CameraScreen: No base64 data received from camera!');
      }
      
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
    setCapturedPhotoBase64(null);
  };
  
  // Handle confirm - saves to camera roll with loading state or sends to group
  const handleConfirm = async (photoUri: string, caption?: string, groupId?: string) => {
    console.log('PhotoPreview confirmed:', { photoUri, caption, groupId });
    
    if (groupId && caption !== undefined) {
      // Sending to a specific group with caption
      if (!user) {
        console.error('No authenticated user');
        setToastMessage('Please sign in to send photos');
        setToastType('error');
        setShowToast(true);
        return;
      }
      
      // Use real group names once we have real groups
      const groupName = preselectedGroupName || 'Group';
      
      console.log(`Sending to group ${groupId} (${groupName}): "${caption}"`);
      
      // Immediately hide the photo preview
      setCapturedPhoto(null);
      
      // Show sending overlay
      setSendingGroupName(groupName);
      setShowSendingOverlay(true);
      setIsSending(true);
      
      // Start animation
      Animated.timing(sendingOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
      
      try {
        // Convert local URI to blob for upload
        console.log('Converting photo URI to blob:', photoUri);
        console.log('Base64 data available:', !!capturedPhotoBase64);
        
        let blob: Blob;
        
        try {
          // First attempt: direct fetch (works in simulator)
          console.log('Attempting direct fetch...');
          const response = await fetch(photoUri);
          blob = await response.blob();
          console.log('Direct fetch successful, blob size:', blob.size);
          console.log('Blob type:', blob.type);
        } catch (fetchError) {
          console.log('Direct fetch failed, trying base64 method:', fetchError);
          
          // Second attempt: use stored base64 data if available
          if (capturedPhotoBase64) {
            console.log('Using base64 fallback, length:', capturedPhotoBase64.length);
            // Convert base64 to blob
            try {
              // React Native doesn't have atob, so we need to use a different approach
              // Create a data URL and fetch it
              const dataUrl = `data:image/jpeg;base64,${capturedPhotoBase64}`;
              const dataResponse = await fetch(dataUrl);
              blob = await dataResponse.blob();
              console.log('Base64 data URL conversion successful, blob size:', blob.size);
            } catch (base64Error) {
              console.error('Base64 conversion failed:', base64Error);
              throw new Error('Failed to convert base64 to blob');
            }
          } else {
            throw new Error('No base64 data available and fetch failed');
          }
        }
        
        // Generate file name
        const fileName = `${user.id}/${Date.now()}-photo.jpg`;
        
        // Verify blob is not empty
        if (!blob || blob.size === 0) {
          console.error('Created blob is empty!');
          console.log('Blob details:', { blob, size: blob?.size, type: blob?.type });
          
          // Try one more approach: FormData with the URI directly
          console.log('Trying FormData approach with URI...');
          const formData = new FormData();
          formData.append('file', {
            uri: photoUri,
            type: 'image/jpeg',
            name: 'photo.jpg',
          } as any);
          
          // Upload using FormData
          const session = await supabase.auth.getSession();
          const supabaseUrl = (supabase as any).supabaseUrl || 'https://hordiavathuwzaggjuwy.supabase.co';
          const uploadResponse = await fetch(
            `${supabaseUrl}/storage/v1/object/media/${fileName}`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${session.data.session?.access_token}`,
              },
              body: formData,
            }
          );
          
          if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            console.error('FormData upload failed:', uploadResponse.status, errorText);
            throw new Error('All upload methods failed');
          }
          
          console.log('FormData upload successful!');
          
          // Get public URL
          const { data: urlData } = supabase.storage
            .from('media')
            .getPublicUrl(fileName);
          
          const publicUrl = urlData.publicUrl;
          
          // Send the message
          const message = await sendPhotoMessage(groupId, publicUrl, caption);
          
          if (!message) {
            throw new Error('Failed to send message');
          }
          
          console.log('Photo message sent successfully (FormData):', message.id);
        } else {
          console.log('Final blob ready for upload, size:', blob.size, 'type:', blob.type);
          console.log('Uploading blob to Supabase, size:', blob.size);
          
          // Use raw fetch API instead of Supabase SDK for blob upload
          const session = await supabase.auth.getSession();
          const supabaseUrl = (supabase as any).supabaseUrl || 'https://hordiavathuwzaggjuwy.supabase.co';
          
          console.log('Using raw fetch API for upload...');
          const uploadResponse = await fetch(
            `${supabaseUrl}/storage/v1/object/media/${fileName}`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${session.data.session?.access_token}`,
                'Content-Type': 'image/jpeg',
              },
              body: blob,
            }
          );
          
          if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            console.error('Raw fetch upload failed:', uploadResponse.status, errorText);
            throw new Error(`Upload failed: ${uploadResponse.status}`);
          }
          
          console.log('Raw fetch upload successful!');
          
          // Get public URL
          const { data: urlData } = supabase.storage
            .from('media')
            .getPublicUrl(fileName);
          
          const publicUrl = urlData.publicUrl;
          
          // Send the message
          const message = await sendPhotoMessage(groupId, publicUrl, caption);
          
          if (!message) {
            throw new Error('Failed to send message');
          }
          
          console.log('Photo message sent successfully:', message.id);
        }
        
        // Success animation
        Animated.sequence([
          Animated.delay(800),
          Animated.timing(sendingOpacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setShowSendingOverlay(false);
          setIsSending(false);
          
          // Clear base64 data after successful send
          setCapturedPhotoBase64(null);
          
          // Show success toast
          setToastMessage(`Sent to ${groupName}!`);
          setToastType('success');
          setShowToast(true);
          
          // Call parent callback if provided
          if (onPhotoSent) {
            onPhotoSent();
          }
        });
        
      } catch (error) {
        console.error('Failed to send photo:', error);
        
        // Hide overlay
        Animated.timing(sendingOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start(() => {
          setShowSendingOverlay(false);
          setIsSending(false);
        });
        
        // Show error toast
        setToastMessage('Failed to send photo');
        setToastType('error');
        setShowToast(true);
        
        // Go back to preview so user can retry
        setCapturedPhoto(photoUri);
      }
      
    } else {
      // Just saving to gallery
      setIsSaving(true);
      
      try {
        // Save to device gallery
        const asset = await MediaLibrary.createAssetAsync(photoUri);
        console.log('Photo saved to gallery:', asset.uri);
        
        // Show success toast
        setToastMessage('Photo saved to gallery');
        setToastType('success');
        setShowToast(true);
        
        // Go back to camera view after a brief delay
        setTimeout(() => {
          setCapturedPhoto(null);
          setCapturedPhotoBase64(null);
          setIsSaving(false);
        }, 100);
      } catch (error) {
        console.error('Failed to save photo:', error);
        setIsSaving(false);
        
        // Show error toast
        setToastMessage('Failed to save photo');
        setToastType('error');
        setShowToast(true);
        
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
            key={capturedPhoto}
            photoUri={capturedPhoto}
            onRetake={handleRetake}
            onConfirm={handleConfirm}
            disabled={isSaving}
            preselectedGroupId={preselectedGroupId}
            preselectedGroupName={preselectedGroupName}
          />
          {/* Loading overlay while saving */}
          {isSaving && (
            <View style={styles.loadingOverlay}>
              <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={[styles.loadingText, { color: theme.colors.text }]}>
                  Saving...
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
          {/* Preselected group indicator - only show when camera is ready */}
          {preselectedGroupName && isCameraReady && (
            <View style={[styles.preselectedGroupBadge, { backgroundColor: theme.colors.accent }]}>
              <MaterialIcons name="send" size={16} color={mode === 'night' ? '#000000' : '#FFFFFF'} />
              <Text style={[styles.preselectedGroupText, { color: mode === 'night' ? '#000000' : '#FFFFFF' }]}>
                Sending to: {preselectedGroupName}
              </Text>
            </View>
          )}
          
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
                  Sending to {sendingGroupName}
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
          
          {/* Expanded controls menu (when visible) */}
          {showControls && !showCameraSubmenu && (
            <View style={styles.expandedControlsContainer}>
              <View style={[styles.expandedControls, { backgroundColor: theme.colors.background + 'E6' }]}>
                
                {/* Theme toggle - Updated label */}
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
      
      {/* Toast notification */}
      <Toast
        visible={showToast}
        message={toastMessage}
        onHide={() => setShowToast(false)}
        type={toastType}
        duration={2000}
        offset={125}  // Match the sending overlay position
      />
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
  sendingOverlay: {
    position: 'absolute',
    bottom: 125,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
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
  preselectedGroupBadge: {
    position: 'absolute',
    top: 100,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    zIndex: 100,
  },
  preselectedGroupText: {
    fontSize: 14,
    fontWeight: '500',
  },
}); 