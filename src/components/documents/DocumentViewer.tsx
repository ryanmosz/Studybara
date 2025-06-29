/**
 * @file DocumentViewer.tsx - Document viewer modal for text files
 * @description Modal to display text document content
 * @module components/documents
 */

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { Document } from '../../types/database';

interface DocumentViewerProps {
  visible: boolean;
  document: Document | null;
  onClose: () => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  visible,
  document,
  onClose,
}) => {
  const { theme } = useTheme();
  const [content, setContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible && document) {
      // Reset state when opening
      setContent('');
      setError(null);
      setIsLoading(true);
      
      loadDocument();
    }
    
    // Cleanup when closing
    return () => {
      if (!visible) {
        setContent('');
        setError(null);
        setIsLoading(false);
      }
    };
  }, [visible, document?.id]); // Use document.id instead of document object

  const loadDocument = async () => {
    if (!document) return;

    try {
      console.log('[DocumentViewer] Loading document:', document.filename);
      console.log('[DocumentViewer] URL:', document.file_url);
      
      const response = await fetch(document.file_url);
      if (!response.ok) {
        // Special handling for 400 errors (file not found in storage)
        if (response.status === 400 || response.status === 404) {
          console.log('[DocumentViewer] File not found in storage, showing placeholder content');
          
          // Generate placeholder content based on filename
          const placeholderContent = generatePlaceholderContent(document.filename);
          setContent(placeholderContent);
          setError(null);
          setIsLoading(false);
          return;
        }
        
        throw new Error(`Failed to load document: ${response.status}`);
      }
      
      const text = await response.text();
      console.log('[DocumentViewer] Loaded content length:', text.length);
      
      if (text.length === 0) {
        setError('Document is empty');
        setContent('');
      } else {
        console.log('[DocumentViewer] First 100 chars:', text.substring(0, 100));
        setContent(text);
        setError(null);
      }
    } catch (err) {
      console.error('[DocumentViewer] Error loading document:', err);
      setError(err.message || 'Failed to load document content');
      setContent('');
    } finally {
      setIsLoading(false);
    }
  };

  const generatePlaceholderContent = (filename: string): string => {
    // Generate appropriate placeholder content based on filename
    if (filename.includes('Lecture')) {
      return `${filename.replace('.txt', '')}

[This is sample content for testing purposes]

📚 Course Material Preview

This document would normally contain detailed lecture notes covering important topics for this course.

Key Topics Typically Covered:
• Introduction and overview
• Core concepts and definitions  
• Examples and practice problems
• Summary and key takeaways

💡 Note: This is placeholder content shown because the actual file is not yet available in storage. When the real document is uploaded, you'll see the complete lecture notes here.

For testing purposes, you can:
1. Upload a new document to see the full upload/view flow
2. Use the AI Assistant to ask questions about course materials
3. Generate study guides from multiple documents`;
    }
    
    if (filename.includes('Assignment') || filename.includes('Homework')) {
      return `${filename.replace('.txt', '')}

[This is sample content for testing purposes]

📝 Assignment Details

This document would normally contain:
• Assignment objectives
• Detailed requirements
• Grading criteria
• Submission instructions
• Due dates

💡 Note: This is placeholder content. The actual assignment file will be available once uploaded to the system.`;
    }
    
    if (filename.includes('Study Guide') || filename.includes('Notes')) {
      return `${filename.replace('.txt', '')}

[This is sample content for testing purposes]

📖 Study Material

This document would typically include:
• Key concepts to remember
• Important formulas or definitions
• Practice questions
• Study tips and strategies

💡 Note: This is placeholder content for testing. Real study materials will appear here once uploaded.`;
    }
    
    // Default placeholder
    return `${filename.replace('.txt', '')}

[This is sample content for testing purposes]

📄 Document Preview

This document is part of your course materials but the actual content is not yet available in storage.

This placeholder is shown to demonstrate the document viewing functionality. When real documents are uploaded, they will appear here with their full content.

💡 For testing: Try uploading a new .txt file to see how documents are stored and displayed in the app.`;
  };

  if (!document) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
          <View style={styles.headerContent}>
            <MaterialIcons name="description" size={24} color={theme.colors.primary} />
            <Text
              style={[styles.title, { color: theme.colors.text }]}
              numberOfLines={1}
              ellipsizeMode="middle"
            >
              {document.filename}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.loadingText, { color: theme.colors.placeholder }]}>
              Loading document...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <MaterialIcons name="error-outline" size={48} color={theme.colors.danger} />
            <Text style={[styles.errorText, { color: theme.colors.danger }]}>
              {error}
            </Text>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
              onPress={loadDocument}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : content ? (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={true}
          >
            <Text style={[styles.documentContent, { color: theme.colors.text }]}>
              {content}
            </Text>
          </ScrollView>
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="insert-drive-file" size={48} color={theme.colors.placeholder} />
            <Text style={[styles.emptyText, { color: theme.colors.placeholder }]}>
              Document is empty
            </Text>
          </View>
        )}

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
          <Text style={[styles.footerText, { color: theme.colors.placeholder }]}>
            {formatFileSize(document.file_size || 0)} • {formatDate(document.created_at)}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (date: string | null): string => {
  if (!date) return '';
  return new Date(date).toLocaleDateString();
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  documentContent: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'System',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  footerText: {
    fontSize: 13,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
  },
}); 