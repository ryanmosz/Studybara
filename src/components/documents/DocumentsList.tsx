/**
 * @file DocumentsList.tsx - Document management component
 * @description Displays uploaded documents and provides upload interface
 * @module components/documents
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useDocuments } from '../../hooks/useDocuments';
import { useAuth } from '../../hooks/useAuth';
import { LoadingIndicator } from '../ui/status/LoadingIndicator';
import { DocumentUploadOverlay } from './DocumentUploadOverlay';
import { DocumentViewer } from './DocumentViewer';

/**
 * Get icon for document type
 */
const getDocumentIcon = (type: string): string => {
  return 'description';
};

/**
 * Format file size for display
 */
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * Format upload date for display
 */
const formatUploadDate = (date: string | Date): string => {
  const uploadDate = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - uploadDate.getTime();
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  
  if (days === 0) {
    const hours = Math.floor(diff / (60 * 60 * 1000));
    if (hours === 0) {
      const minutes = Math.floor(diff / (60 * 1000));
      if (minutes < 1) return 'Just now';
      return `${minutes}m ago`;
    }
    return `${hours}h ago`;
  }
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  
  return uploadDate.toLocaleDateString();
};

interface DocumentsListProps {
  groupId: string;
}

/**
 * Documents list component with upload functionality
 * @param {DocumentsListProps} props - Component props
 * @returns {JSX.Element} Documents list
 */
