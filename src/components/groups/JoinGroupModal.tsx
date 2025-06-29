/**
 * @file JoinGroupModal.tsx
 * @description Modal for joining groups - shows group info and join/cancel buttons
 */

import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';

interface JoinGroupModalProps {
  visible: boolean;
  groupName: string;
  groupDescription?: string;
  memberCount?: number;
  onClose: () => void;
  onJoin: () => Promise<void>;
}

export const JoinGroupModal: React.FC<JoinGroupModalProps> = ({
  visible,
  groupName,
  groupDescription,
  memberCount,
  onClose,
  onJoin,
}) => {
  const { theme, mode } = useTheme();
  const [isJoining, setIsJoining] = useState(false);

  const handleJoin = async () => {
    setIsJoining(true);
    console.log('[JoinGroupModal] Joining group:', groupName);
    
    try {
      await onJoin();
      console.log('[JoinGroupModal] Successfully joined group');
      // onJoin should handle closing the modal after success
    } catch (error) {
      console.error('[JoinGroupModal] Error joining group:', error);
      // Error handling is done in the parent component
    } finally {
      setIsJoining(false);
    }
  };

  const handleClose = () => {
    if (isJoining) {
      // Don't allow closing while joining
      return;
    }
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
        <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
          {/* Icon */}
          <View style={[styles.iconContainer, { backgroundColor: theme.colors.accent + '20' }]}>
            <MaterialIcons name="groups" size={48} color={theme.colors.accent} />
          </View>

          {/* Group Name */}
          <Text style={[styles.groupName, { color: theme.colors.text }]}>
            {groupName}
          </Text>

          {/* Member Count */}
          {memberCount !== undefined && (
            <Text style={[styles.memberCount, { color: theme.colors.placeholder }]}>
              {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </Text>
          )}

          {/* Description */}
          {groupDescription && (
            <Text style={[styles.description, { color: theme.colors.text }]}>
              {groupDescription}
            </Text>
          )}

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
              disabled={isJoining}
            >
              <Text style={[styles.buttonText, { color: theme.colors.text }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                styles.joinButton,
                { 
                  backgroundColor: theme.colors.accent,
                  opacity: isJoining ? 0.7 : 1,
                }
              ]}
              onPress={handleJoin}
              activeOpacity={0.7}
              disabled={isJoining}
            >
              {isJoining ? (
                <ActivityIndicator 
                  color={mode === 'night' ? '#000000' : '#FFFFFF'} 
                  size="small" 
                />
              ) : (
                <Text style={[styles.buttonText, { color: mode === 'night' ? '#000000' : '#FFFFFF' }]}>
                  Join Group
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  groupName: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  memberCount: {
    fontSize: 16,
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    
  },
  joinButton: {
    
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 