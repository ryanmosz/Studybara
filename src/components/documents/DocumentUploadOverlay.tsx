/**
 * @file DocumentUploadOverlay.tsx
 * @description Overlay for uploading text documents to groups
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
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '../../hooks/useTheme';
import { Toast } from '../ui/Toast';

interface DocumentUploadOverlayProps {
  visible: boolean;
  groupId: string;
  groupName: string;
  onClose: () => void;
  onUpload: (file: { uri: string; name: string; size: number }) => Promise<void>;
}

export const DocumentUploadOverlay: React.FC<DocumentUploadOverlayProps> = ({
  visible,
  groupId,
  groupName,
  onClose,
  onUpload,
}) => {
  const { theme } = useTheme();
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: number } | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/plain',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        setSelectedFile({
          name: file.name,
          size: file.size || 0,
        });

        // Auto-upload after selection
        handleUpload(file);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      showToastMessage('Failed to select file', 'error');
    }
  };

  const handleUpload = async (file: any) => {
    setIsUploading(true);
    try {
      await onUpload({
        uri: file.uri,
        name: file.name,
        size: file.size || 0,
      });
      
      showToastMessage('Document uploaded successfully!', 'success');
      setTimeout(() => {
        onClose();
        setSelectedFile(null);
      }, 1500);
    } catch (error) {
      console.error('Error uploading document:', error);
      showToastMessage('Failed to upload document', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const showToastMessage = (message: string, type: 'success' | 'error') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <>
      <Modal
        visible={visible}
        animationType="fade"
        transparent={true}
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          <View style={[styles.content, { backgroundColor: theme.colors.background }]}>
            {/* Header */}
            <View style={styles.header}>
              <MaterialIcons name="upload-file" size={48} color={theme.colors.primary} />
              <Text style={[styles.title, { color: theme.colors.text }]}>
                Upload Document
              </Text>
              <Text style={[styles.subtitle, { color: theme.colors.placeholder }]}>
                Share a text file with {groupName}
              </Text>
            </View>

            {/* File info or upload button */}
            {isUploading ? (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={[styles.uploadingText, { color: theme.colors.text }]}>
                  Uploading {selectedFile?.name}...
                </Text>
              </View>
            ) : selectedFile ? (
              <View style={[styles.fileInfo, { backgroundColor: theme.colors.card }]}>
                <MaterialIcons name="insert-drive-file" size={32} color={theme.colors.primary} />
                <View style={styles.fileDetails}>
                  <Text style={[styles.fileName, { color: theme.colors.text }]} numberOfLines={1}>
                    {selectedFile.name}
                  </Text>
                  <Text style={[styles.fileSize, { color: theme.colors.placeholder }]}>
                    {formatFileSize(selectedFile.size)}
                  </Text>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.uploadButton, { backgroundColor: theme.colors.primary }]}
                onPress={handlePickDocument}
                activeOpacity={0.7}
              >
                <MaterialIcons name="add" size={24} color="#FFFFFF" />
                <Text style={styles.uploadButtonText}>Choose File</Text>
              </TouchableOpacity>
            )}

            {/* Info text */}
            <Text style={[styles.infoText, { color: theme.colors.placeholder }]}>
              Only .txt files are supported
            </Text>

            {/* Cancel button */}
            {!isUploading && (
              <TouchableOpacity
                style={[styles.cancelButton, { borderColor: theme.colors.border }]}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Text style={[styles.cancelButtonText, { color: theme.colors.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Toast notification */}
      <Toast
        visible={showToast}
        message={toastMessage}
        type={toastType}
        duration={3000}
        onHide={() => setShowToast(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    borderRadius: 20,
    padding: 32,
    width: '85%',
    maxWidth: 350,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  uploadingContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  uploadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 16,
    gap: 12,
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '500',
  },
  fileSize: {
    fontSize: 14,
    marginTop: 2,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 24,
  },
  cancelButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
}); 