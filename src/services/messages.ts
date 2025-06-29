/**
 * @file messages.ts - Message service for Supabase operations
 * @description Handles photo and document messages only - no standalone text messages
 * @module services/messages
 */

import { supabase, getCurrentUser } from './supabase';
import { Message } from '../types/database';

/**
 * Message content structure for supported message types
 * Only photo and document messages are supported
 */
export interface MessageContent {
  type: 'photo' | 'document';
  mediaUrl?: string;      // Required for photos
  caption?: string;       // Optional caption for photos
  documentId?: string;    // Required for document messages
  documentName?: string;  // For document display
}

/**
 * Send a message to a group
 * @param groupId - The ID of the group to send to
 * @param content - The message content (photo or document)
 * @returns The created message or null if error
 */
export const sendMessage = async (
  groupId: string,
  content: MessageContent
): Promise<Message | null> => {
  try {
    // Get current user
    const user = await getCurrentUser();
    if (!user) {
      console.error('No authenticated user found');
      return null;
    }

    // Build message data based on type
    const messageData: any = {
      group_id: groupId,
      sender_id: user.id,
      content_type: content.type,
      created_at: new Date().toISOString(),
    };

    // Add type-specific fields
    if (content.type === 'photo') {
      if (!content.mediaUrl) {
        console.error('Photo message requires mediaUrl');
        return null;
      }
      messageData.media_url = content.mediaUrl;
      messageData.text_content = content.caption || null;
    } else if (content.type === 'document') {
      if (!content.documentId) {
        console.error('Document message requires documentId');
        return null;
      }
      messageData.document_id = content.documentId;
      // Auto-generated text for document messages
      const displayName = await getUserDisplayName(user.id);
      const time = new Date().toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit' 
      });
      messageData.text_content = `${displayName} uploaded 📄 ${content.documentName || 'document'} at ${time}`;
    }

    // Insert message
    const { data, error } = await supabase
      .from('messages')
      .insert(messageData)
      .select()
      .single();

    if (error) {
      console.error('Error sending message:', error);
      return null;
    }

    console.log(`✅ Message sent successfully: ${content.type} to group ${groupId}`);
    return data as Message;
  } catch (error) {
    console.error('Unexpected error in sendMessage:', error);
    return null;
  }
};

/**
 * Send a photo message with optional caption
 * @param groupId - The group to send to
 * @param mediaUrl - URL of the photo (from camera/storage)
 * @param caption - Optional text caption
 * @returns The created message or null if error
 */
export const sendPhotoMessage = async (
  groupId: string,
  mediaUrl: string,
  caption?: string
): Promise<Message | null> => {
  return sendMessage(groupId, {
    type: 'photo',
    mediaUrl,
    caption,
  });
};

/**
 * Send a document notification message
 * Called automatically when a document is uploaded
 * @param groupId - The group to send to
 * @param documentId - ID of the uploaded document
 * @param documentName - Name of the document file
 * @returns The created message or null if error
 */
export const sendDocumentMessage = async (
  groupId: string,
  documentId: string,
  documentName: string
): Promise<Message | null> => {
  return sendMessage(groupId, {
    type: 'document',
    documentId,
    documentName,
  });
};

/**
 * Helper to get user display name
 * @param userId - The user's ID
 * @returns Display name or 'Unknown User'
 */
const getUserDisplayName = async (userId: string): Promise<string> => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', userId)
      .single();

    if (error || !data) {
      console.warn('Could not fetch user display name:', error);
      return 'Unknown User';
    }

    return data.display_name;
  } catch (error) {
    console.error('Error fetching display name:', error);
    return 'Unknown User';
  }
};

// Log service initialization
console.log('✅ Messages service initialized'); 