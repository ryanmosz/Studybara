/**
 * @file useMessages.ts - Hook for fetching and managing messages
 * @description Fetches messages for a group with sender information
 * @module hooks/useMessages
 */

import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { Message, Profile } from '../types/database';

/**
 * Message with sender profile information
 */
export interface MessageWithSender extends Message {
  sender?: Profile;
}

/**
 * Hook to fetch and manage messages for a group
 * @param groupId - The group ID to fetch messages for
 * @returns Messages array, loading state, and error state
 */
export const useMessages = (groupId: string) => {
  const [messages, setMessages] = useState<MessageWithSender[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    fetchMessages();
  }, [groupId]);

  /**
   * Fetch messages for the group with sender information
   */
  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError(null);

      // First fetch messages
      const { data: messagesData, error: fetchError } = await supabase
        .from('messages')
        .select('*')
        .eq('group_id', groupId)
        .in('content_type', ['photo', 'document']) // Only get supported types
        .order('created_at', { ascending: false }); // Newest first for inverted list

      if (fetchError) {
        console.error('Error fetching messages:', fetchError);
        setError('Failed to load messages');
        return;
      }

      if (!messagesData || messagesData.length === 0) {
        setMessages([]);
        return;
      }

      // Get unique sender IDs
      const senderIds = [...new Set(messagesData.map(m => m.sender_id).filter(Boolean))];

      // Fetch sender profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, display_name, email')
        .in('id', senderIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
      }

      // Create a map of profiles by ID
      const profilesMap = new Map<string, Profile>();
      (profilesData || []).forEach(profile => {
        profilesMap.set(profile.id, profile);
      });

      // Combine messages with sender data
      const messagesWithSenders: MessageWithSender[] = messagesData.map(msg => ({
        ...msg,
        sender: msg.sender_id ? profilesMap.get(msg.sender_id) : undefined
      }));

      setMessages(messagesWithSenders);
      console.log(`✅ Loaded ${messagesWithSenders.length} messages for group`);
    } catch (err) {
      console.error('Unexpected error in fetchMessages:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Refresh messages (useful for pull-to-refresh)
   */
  const refresh = () => {
    fetchMessages();
  };

  return {
    messages,
    loading,
    error,
    refresh
  };
}; 