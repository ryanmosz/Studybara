/**
 * @file MessageList.tsx - Message display component
 * @description Displays messages with support for text, photo, video, and document types
 * @module components/messages
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { useMessages, MessageWithSender } from '../../hooks/useMessages';
import { EmptyState } from '../ui/cards/EmptyState';
import { PhotoViewerOverlay } from '../ui/media/PhotoViewerOverlay';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { DocumentViewer } from '../documents/DocumentViewer';
import { getDocumentById } from '../../services/documents';
import { Document } from '../../types/database';

const { width: screenWidth } = Dimensions.get('window');

/**
 * Format timestamp for display
 */
const formatTimestamp = (dateString: string | null): string => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  
  // For older messages, show time
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

/**
 * Extract filename from document message text
 */
const extractDocumentName = (text: string): string => {
  // Format: "User uploaded 📄 filename.txt at time"
  const match = text.match(/📄 ([^\s]+) at/);
  return match ? match[1] : 'Document';
};

interface MessageListProps {
  groupId: string;
}

/**
 * Message list component
 * @param {MessageListProps} props - Component props
 * @returns {JSX.Element} Message list
 */
export const MessageList: React.FC<MessageListProps> = ({ groupId }) => {
  const { theme, mode } = useTheme();
  const { user } = useAuth();
  const { messages, loading, error, refresh } = useMessages(groupId);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [loadingDocument, setLoadingDocument] = useState(false);

  // Handle document click
  const handleDocumentClick = async (documentId: string | null) => {
    if (!documentId || loadingDocument) return;
    
    setLoadingDocument(true);
    try {
      const document = await getDocumentById(documentId);
      if (document) {
        setSelectedDocument(document);
      }
    } catch (error) {
      console.error('Error loading document:', error);
    } finally {
      setLoadingDocument(false);
    }
  };

  const renderMessage = ({ item }: { item: MessageWithSender }) => {
    const isOwnMessage = item.sender_id === user?.id;

    return (
      <View
        style={[
          styles.messageContainer,
          isOwnMessage && styles.ownMessageContainer,
        ]}
      >
        {/* Message bubble */}
        <View
          style={[
            styles.messageBubble,
            { backgroundColor: isOwnMessage ? theme.colors.accent : theme.colors.card },
            isOwnMessage && styles.ownMessageBubble,
          ]}
        >
          {/* Sender name (not shown for own messages) */}
          {!isOwnMessage && item.sender && (
            <Text style={[styles.senderName, { color: theme.colors.accent }]}>
              {item.sender.display_name}
            </Text>
          )}

          {/* Message content based on type */}
          {item.content_type === 'photo' && (
            <TouchableOpacity 
              activeOpacity={0.9}
              onPress={() => setSelectedPhoto(item.media_url || '')}
            >
              <Image 
                source={{ uri: item.media_url || '' }} 
                style={styles.messageImage}
                onError={(e) => {
                  console.log('Image failed to load:', item.media_url);
                  // Don't log the full error object to avoid console spam
                }}
                defaultSource={require('../../../assets/icon.png')} // Fallback image
              />
              {item.text_content && (
                <Text
                  style={[
                    styles.caption,
                    { color: isOwnMessage ? (mode === 'night' ? '#000000' : '#FFFFFF') : theme.colors.text }
                  ]}
                >
                  {item.text_content}
                </Text>
              )}
            </TouchableOpacity>
          )}

          {item.content_type === 'document' && (
            <TouchableOpacity
              style={[
                styles.documentContainer, 
                { backgroundColor: isOwnMessage ? theme.colors.background + '40' : theme.colors.background + '20' },
                item.text_content?.includes('[Deleted]') && styles.deletedDocumentContainer
              ]}
              activeOpacity={item.text_content?.includes('[Deleted]') ? 1 : 0.7}
              disabled={item.text_content?.includes('[Deleted]')}
              onPress={() => !item.text_content?.includes('[Deleted]') && handleDocumentClick(item.document_id)}
            >
              <MaterialIcons 
                name={item.text_content?.includes('[Deleted]') ? "delete" : "description"} 
                size={32} 
                color={item.text_content?.includes('[Deleted]') ? theme.colors.placeholder : (isOwnMessage ? '#FFFFFF' : theme.colors.accent)} 
              />
              <View style={styles.documentInfo}>
                <Text
                  style={[
                    styles.documentText,
                    { color: isOwnMessage ? (mode === 'night' ? '#000000' : '#FFFFFF') : theme.colors.text },
                    item.text_content?.includes('[Deleted]') && styles.deletedDocumentText
                  ]}
                  numberOfLines={2}
                >
                  {item.text_content}
                </Text>
                {!item.text_content?.includes('[Deleted]') && (
                  <Text
                    style={[
                      styles.tapToViewText,
                      { color: isOwnMessage ? (mode === 'night' ? '#000000' : '#FFFFFF') + '80' : theme.colors.placeholder }
                    ]}
                  >
                    Tap to view
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          )}

          {/* Timestamp */}
          <Text
            style={[
              styles.timestamp,
              { color: isOwnMessage ? (mode === 'night' ? '#000000' : '#FFFFFF') + '80' : theme.colors.placeholder }
            ]}
          >
            {formatTimestamp(item.created_at)}
          </Text>
        </View>
      </View>
    );
  };

  // Show loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner />
        <Text style={[styles.loadingText, { color: theme.colors.placeholder }]}>
          Loading messages...
        </Text>
      </View>
    );
  }

  // Show error state
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialIcons name="error-outline" size={48} color={theme.colors.error} />
        <Text style={[styles.errorText, { color: theme.colors.text }]}>{error}</Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: theme.colors.accent }]}
          onPress={refresh}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.listContent, messages.length === 0 && styles.emptyContent]}
        inverted
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="chat-bubble-outline"
            title="No messages yet"
            description="Start the conversation by sending a photo or uploading a document"
          />
        }
        ListHeaderComponent={<View style={{ height: 50 }} />} // Spacer at bottom (header because inverted)
        onRefresh={refresh}
        refreshing={loading}
      />
      
      {/* Photo Viewer Overlay */}
      <PhotoViewerOverlay
        visible={!!selectedPhoto}
        photoUri={selectedPhoto || ''}
        onClose={() => setSelectedPhoto(null)}
      />
      
      {/* Document Viewer */}
      <DocumentViewer
        visible={!!selectedDocument}
        document={selectedDocument}
        onClose={() => setSelectedDocument(null)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  emptyContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  messageContainer: {
    marginVertical: 4,
    alignItems: 'flex-start',
  },
  ownMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: screenWidth * 0.75,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
  },
  ownMessageBubble: {
    borderBottomRightRadius: 4,
  },
  senderName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
  },
  documentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    minWidth: 200,
    gap: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentText: {
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontSize: 14,
    marginTop: 4,
  },
  timestamp: {
    fontSize: 12,
    marginTop: 4,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 24,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 12,
  },
  deletedDocumentContainer: {
    opacity: 0.6,
  },
  deletedDocumentText: {
    fontStyle: 'italic',
  },
  tapToViewText: {
    fontSize: 12,
    marginTop: 4,
  },
}); 