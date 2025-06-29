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
  KeyboardAvoidingView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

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
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const captionInputRef = useRef<TextInput>(null);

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

  const handleConfirm = () => {
    if (!disabled) {
      onConfirm(photoUri);
    }
  };

  const handleSend = () => {
    if (selectedGroup) {
      // If group already selected and caption entered, send it
      onConfirm(photoUri, caption.trim(), selectedGroup.id);
    } else {
      // Show group selection
      setShowGroupSelection(true);
    }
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
      onRetake();
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      {/* Photo Display - Always full screen */}
      <Animated.View style={[styles.photoContainer, { opacity: fadeAnim }]}>
        <Image 
          source={{ uri: photoUri }} 
          style={styles.photo}
          resizeMode="cover"
          onLoadEnd={() => setImageLoaded(true)}
        />
      </Animated.View>

      {/* Controls in scrollable area */}
      <KeyboardAwareScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={Platform.OS === 'ios' ? 350 : 100}
        extraHeight={150}
        enableOnAndroid={true}
        enableAutomaticScroll={true}
        bounces={false}
        keyboardOpeningTime={0}
        viewIsInsideTabBar={false}
        enableResetScrollToCoords={false}
      >
        {/* Controls */}
        {imageLoaded && (
          <View style={styles.controlsWrapper}>
            <View style={styles.controlsContainer}>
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
                </View>
              )}
              
              {/* Action buttons - show FIRST when group is selected */}
              <View style={[styles.buttonsRow, selectedGroup && { marginBottom: 12 }]}>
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

                {/* Send button */}
                <Pressable 
                  style={({ pressed }) => [
                    styles.actionButton, 
                    { backgroundColor: theme.colors.accent },
                    disabled && styles.disabledButton,
                    pressed && { opacity: 0.7 }
                  ]}
                  onPress={handleSend}
                  disabled={disabled}
                >
                  <MaterialIcons 
                    name="send" 
                    size={24} 
                    color={mode === 'night' ? '#000000' : '#FFFFFF'} 
                  />
                  <Text style={[styles.buttonText, { color: mode === 'night' ? '#000000' : '#FFFFFF' }]}>
                    {selectedGroup ? 'Send' : 'Send to...'}
                  </Text>
                </Pressable>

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
              
              {/* Caption input - show AFTER buttons when group is selected */}
              {selectedGroup && (
                <>
                  <View style={[
                    styles.captionContainer,
                    { 
                      backgroundColor: theme.colors.background + 'E6',
                      borderColor: theme.colors.accent,
                      borderWidth: 2,
                    }
                  ]}>
                    <TextInput
                      ref={captionInputRef}
                      style={[styles.captionInput, { color: theme.colors.text }]}
                      placeholder="Add a caption (optional)..."
                      placeholderTextColor={theme.colors.placeholder}
                      value={caption}
                      onChangeText={setCaption}
                      multiline
                      maxLength={200}
                      editable={!disabled}
                      blurOnSubmit={true}
                      returnKeyType="send"
                      onSubmitEditing={() => {
                        if (!disabled) {
                          handleSend();
                        }
                      }}
                    />
                  </View>
                  {/* Spacer for keyboard on iOS */}
                  {Platform.OS === 'ios' && <View style={{ height: 200 }} />}
                </>
              )}
            </View>
          </View>
        )}
      </KeyboardAwareScrollView>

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
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
  },
  scrollContent: {
    flexGrow: 1,
    minHeight: screenHeight,
    justifyContent: 'flex-end',
    paddingBottom: 20,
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
  controlsWrapper: {
    // Remove absolute positioning - now relative inside scrollview
  },
  controlsContainer: {
    padding: 20,
    paddingBottom: 40,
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
  captionInput: {
    fontSize: 16,
    minHeight: 24,
    maxHeight: 100,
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
}); 