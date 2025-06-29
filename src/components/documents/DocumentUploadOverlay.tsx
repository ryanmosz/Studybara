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
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/plain'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        setIsUploading(true);
        const asset = result.assets[0];
        
        if (!asset.name.toLowerCase().endsWith('.txt')) {
          showToastMessage('Only .txt files are supported', 'error');
          setIsUploading(false);
          return;
        }
        
        setUploadProgress(0.1);
        setUploadStatus('Reading file...');
        
        setTimeout(() => {
          setUploadProgress(0.3);
          setUploadStatus('Uploading to cloud...');
        }, 500);
        
        setTimeout(() => {
          setUploadProgress(0.5);
          setUploadStatus('Processing with AI...');
        }, 1500);
        
        await onUpload({
          uri: asset.uri,
          name: asset.name,
          size: asset.size || 0,
        });
        
        showToastMessage('Document uploaded successfully!', 'success');
        setTimeout(() => {
          onClose();
        }, 1500);
      } else if (result.canceled) {
        // User cancelled the document picker - close the modal
        onClose();
      }
    } catch (error) {
      console.error('Document upload error:', error);
      showToastMessage('Failed to upload document', 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      setUploadStatus('');
    }
  };

  const showToastMessage = (message: string, type: 'success' | 'error') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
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
          <View style={[styles.content, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
              <MaterialIcons name="upload-file" size={48} color={theme.primary} />
              <Text style={[styles.title, { color: theme.text }]}>
                Upload Document
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                Share a text file with {groupName}
              </Text>
            </View>

            {/* Upload button or loading state */}
            {isUploading ? (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={[styles.uploadingText, { color: theme.text }]}>
                  {uploadStatus || 'Processing document...'}
                </Text>
                <View style={styles.progressBarContainer}>
                  <View 
                    style={[
                      styles.progressBar, 
                      { 
                        backgroundColor: theme.primary,
                        width: `${uploadProgress * 100}%`
                      }
                    ]} 
                  />
                </View>
                <Text style={[styles.progressHint, { color: theme.textTertiary }]}>
                  Indexing for intelligent search and answers
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.uploadButton, { backgroundColor: theme.primary }]}
                onPress={handlePickDocument}
                activeOpacity={0.7}
              >
                <MaterialIcons name="add" size={24} color="#FFFFFF" />
                <Text style={styles.uploadButtonText}>Choose File</Text>
              </TouchableOpacity>
            )}

            {/* Info text */}
            <Text style={[styles.infoText, { color: theme.textSecondary }]}>
              Only .txt files are supported
            </Text>

            {/* Cancel button */}
            {!isUploading && (
              <TouchableOpacity
                style={[styles.cancelButton, { borderColor: theme.border }]}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Text style={[styles.cancelButtonText, { color: theme.text }]}>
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
    width: '100%',
  },
  uploadingText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  progressBarContainer: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  progressHint: {
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
    paddingHorizontal: 20,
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