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
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';

// Document interface
export interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'image' | 'spreadsheet' | 'other';
  size: number; // in bytes
  uploadedAt: Date;
  uploadedBy: string;
  url: string;
}

// Mock documents for UI development
const mockDocuments: Document[] = [
  {
    id: '1',
    name: 'Chapter_5_Notes.pdf',
    type: 'pdf',
    size: 1024000, // 1MB
    uploadedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    uploadedBy: 'Alice Johnson',
    url: 'https://example.com/doc1.pdf',
  },
  {
    id: '2',
    name: 'Study_Guide_Midterm.docx',
    type: 'doc',
    size: 512000, // 500KB
    uploadedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    uploadedBy: 'You',
    url: 'https://example.com/doc2.docx',
  },
  {
    id: '3',
    name: 'Formula_Sheet.jpg',
    type: 'image',
    size: 2048000, // 2MB
    uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    uploadedBy: 'Bob Smith',
    url: 'https://example.com/img1.jpg',
  },
  {
    id: '4',
    name: 'Grade_Calculator.xlsx',
    type: 'spreadsheet',
    size: 256000, // 256KB
    uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
    uploadedBy: 'Carol Davis',
    url: 'https://example.com/sheet1.xlsx',
  },
  {
    id: '5',
    name: 'Lecture_Recording_Week3.mp4',
    type: 'other',
    size: 10240000, // 10MB
    uploadedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 2 weeks ago
    uploadedBy: 'David Lee',
    url: 'https://example.com/video1.mp4',
  },
];

/**
 * Get icon for document type
 */
const getDocumentIcon = (type: Document['type']): string => {
  switch (type) {
    case 'pdf':
      return 'picture-as-pdf';
    case 'doc':
      return 'description';
    case 'image':
      return 'image';
    case 'spreadsheet':
      return 'table-chart';
    default:
      return 'insert-drive-file';
  }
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
const formatUploadDate = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  
  if (days === 0) {
    const hours = Math.floor(diff / (60 * 60 * 1000));
    if (hours === 0) {
      const minutes = Math.floor(diff / (60 * 1000));
      return `${minutes}m ago`;
    }
    return `${hours}h ago`;
  }
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  
  return date.toLocaleDateString();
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
  const [refreshing, setRefreshing] = useState(false);

  const handleUpload = () => {
    // Placeholder for upload functionality
    Alert.alert(
      'Upload Document',
      'Document upload will be implemented in Phase 3',
      [{ text: 'OK' }]
    );
  };

  const handleDocumentPress = (doc: Document) => {
    // Placeholder for document viewing
    Alert.alert(
      doc.name,
      `Size: ${formatFileSize(doc.size)}\nUploaded by: ${doc.uploadedBy}\nDate: ${formatUploadDate(doc.uploadedAt)}`,
      [
        { text: 'View', onPress: () => console.log('View document:', doc.name) },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderDocument = ({ item }: { item: Document }) => (
    <TouchableOpacity
      style={[styles.documentItem, { backgroundColor: theme.colors.card }]}
      onPress={() => handleDocumentPress(item)}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: theme.colors.accent + '20' }]}>
        <MaterialIcons
          name={getDocumentIcon(item.type)}
          size={28}
          color={theme.colors.accent}
        />
      </View>
      
      <View style={styles.documentInfo}>
        <Text
          style={[styles.documentName, { color: theme.colors.text }]}
          numberOfLines={1}
          ellipsizeMode="middle"
        >
          {item.name}
        </Text>
        
        <View style={styles.metaRow}>
          <Text style={[styles.metaText, { color: theme.colors.placeholder }]}>
            {formatFileSize(item.size)}
          </Text>
          <Text style={[styles.metaDot, { color: theme.colors.placeholder }]}>•</Text>
          <Text style={[styles.metaText, { color: theme.colors.placeholder }]}>
            {item.uploadedBy}
          </Text>
          <Text style={[styles.metaDot, { color: theme.colors.placeholder }]}>•</Text>
          <Text style={[styles.metaText, { color: theme.colors.placeholder }]}>
            {formatUploadDate(item.uploadedAt)}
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

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={[styles.uploadButton, { backgroundColor: theme.colors.accent }]}
        onPress={handleUpload}
        activeOpacity={0.8}
      >
        <MaterialIcons
          name="cloud-upload"
          size={24}
          color={mode === 'night' ? '#000000' : '#FFFFFF'}
        />
        <Text style={[
          styles.uploadButtonText,
          { color: mode === 'night' ? '#000000' : '#FFFFFF' }
        ]}>
          Upload Document
        </Text>
      </TouchableOpacity>
      
      <View style={[styles.uploadHint, { backgroundColor: theme.colors.card }]}>
        <MaterialIcons
          name="info-outline"
          size={16}
          color={theme.colors.placeholder}
        />
        <Text style={[styles.hintText, { color: theme.colors.placeholder }]}>
          PDFs, Word docs, images, and spreadsheets supported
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
        Upload study materials to share with the group
      </Text>
    </View>
  );

  return (
    <FlatList
      data={mockDocuments}
      renderItem={renderDocument}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmpty}
      contentContainerStyle={[
        styles.container,
        mockDocuments.length === 0 && styles.emptyListContainer,
      ]}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      showsVerticalScrollIndicator={false}
    />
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
  documentName: {
    fontSize: 16,
    fontWeight: '500',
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