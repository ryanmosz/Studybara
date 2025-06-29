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
  onConfirm: (photoUri: string, caption?: string) => void;
  /** Whether buttons are disabled (e.g., during save) */
  disabled?: boolean;
  /** Selected group ID (if any) */
  selectedGroupId?: string | null;
  /** Selected group name (if any) */
  selectedGroupName?: string | null;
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
  selectedGroupId = null,
  selectedGroupName = null,
}) => {
  const { theme, mode } = useTheme();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [caption, setCaption] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const captionInputRef = useRef<TextInput>(null);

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

  const handleConfirm = () => {
    if (!disabled) {
      captionInputRef.current?.blur(); // Blur input first
      Keyboard.dismiss(); // Dismiss keyboard immediately
      onConfirm(photoUri, caption);
    }
  };

  const handleRetake = () => {
    if (!disabled) {
      captionInputRef.current?.blur(); // Blur input first
      Keyboard.dismiss(); // Dismiss keyboard immediately
      setCaption(''); // Clear caption on retake
      onRetake();
    }
  };

  const isGroupSelected = selectedGroupId !== null;

  return (
    <View style={styles.container}>
      {/* Keep camera view visible until image loads to prevent black flash */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}>
        {/* Photo Display - full screen to match camera view */}
        <Image 
          source={{ uri: photoUri }} 
          style={styles.photo}
          resizeMode="cover"
          onLoadEnd={() => setImageLoaded(true)}
        />

        {/* Controls overlay - only show after image loads */}
        {imageLoaded && (
          <KeyboardAvoidingView 
            style={styles.controlsContainer}
            behavior={Platform.OS === 'ios' ? 'position' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? -keyboardHeight * 0.3 : 0}
          >
            <View style={[
              styles.controlsOverlay, 
              { 
                paddingBottom: 50,
              }
            ]}>
              {/* Selected group indicator - moved above caption */}
              {isGroupSelected && (
                <View style={[
                  styles.groupIndicator, 
                  { backgroundColor: theme.colors.background + 'CC' }
                ]}>
                  <Text style={[
                    styles.groupIndicatorText, 
                    { color: mode === 'day' ? theme.colors.primary : theme.colors.secondary }
                  ]}>
                    Sending to: {selectedGroupName}
                  </Text>
                </View>
              )}
              
              {/* Caption input */}
              {isGroupSelected && (
                <View style={[styles.captionContainer, { backgroundColor: theme.colors.background + 'E6' }]}>
                  <TextInput
                    ref={captionInputRef}
                    style={[styles.captionInput, { color: theme.colors.text }]}
                    placeholder="Add a caption..."
                    placeholderTextColor={theme.colors.placeholder}
                    value={caption}
                    onChangeText={setCaption}
                    multiline
                    maxLength={200}
                    editable={!disabled}
                    blurOnSubmit={false}
                    returnKeyType="default"
                  />
                </View>
              )}
              
              {/* Action buttons */}
              <View style={styles.buttonsRow}>
                {/* Retake button */}
                <TouchableOpacity 
                  style={[
                    styles.actionButton, 
                    { backgroundColor: theme.colors.error },
                    disabled && styles.disabledButton
                  ]}
                  onPress={handleRetake}
                  disabled={disabled}
                  activeOpacity={0.7}
                  delayPressIn={0}
                >
                  <MaterialIcons name="refresh" size={24} color="#FFFFFF" />
                  <Text style={styles.buttonText}>Retake</Text>
                </TouchableOpacity>

                {/* Confirm/Send button */}
                <TouchableOpacity 
                  style={[
                    styles.actionButton, 
                    styles.confirmButton,
                    { backgroundColor: mode === 'day' ? theme.colors.primary : theme.colors.secondary },
                    disabled && styles.disabledButton
                  ]}
                  onPress={handleConfirm}
                  disabled={disabled}
                  activeOpacity={0.7}
                  delayPressIn={0}
                >
                  <MaterialIcons 
                    name={isGroupSelected ? "send" : "check"} 
                    size={24} 
                    color="#FFFFFF" 
                  />
                  <Text style={styles.buttonText}>
                    {isGroupSelected ? 'Send' : 'Save to Gallery'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        )}
      </Animated.View>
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
  },
  controlsOverlay: {
    paddingHorizontal: 20,
  },
  captionContainer: {
    marginBottom: 16,
    borderRadius: 12,
    padding: 12,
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
  confirmButton: {
    minWidth: 140,
    justifyContent: 'center',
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
}); 