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
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { EmptyState } from '../ui/cards/EmptyState';
import { PhotoViewerOverlay } from '../ui/media/PhotoViewerOverlay';

const { width: screenWidth } = Dimensions.get('window');

// Message types
export type MessageType = 'text' | 'photo' | 'video' | 'document';

export interface Message {
  id: string;
  type: MessageType;
  content: string; // text content or media URL
  caption?: string; // for media messages
  senderName: string;
  senderId: string;
  timestamp: Date;
  documentName?: string; // for document type
  documentSize?: number; // in bytes
  videoDuration?: number; // in seconds
}

// Mock messages for UI development
const mockMessages: Message[] = [
  {
    id: '1',
    type: 'text',
    content: 'Hey everyone! Did anyone finish the homework for tomorrow?',
    senderName: 'Alice Johnson',
    senderId: 'user1',
    timestamp: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
  },
  {
    id: '2',
    type: 'photo',
    content: 'https://picsum.photos/300/400',
    caption: 'Here are my notes from today\'s lecture',
    senderName: 'You',
    senderId: 'currentUser',
    timestamp: new Date(Date.now() - 45 * 60 * 1000), // 45 mins ago
  },
  {
    id: '3',
    type: 'text',
    content: 'Thanks! That\'s really helpful 🙏',
    senderName: 'Bob Smith',
    senderId: 'user2',
    timestamp: new Date(Date.now() - 40 * 60 * 1000), // 40 mins ago
  },
  {
    id: '4',
    type: 'document',
    content: 'https://example.com/doc.pdf',
    documentName: 'Chapter_3_Summary.txt',
    documentSize: 2457600, // 2.4MB
    senderName: 'Carol Davis',
    senderId: 'user3',
    timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 mins ago
  },
  {
    id: '5',
    type: 'video',
    content: 'https://example.com/video.mp4',
    caption: 'Professor explaining the key concept',
    videoDuration: 180, // 3 minutes
    senderName: 'David Lee',
    senderId: 'user4',
    timestamp: new Date(Date.now() - 20 * 60 * 1000), // 20 mins ago
  },
  {
    id: '6',
    type: 'text',
    content: 'Anyone want to study together at the library later?',
    senderName: 'You',
    senderId: 'currentUser',
    timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 mins ago
  },
];

/**
 * Format timestamp for display
 */
const formatTimestamp = (date: Date): string => {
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
 * Format file size for display
 */
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * Format video duration for display
 */
const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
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
  const currentUserId = 'currentUser'; // Mock current user ID
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = item.senderId === currentUserId;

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
          {!isOwnMessage && (
            <Text style={[styles.senderName, { color: theme.colors.accent }]}>
              {item.senderName}
            </Text>
          )}

          {/* Message content based on type */}
          {item.type === 'text' && (
            <Text
              style={[
                styles.messageText,
                { color: isOwnMessage ? (mode === 'night' ? '#000000' : '#FFFFFF') : theme.colors.text }
              ]}
            >
              {item.content}
            </Text>
          )}

          {item.type === 'photo' && (
            <TouchableOpacity 
              activeOpacity={0.9}
              onPress={() => setSelectedPhoto(item.content)}
            >
              <Image source={{ uri: item.content }} style={styles.messageImage} />
              {item.caption && (
                <Text
                  style={[
                    styles.caption,
                    { color: isOwnMessage ? (mode === 'night' ? '#000000' : '#FFFFFF') : theme.colors.text }
                  ]}
                >
                  {item.caption}
                </Text>
              )}
            </TouchableOpacity>
          )}

          {item.type === 'video' && (
            <TouchableOpacity
              style={[styles.videoContainer, { backgroundColor: theme.colors.background }]}
              activeOpacity={0.9}
            >
              <MaterialIcons name="play-circle-filled" size={48} color={theme.colors.accent} />
              <Text style={[styles.videoDuration, { color: theme.colors.text }]}>
                {formatDuration(item.videoDuration || 0)}
              </Text>
              {item.caption && (
                <Text
                  style={[
                    styles.caption,
                    { color: isOwnMessage ? (mode === 'night' ? '#000000' : '#FFFFFF') : theme.colors.text }
                  ]}
                >
                  {item.caption}
                </Text>
              )}
            </TouchableOpacity>
          )}

          {item.type === 'document' && (
            <TouchableOpacity
              style={[styles.documentContainer, { backgroundColor: theme.colors.background + '20' }]}
              activeOpacity={0.9}
            >
              <MaterialIcons name="description" size={32} color={theme.colors.accent} />
              <View style={styles.documentInfo}>
                <Text
                  style={[
                    styles.documentName,
                    { color: isOwnMessage ? (mode === 'night' ? '#000000' : '#FFFFFF') : theme.colors.text }
                  ]}
                  numberOfLines={1}
                >
                  {item.documentName}
                </Text>
                <Text
                  style={[
                    styles.documentSize,
                    { color: isOwnMessage ? (mode === 'night' ? '#000000' : '#FFFFFF') : theme.colors.placeholder }
                  ]}
                >
                  {formatFileSize(item.documentSize || 0)}
                </Text>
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
            {formatTimestamp(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <>
      <FlatList
        data={mockMessages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.listContent, mockMessages.length === 0 && styles.emptyContent]}
        inverted
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="chat-bubble-outline"
            title="No messages yet"
            description="Start the conversation by sending a photo or message"
          />
        }
      />
      
      {/* Photo Viewer Overlay */}
      <PhotoViewerOverlay
        visible={!!selectedPhoto}
        photoUri={selectedPhoto || ''}
        onClose={() => setSelectedPhoto(null)}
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
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
  },
  videoContainer: {
    width: 200,
    height: 150,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  videoDuration: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    fontSize: 12,
    fontWeight: '600',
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
  documentName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  documentSize: {
    fontSize: 12,
  },
  caption: {
    fontSize: 14,
    marginTop: 4,
  },
  timestamp: {
    fontSize: 12,
    marginTop: 4,
  },
}); 