export const DocumentsList: React.FC<DocumentsListProps> = ({ groupId }) => {
  const { theme, mode } = useTheme();
  const { user } = useAuth();
  const { documents, isLoading, isUploading, uploadFile, deleteDoc, refresh } = useDocuments(groupId);
  const [showUploadOverlay, setShowUploadOverlay] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);

  // Extract group name from somewhere - for now, just use a placeholder
  const groupName = 'Current Group'; // TODO: Pass this from parent

  const handleUpload = () => {
    setShowUploadOverlay(true);
  };

  const handleUploadFile = async (file: { uri: string; name: string; size: number }) => {
    await uploadFile(file);
    setShowUploadOverlay(false);
  };

  const handleDocumentPress = (doc: any) => {
    setSelectedDoc(doc);
    Alert.alert(
      doc.filename,
      `Size: ${formatFileSize(doc.file_size || 0)}\nUploaded by: ${doc.uploader?.display_name || 'Unknown'}\nDate: ${formatUploadDate(doc.created_at)}`,
      [
        { text: 'View', onPress: () => viewDocument(doc) },
        ...(user && doc.uploaded_by === user.id ? [
          { text: 'Delete', onPress: () => confirmDelete(doc), style: 'destructive' as const }
        ] : []),
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const viewDocument = (doc: any) => {
    setSelectedDoc(doc);
    setShowDocumentViewer(true);
  };

  const confirmDelete = (doc: any) => {
    Alert.alert(
      'Delete Document',
      `Are you sure you want to delete "${doc.filename}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteDoc(doc.id) },
      ]
    );
  };

  const renderDocument = ({ item }: { item: any }) => {
    const isAIGenerated = item.filename.endsWith('Study Guide AI.txt');
    
    return (
      <TouchableOpacity
        style={[styles.documentItem, { backgroundColor: theme.colors.card }]}
        onPress={() => handleDocumentPress(item)}
        activeOpacity={0.7}
      >
        <View style={[
          styles.iconContainer, 
          { backgroundColor: isAIGenerated ? theme.colors.accent + '40' : theme.colors.accent + '20' }
        ]}>
          <MaterialIcons
            name={isAIGenerated ? 'auto-awesome' : getDocumentIcon('txt')}
            size={28}
            color={theme.colors.accent}
          />
        </View>
        
        <View style={styles.documentInfo}>
          <View style={styles.nameRow}>
            <Text
              style={[styles.documentName, { color: theme.colors.text }]}
              numberOfLines={1}
              ellipsizeMode="middle"
            >
              {item.filename}
            </Text>
            {isAIGenerated && (
              <View style={[styles.aiTag, { backgroundColor: theme.colors.accent + '20' }]}>
                <Text style={[styles.aiTagText, { color: theme.colors.accent }]}>AI</Text>
              </View>
            )}
          </View>
        
        <View style={styles.metaRow}>
          <Text style={[styles.metaText, { color: theme.colors.placeholder }]}>
            {formatFileSize(item.file_size || 0)}
          </Text>
          <Text style={[styles.metaDot, { color: theme.colors.placeholder }]}>•</Text>
          <Text style={[styles.metaText, { color: theme.colors.placeholder }]}>
            {item.uploader?.display_name || 'Unknown'}
          </Text>
          <Text style={[styles.metaDot, { color: theme.colors.placeholder }]}>•</Text>
          <Text style={[styles.metaText, { color: theme.colors.placeholder }]}>
            {formatUploadDate(item.created_at)}
          </Text>
        </View>
      </View>
      
        <MaterialIcons
          name="more-vert"
          size={24}
          color={theme.colors.placeholder}
        />
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={[
          styles.uploadButton, 
          { backgroundColor: theme.colors.accent },
          isUploading && styles.uploadButtonDisabled
        ]}
        onPress={handleUpload}
        activeOpacity={0.8}
        disabled={isUploading}
      >
        {isUploading ? (
          <>
            <ActivityIndicator size="small" color={mode === 'night' ? '#000000' : '#FFFFFF'} />
            <Text style={[
              styles.uploadButtonText,
              { color: mode === 'night' ? '#000000' : '#FFFFFF' }
            ]}>
              Uploading...
            </Text>
          </>
        ) : (
          <>
            <MaterialIcons
              name="cloud-upload"
              size={24}
              color={mode === 'night' ? '#000000' : '#FFFFFF'}
            />
            <Text style={[
              styles.uploadButtonText,
              { color: mode === 'night' ? '#000000' : '#FFFFFF' }
            ]}>
              Upload Text File
            </Text>
          </>
        )}
      </TouchableOpacity>
      
      <View style={[styles.uploadHint, { backgroundColor: theme.colors.card }]}>
        <MaterialIcons
          name="info-outline"
          size={16}
          color={theme.colors.placeholder}
        />
        <Text style={[styles.hintText, { color: theme.colors.placeholder }]}>
          Text files only (.txt) - Auto-generates a message in the group
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons
        name="folder-open"
        size={64}
        color={theme.colors.placeholder}
      />
      <Text style={[styles.emptyText, { color: theme.colors.placeholder }]}>
        No documents yet
      </Text>
      <Text style={[styles.emptySubtext, { color: theme.colors.placeholder }]}>
        Upload text files (.txt) to share with the group
      </Text>
    </View>
  );

  if (isLoading) {
    return <LoadingIndicator message="Loading documents..." />;
  }

  return (
    <>
      <FlatList
        data={documents}
        renderItem={renderDocument}
        keyExtractor={(item, index) => item.id || `doc-${index}`}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.container,
          documents.length === 0 && styles.emptyListContainer,
        ]}
        refreshing={false}
        onRefresh={refresh}
        showsVerticalScrollIndicator={false}
      />

      <DocumentUploadOverlay
        visible={showUploadOverlay}
        groupId={groupId}
        groupName={groupName}
        onClose={() => setShowUploadOverlay(false)}
        onUpload={handleUploadFile}
      />

      <DocumentViewer
        visible={showDocumentViewer}
        document={selectedDoc}
        onClose={() => {
          setShowDocumentViewer(false);
          setSelectedDoc(null);
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 100,
  },
  emptyListContainer: {
    flex: 1,
  },
  header: {
    padding: 16,
    gap: 12,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  uploadButtonDisabled: {
    opacity: 0.7,
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  uploadHint: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  hintText: {
    fontSize: 13,
    flex: 1,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 4,
    padding: 12,
    borderRadius: 12,
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentInfo: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  aiTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  aiTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
  },
  metaDot: {
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
}); 