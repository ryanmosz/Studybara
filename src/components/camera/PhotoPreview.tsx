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
  TouchableOpacity,
  Text,
  Dimensions,
  Animated,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ScrollView,
  Pressable,
  InputAccessoryView,
  Button,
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
  onConfirm: (photoUri: string, caption?: string, groupId?: string) => void;
  /** Whether buttons are disabled (e.g., during save) */
  disabled?: boolean;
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
}) => {
  const { theme, mode } = useTheme();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [caption, setCaption] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<{ id: string; name: string } | null>(null);
  const [showGroupSelection, setShowGroupSelection] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const captionAnim = useRef(new Animated.Value(0)).current;
  const captionInputRef = useRef<TextInput>(null);

  // Mock groups data for now
  const mockGroups = [
    { id: '1', name: 'CS61A Study Group', memberCount: 12 },
    { id: '2', name: 'Physics 7A', memberCount: 8 },
    { id: '3', name: 'Math 1B Help', memberCount: 15 },
    { id: '4', name: 'Chem Lab Partners', memberCount: 4 },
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

  useEffect(() => {
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, []);

  // Auto-focus effect when selectedGroup changes
  useEffect(() => {
    if (selectedGroup && captionInputRef.current) {
      // Animate caption container in
      Animated.timing(captionAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        // Focus after animation completes
        captionInputRef.current?.focus();
      });
    } else {
      // Hide caption container
      captionAnim.setValue(0);
    }
  }, [selectedGroup]);

  const handleConfirm = () => {
    if (!disabled) {
      captionInputRef.current?.blur(); // Blur input first
      Keyboard.dismiss(); // Dismiss keyboard immediately
      // Save to gallery
      onConfirm(photoUri);
    }
  };

  const handleSend = () => {
    if (selectedGroup) {
      // If group is selected, send the photo
      captionInputRef.current?.blur();
      Keyboard.dismiss();
      onConfirm(photoUri, caption, selectedGroup.id);
    } else {
      // Show group selection
      setShowGroupSelection(true);
    }
  };

  const handleGroupSelect = (group: { id: string; name: string }) => {
    setSelectedGroup(group);
    setShowGroupSelection(false);
  };

  const handleRetake = () => {
    if (!disabled) {
      captionInputRef.current?.blur(); // Blur input first
      Keyboard.dismiss(); // Dismiss keyboard immediately
      setCaption(''); // Clear caption on retake
      setSelectedGroup(null); // Clear group selection
      onRetake();
    }
  };

  return (
    <View style={styles.container}>
      {/* Keep camera view visible until image loads to prevent black flash */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}>
        {/* Photo Display - full screen to match camera view */}
        <Pressable style={StyleSheet.absoluteFill} onPress={Keyboard.dismiss}>
          <Image 
            source={{ uri: photoUri }} 
            style={styles.photo}
            resizeMode="cover"
            onLoadEnd={() => setImageLoaded(true)}
          />
        </Pressable>

        {/* Controls overlay - only show after image loads */}
        {imageLoaded && (
          <ScrollView
            style={[
              styles.controlsContainer,
              { bottom: keyboardHeight > 0 ? keyboardHeight - 20 : 0 }
            ]}
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }}
            keyboardShouldPersistTaps="always"
            keyboardDismissMode="none"
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.controlsOverlay} pointerEvents="box-none">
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
              
              {/* Caption input - only show when group is selected */}
              {selectedGroup && (
                <Animated.View style={[
                  styles.captionContainer,
                  { 
                    backgroundColor: theme.colors.background + 'E6',
                    borderColor: isInputFocused ? theme.colors.accent : 'transparent',
                    borderWidth: 2,
                    opacity: captionAnim,
                    transform: [{
                      translateY: captionAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    }],
                  }
                ]}>
                  <TextInput
                    ref={captionInputRef}
                    style={[styles.captionInput, { color: theme.colors.text }]}
                    placeholder="Type your message..."
                    placeholderTextColor={theme.colors.placeholder}
                    value={caption}
                    onChangeText={setCaption}
                    multiline
                    maxLength={200}
                    editable={!disabled}
                    blurOnSubmit={true}
                    returnKeyType="send"
                    onSubmitEditing={() => {
                      if (caption.length > 0) {
                        handleSend();
                      }
                    }}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                  />
                </Animated.View>
              )}
              
              {/* Action buttons */}
              <View style={styles.buttonsRow} pointerEvents="auto">
                {/* Retake button */}
                <Pressable 
                  style={({ pressed }) => [
                    styles.actionButton, 
                    { backgroundColor: theme.colors.error },
                    disabled && styles.disabledButton,
                    pressed && { opacity: 0.7 }
                  ]}
                  onPressIn={handleRetake}
                  disabled={disabled}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <MaterialIcons name="refresh" size={24} color="#FFFFFF" />
                  <Text style={styles.buttonText}>Retake</Text>
                </Pressable>

                {/* Send button */}
                <Pressable 
                  style={({ pressed }) => [
                    styles.actionButton, 
                    { backgroundColor: mode === 'day' ? theme.colors.primary : theme.colors.secondary },
                    disabled && styles.disabledButton,
                    pressed && { opacity: 0.7 }
                  ]}
                  onPressIn={handleSend}
                  disabled={disabled}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <MaterialIcons 
                    name="send" 
                    size={24} 
                    color="#FFFFFF" 
                  />
                  <Text style={styles.buttonText}>
                    {selectedGroup ? 'Send' : 'Send to...'}
                  </Text>
                </Pressable>

                {/* Save to Gallery button - only show when no group selected */}
                {!selectedGroup && (
                  <Pressable 
                    style={({ pressed }) => [
                      styles.actionButton, 
                      { backgroundColor: theme.colors.card },
                      disabled && styles.disabledButton,
                      pressed && { opacity: 0.7 }
                    ]}
                    onPressIn={handleConfirm}
                    disabled={disabled}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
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
          </ScrollView>
        )}

        {/* Floating Send button when keyboard is visible and there's text */}
        {keyboardHeight > 0 && selectedGroup && caption.length > 0 && (
          <Pressable
            style={[
              styles.floatingSendButton,
              { 
                bottom: keyboardHeight + 10,
                backgroundColor: mode === 'day' ? theme.colors.primary : theme.colors.secondary 
              }
            ]}
            onPress={() => {
              console.log('Floating send button pressed');
              // Don't dismiss keyboard from floating button
              onConfirm(photoUri, caption, selectedGroup.id);
            }}
          >
            <MaterialIcons name="send" size={20} color="#FFFFFF" />
            <Text style={styles.floatingSendText}>Send</Text>
          </Pressable>
        )}
      </Animated.View>

      {/* Group Selection Modal */}
      {showGroupSelection && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              Select Group
            </Text>
            
            {mockGroups.map((group) => (
              <TouchableOpacity
                key={group.id}
                style={[
                  styles.groupItem,
                  selectedGroup?.id === group.id && { backgroundColor: theme.colors.accent + '20' }
                ]}
                onPress={() => handleGroupSelect(group)}
              >
                <View style={styles.radioButton}>
                  {selectedGroup?.id === group.id && (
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
            
            <TouchableOpacity
              style={[styles.modalCancelButton, { borderColor: theme.colors.border }]}
              onPress={() => setShowGroupSelection(false)}
            >
              <Text style={[styles.modalCancelText, { color: theme.colors.placeholder }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  controlsOverlay: {
    paddingHorizontal: 20,
    paddingBottom: 50,
  },
  captionContainer: {
    marginBottom: 16,
    borderRadius: 12,
    padding: 10,
    maxHeight: 100,
  },
  captionInput: {
    fontSize: 16,
    minHeight: 24,
    maxHeight: 60,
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
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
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
    borderColor: '#888',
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
  floatingSendButton: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    zIndex: 200,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  floatingSendText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
}); 