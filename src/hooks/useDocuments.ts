/**
 * @file useDocuments.ts - Custom hook for document management
 * @description Manages document state, uploads, and real-time subscriptions
 * @module hooks/useDocuments
 */

import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import {
  uploadDocument,
  getGroupDocuments,
  deleteDocument,
  subscribeToDocuments,
} from '../services/documents';
import { Document } from '../types/database';
import { useAuth } from './useAuth';

interface UseDocumentsReturn {
  documents: DocumentWithUploader[];
  isLoading: boolean;
  isUploading: boolean;
  uploadProgress: number;
  uploadFile: (file: { uri: string; name: string; size: number }) => Promise<void>;
  deleteDoc: (documentId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

interface DocumentWithUploader extends Document {
  uploader?: {
    id: string;
    display_name: string;
    email: string;
  };
}

/**
 * Custom hook for managing documents in a group
 * @param groupId - ID of the group
 * @returns Document management functions and state
 */
export function useDocuments(groupId: string): UseDocumentsReturn {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<DocumentWithUploader[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Fetch documents for the group
  const fetchDocuments = useCallback(async () => {
    if (!groupId) return;

    try {
      setIsLoading(true);
      const data = await getGroupDocuments(groupId);
      // Deduplicate documents based on ID
      const uniqueDocuments = data.reduce((acc: DocumentWithUploader[], doc: DocumentWithUploader) => {
        if (!acc.find(d => d.id === doc.id)) {
          acc.push(doc);
        }
        return acc;
      }, []);
      setDocuments(uniqueDocuments);
    } catch (error) {
      console.error('Error fetching documents:', error);
      Alert.alert('Error', 'Failed to load documents');
    } finally {
      setIsLoading(false);
    }
  }, [groupId]);

  // Upload a document
  const uploadFile = useCallback(async (file: { uri: string; name: string; size: number }) => {
    if (!user) return;

    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Validate file type
      if (!file.name.toLowerCase().endsWith('.txt')) {
        throw new Error('Only .txt files are supported');
      }

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      // Upload the document - real-time subscription will handle adding it to the list
      await uploadDocument(file, groupId, user.id);

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Show success
      Alert.alert('Success', 'Document uploaded successfully');
    } catch (error: any) {
      console.error('Error uploading document:', error);
      Alert.alert('Upload Failed', error.message || 'Failed to upload document');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [groupId, user]);

  // Delete a document
  const deleteDoc = useCallback(async (documentId: string) => {
    if (!user) return;

    try {
      const success = await deleteDocument(documentId, user.id);
      
      if (success) {
        // Remove from local state
        setDocuments((prev) => prev.filter((doc) => doc.id !== documentId));
        Alert.alert('Success', 'Document deleted');
      } else {
        Alert.alert('Error', 'You can only delete documents you uploaded');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      Alert.alert('Error', 'Failed to delete document');
    }
  }, [user]);

  // Refresh documents
  const refresh = useCallback(async () => {
    await fetchDocuments();
  }, [fetchDocuments]);

  // Set up real-time subscription
  useEffect(() => {
    if (!groupId) return;

    const unsubscribe = subscribeToDocuments(
      groupId,
      // On document added
      async (newDocument) => {
        // Fetch the document with uploader info
        try {
          const data = await getGroupDocuments(groupId);
          // Deduplicate documents based on ID
          const uniqueDocuments = data.reduce((acc: DocumentWithUploader[], doc: DocumentWithUploader) => {
            if (!acc.find(d => d.id === doc.id)) {
              acc.push(doc);
            }
            return acc;
          }, []);
          setDocuments(uniqueDocuments);
        } catch (error) {
          console.error('Error fetching updated documents:', error);
        }
      },
      // On document deleted
      (documentId) => {
        setDocuments((prev) => prev.filter((doc) => doc.id !== documentId));
      }
    );

    return () => {
      unsubscribe();
    };
  }, [groupId]);

  // Initial fetch
  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  return {
    documents,
    isLoading,
    isUploading,
    uploadProgress,
    uploadFile,
    deleteDoc,
    refresh,
  };
} 