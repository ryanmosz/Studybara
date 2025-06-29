/**
 * @file CreateGroupModal.tsx
 * @description Modal for creating new groups with proper keyboard handling
 */

import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useTheme } from '../../hooks/useTheme';
import { useGroups } from '../../hooks/useGroups';

const { width: screenWidth } = Dimensions.get('window');

interface CreateGroupModalProps {
  visible: boolean;
  onClose: () => void;
  onCreateSuccess?: () => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  visible,
  onClose,
  onCreateSuccess,
}) => {
  const { theme } = useTheme();
  const { createGroup } = useGroups();
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async () => {
    if (!groupName.trim()) {
      setNameError(true);
      return;
    }
    
    setIsCreating(true);
    console.log('[CreateGroupModal] Creating group:', groupName);
    
    try {
      // For now, create a group with no initial members (except the creator)
      // In the future, we'll add user selection UI
      await createGroup([], groupName.trim(), description.trim());
      
      console.log('[CreateGroupModal] Group created successfully');
      
      // Reset form
      setGroupName('');
      setDescription('');
      setNameError(false);
      
      // Call success callback if provided
      if (onCreateSuccess) {
        onCreateSuccess();
      }
      
      // Close modal
      onClose();
    } catch (error) {
      console.error('[CreateGroupModal] Error creating group:', error);
      Alert.alert(
        'Error',
        'Failed to create group. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    if (isCreating) {
      // Don't allow closing while creating
      return;
    }
    
    setGroupName('');
    setDescription('');
    setNameError(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <KeyboardAwareScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          extraScrollHeight={100}
          enableOnAndroid={true}
          bounces={false}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.colors.text }]}>
                Create New Group
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleClose}
                activeOpacity={0.7}
                disabled={isCreating}
              >
                <MaterialIcons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>

            {/* Group Name Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: theme.colors.text }]}>
                Group Name *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.card,
                    color: theme.colors.text,
                    borderColor: nameError ? theme.colors.error : theme.colors.border,
                  },
                ]}
                placeholder="e.g., CS61A Study Group"
                placeholderTextColor={theme.colors.placeholder}
                value={groupName}
                onChangeText={(text) => {
                  setGroupName(text);
                  setNameError(false);
                }}
                maxLength={50}
                autoFocus
                returnKeyType="next"
                blurOnSubmit={false}
                editable={!isCreating}
              />
              {nameError && (
                <Text style={[styles.errorText, { color: theme.colors.error }]}>
                  Group name is required
                </Text>
              )}
            </View>

            {/* Description Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: theme.colors.text }]}>
                Description (optional)
              </Text>
              <TextInput
                style={[
                  styles.textArea,
                  {
                    backgroundColor: theme.colors.card,
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                  },
                ]}
                placeholder="What's this group about?"
                placeholderTextColor={theme.colors.placeholder}
                value={description}
                onChangeText={setDescription}
                maxLength={200}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                returnKeyType="done"
                blurOnSubmit={true}
                editable={!isCreating}
              />
              <Text style={[styles.charCount, { color: theme.colors.placeholder }]}>
                {description.length}/200
              </Text>
            </View>

            {/* Note about adding members */}
            <View style={styles.noteContainer}>
              <MaterialIcons name="info" size={20} color={theme.colors.placeholder} />
              <Text style={[styles.noteText, { color: theme.colors.placeholder }]}>
                You can add members after creating the group
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[
                  styles.button,
                  styles.cancelButton,
                  { backgroundColor: theme.colors.card }
                ]}
                onPress={handleClose}
                activeOpacity={0.7}
                disabled={isCreating}
              >
                <Text style={[styles.buttonText, { color: theme.colors.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.button,
                  styles.createButton,
                  { 
                    backgroundColor: theme.colors.primary,
                    opacity: isCreating ? 0.7 : 1,
                  }
                ]}
                onPress={handleCreate}
                activeOpacity={0.7}
                disabled={isCreating}
              >
                {isCreating ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>
                    Create Group
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  scrollContent: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 100,
  },
  errorText: {
    fontSize: 14,
    marginTop: 4,
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  noteText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    
  },
  createButton: {
    
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 