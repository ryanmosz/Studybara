/**
 * @file PhotoPreview.tsx
 * @description Photo preview screen with retake/confirm buttons and caption input
 * @module components/camera
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Image,
  Text,
  Dimensions,
  Animated,
  TextInput,
  Platform,
  Keyboard,
  Pressable,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  onConfirm: (photoUri: string, caption?: string, groupId?: string) => void;
  /** Whether buttons are disabled (e.g., during save) */
  disabled?: boolean;
  /** Preselected group ID */
  preselectedGroupId?: string;
  /** Preselected group name */
  preselectedGroupName?: string;
}

/**
 * Photo preview component with retake/confirm actions and caption input
 * @param {PhotoPreviewProps} props - Component props
 * @returns {React.ReactElement} Photo preview component
 */
export const PhotoPreview: React.FC<PhotoPreviewProps> = ({
  photoUri,
  onRetake,
  onConfirm,
  disabled = false,
  preselectedGroupId,
  preselectedGroupName,
}) => {
  const { theme, mode } = useTheme();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<{ id: string; name: string } | null>(
    preselectedGroupId && preselectedGroupName 
      ? { id: preselectedGroupId, name: preselectedGroupName }
      : null
  );
  const [tempSelectedGroup, setTempSelectedGroup] = useState<{ id: string; name: string } | null>(null);
  const [showGroupSelection, setShowGroupSelection] = useState(false);
  const [caption, setCaption] = useState('');
  const [isClosing, setIsClosing] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const captionInputRef = useRef<TextInput>(null);
  const insets = useSafeAreaInsets();

  // Mock groups data for now - MUST match IDs from GroupListScreen
  const mockGroups = [
    { id: '1', name: 'CS 101 Study Group', memberCount: 8 },
    { id: '2', name: 'John Doe', memberCount: 1 },
    { id: '3', name: 'Math 201 Group', memberCount: 5 },
    { id: '4', name: 'Sarah Wilson', memberCount: 1 },
    { id: '5', name: 'Physics 301', memberCount: 12 },
    { id: '6', name: 'Chemistry Lab Partners', memberCount: 4 },
    { id: '7', name: 'Study Cafe Regulars', memberCount: 15 },
  ];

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

  // Auto-focus when group is selected
  useEffect(() => {
    if (selectedGroup && captionInputRef.current) {
      setTimeout(() => {
        captionInputRef.current?.focus();
      }, 300);
    }
  }, [selectedGroup]);

  // Track keyboard visibility
  useEffect(() => {
    const handleShow = (e: any) => {
      setKeyboardVisible(true);
      setKeyboardHeight(e.endCoordinates.height);
    };
    const handleHide = () => {
      setKeyboardVisible(false);
      setKeyboardHeight(0);
    };

    const showSubscription = Keyboard.addListener('keyboardWillShow', handleShow);
    const showDidSubscription = Keyboard.addListener('keyboardDidShow', handleShow);
    const hideSubscription = Keyboard.addListener('keyboardWillHide', handleHide);
    const hideDidSubscription = Keyboard.addListener('keyboardDidHide', handleHide);

    return () => {
      showSubscription.remove();
      showDidSubscription.remove();
      hideSubscription.remove();
      hideDidSubscription.remove();
    };
  }, []);

  const handleConfirm = () => {
    if (!disabled) {
      onConfirm(photoUri);
    }
  };

  const handleSend = () => {
    if (disabled) return;

    if (!selectedGroup) {
      console.log('No group selected, showing group selection modal');
      setShowGroupSelection(true);
      return;
    }

    console.log('Sending photo with caption:', caption, 'to group:', selectedGroup.id);

    // Hide preview immediately
    setIsClosing(true);

    // Call parent callback first so state change isn't interrupted by keyboard hide
    onConfirm(photoUri, caption.trim(), selectedGroup.id);

    // Clear local state
    setCaption('');
    setSelectedGroup(null);
  };

  const handleGroupSelect = (group: { id: string; name: string }) => {
    // First show the selection
    setTempSelectedGroup(group);
    
    // Then close modal and apply selection after a delay
    setTimeout(() => {
      setSelectedGroup(group);
      setShowGroupSelection(false);
      setTempSelectedGroup(null);
    }, 500); // Half second delay to see the selection
  };

  const handleRetake = () => {
    if (!disabled) {
      setCaption('');
      setSelectedGroup(null);
      Keyboard.dismiss();
      onRetake();
    }
  };

  // Caption bar that sits just above the keyboard (KeyboardAvoidingView handles lift)
  const renderCaptionBar = () => {
    if (!selectedGroup) return null;

    return (
      <View
        style={[
          styles.captionBarContainer,
          {
            backgroundColor: theme.colors.background,
            borderTopColor: theme.colors.border,
            bottom: keyboardHeight, // align above keyboard
          },
        ]}
      >
        <View style={styles.accessoryInputWrapper}>
          <TextInput
            ref={captionInputRef}
            style={[styles.accessoryInput, { color: theme.colors.text }]}
            placeholder="Add a caption (optional)..."
            placeholderTextColor={theme.colors.placeholder}
            value={caption}
            onChangeText={(text) => {
              console.log('caption change', text);
              setCaption(text);
            }}
            maxLength={200}
            editable={!disabled}
            blurOnSubmit={false}
            returnKeyType="send"
            onSubmitEditing={() => {
              if (!disabled) {
                console.log('Submit editing');
                handleSend();
              }
            }}
            autoFocus
          />
        </View>
      </View>
    );
  };

  if (isClosing) return null;

  return (
    <View style={styles.container}>
      {/* Photo Display - Always full screen */}
      <Animated.View style={[styles.photoContainer, { opacity: fadeAnim }]}>
        <Image 
          source={{ uri: photoUri }} 
          style={styles.photo}
          resizeMode="cover"
          onLoadEnd={() => setImageLoaded(true)}
        />
      </Animated.View>

      {/* Controls overlay */}
      <View style={styles.controlsOverlay}>
        {/* Controls */}
        {imageLoaded && (
          <View style={[
            styles.controlsContainer,
            keyboardVisible && { paddingBottom: 400 },
            selectedGroup && { paddingBottom: 450 },
          ]}>
            {/* Show selected group if any */}
            {selectedGroup && (
              <View style={[
                styles.groupIndicator, 
                { backgroundColor: theme.colors.background + 'CC' }
              ]}>
                <Text style={[
                  styles.groupIndicatorText, 
                  { color: mode === 'day' ? theme.colors.primary : theme.colors.secondary }
                ]}>
                  Sending to: {selectedGroup.name}
                </Text>
                {!keyboardVisible && (
                  <Pressable
                    style={[styles.addCaptionButton, { backgroundColor: theme.colors.card }]}
                    onPress={() => captionInputRef.current?.focus()}
                  >
                    <MaterialIcons name="edit" size={18} color={theme.colors.text} />
                    <Text style={[styles.addCaptionText, { color: theme.colors.text }]}>
                      Add caption
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
            
            {/* Action buttons */}
            <View style={styles.buttonsRow}>
              {/* Retake button */}
              <Pressable 
                style={({ pressed }) => [
                  styles.actionButton, 
                  { backgroundColor: theme.colors.error },
                  disabled && styles.disabledButton,
                  pressed && { opacity: 0.7 }
                ]}
                onPress={handleRetake}
                disabled={disabled}
              >
                <MaterialIcons name="refresh" size={24} color="#FFFFFF" />
                <Text style={styles.buttonText}>Retake</Text>
              </Pressable>

              {/* Send button - only show when no group is selected */}
              {!selectedGroup && (
                <Pressable 
                  style={({ pressed }) => [
                    styles.actionButton, 
                    { backgroundColor: theme.colors.accent },
                    disabled && styles.disabledButton,
                    pressed && { opacity: 0.7 }
                  ]}
                  onPressIn={handleSend}
                  disabled={disabled}
                >
                  <MaterialIcons 
                    name="send" 
                    size={24} 
                    color={mode === 'night' ? '#000000' : '#FFFFFF'} 
                  />
                  <Text style={[styles.buttonText, { color: mode === 'night' ? '#000000' : '#FFFFFF' }]}>
                    Send to...
                  </Text>
                </Pressable>
              )}

              {/* Save to Gallery button - only show if no group is selected */}
              {!selectedGroup && (
                <Pressable 
                  style={({ pressed }) => [
                    styles.actionButton, 
                    { backgroundColor: theme.colors.card },
                    disabled && styles.disabledButton,
                    pressed && { opacity: 0.7 }
                  ]}
                  onPress={handleConfirm}
                  disabled={disabled}
                >
                  <MaterialIcons 
                    name="save-alt" 
                    size={20} 
                    color={theme.colors.text} 
                  />
                  <Text style={[styles.buttonText, { color: theme.colors.text }]}>Save</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      </View>

      {/* Caption bar (no accessory view) */}
      {renderCaptionBar()}

      {/* Group Selection Modal */}
      {showGroupSelection && (
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => {
            setShowGroupSelection(false);
            setSelectedGroup(null);
            setTempSelectedGroup(null);
          }}
        >
          <Pressable 
            style={[styles.modalContent, { backgroundColor: theme.colors.background }]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              Select Group
            </Text>
            
            {mockGroups.map((group) => (
              <Pressable
                key={group.id}
                style={({ pressed }) => [
                  styles.groupItem,
                  pressed && { opacity: 0.7 }
                ]}
                onPress={() => handleGroupSelect(group)}
              >
                <View style={[styles.radioButton, { borderColor: theme.colors.placeholder }]}>
                  {tempSelectedGroup?.id === group.id && (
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
              </Pressable>
            ))}
            
            <Pressable
              style={({ pressed }) => [
                styles.modalCancelButton, 
                { borderColor: theme.colors.border },
                pressed && { opacity: 0.7 }
              ]}
              onPress={() => {
                setShowGroupSelection(false);
                setSelectedGroup(null);
                setTempSelectedGroup(null);
              }}
            >
              <Text style={[styles.modalCancelText, { color: theme.colors.placeholder }]}>
                Cancel
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  controlsOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
  },
  photo: {
    width: screenWidth,
    height: screenHeight,
  },
  photoContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: screenWidth,
    height: screenHeight,
    zIndex: 1,
  },
  controlsContainer: {
    backgroundColor: 'transparent',
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  groupIndicator: {
    marginBottom: 12,
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  groupIndicatorText: {
    fontSize: 14,
    fontWeight: '500',
  },
  captionContainer: {
    marginBottom: 16,
    borderRadius: 20,
    padding: 12,
  },
  captionInputWrapper: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  captionInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  buttonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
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
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  modalContent: {
    padding: 24,
    borderRadius: 20,
    width: '85%',
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  radioButtonDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '500',
  },
  groupMembers: {
    fontSize: 14,
    marginTop: 2,
  },
  modalCancelButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '500',
  },
  inlineSendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  accessoryContainer: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 8 : 0,
  },
  accessoryInputWrapper: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  accessoryInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(128, 128, 128, 0.1)',
  },
  accessorySendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hiddenInput: {
    position: 'absolute',
    width: 0,
    height: 0,
    opacity: 0,
  },
  addCaptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginTop: 8,
  },
  addCaptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  captionBarContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0, // will be overridden by keyboardHeight state
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
    zIndex: 20,
    flexDirection: 'row',
  },
}); 