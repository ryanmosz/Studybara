/**
 * @file useMessages.ts - Hook for fetching and managing messages
 * @description Fetches messages for a group with sender information
 * @module hooks/useMessages
 */

import { useState, useEffect, useRef } from 'react';
import { supabase } from '../services/supabase';
import { Message, Profile } from '../types/database';
import { RealtimeChannel } from '@supabase/supabase-js';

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
  const channelRef = useRef<RealtimeChannel | null>(null);
  const profilesCacheRef = useRef<Map<string, Profile>>(new Map());

  useEffect(() => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    fetchMessages();
    setupRealtimeSubscription();

    // Cleanup function
    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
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
        // Also update the cache
        profilesCacheRef.current.set(profile.id, profile);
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
   * Set up real-time subscription for new messages
   */
  const setupRealtimeSubscription = () => {
    // Remove existing channel if any
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    // Create new channel for this group
    const channel = supabase
      .channel(`messages:${groupId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`
        },
        (payload) => {
          console.log('🔔 Real-time INSERT event:', payload);
          handleNewMessage(payload);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`
        },
        (payload) => {
          console.log('🔔 Real-time UPDATE event:', payload);
          handleMessageUpdate(payload);
        }
      )
      .subscribe((status) => {
        console.log(`📡 Subscription status for group ${groupId}:`, status);
        if (status === 'SUBSCRIBED') {
          console.log(`✅ Real-time subscription active for group ${groupId}`);
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Real-time subscription error');
        }
      });

    channelRef.current = channel;
  };

  /**
   * Handle message update from real-time subscription
   */
  const handleMessageUpdate = async (payload: any) => {
    const updatedMessage = payload.new as Message;
    const oldMessage = payload.old as Message;
    
    console.log('📝 Message updated:', updatedMessage.id);
    console.log('Old message:', oldMessage);
    console.log('New message:', updatedMessage);

    // Update the message in our list
    setMessages(current => 
      current.map(msg => 
        msg.id === updatedMessage.id 
          ? { 
              ...msg, 
              ...updatedMessage,
              sender: msg.sender // Keep the existing sender info
            }
          : msg
      )
    );
  };

  /**
   * Handle new message from real-time subscription
   */
  const handleNewMessage = async (payload: any) => {
    const newMessage = payload.new as Message;
    
    // Only process photo and document messages
    if (!['photo', 'document'].includes(newMessage.content_type || '')) {
      return;
    }

    console.log('📩 New message received:', newMessage.id);

    // Check if we already have this message (avoid duplicates)
    setMessages(current => {
      if (current.some(msg => msg.id === newMessage.id)) {
        return current;
      }

      // Check if we have the sender profile in cache
      let senderProfile = profilesCacheRef.current.get(newMessage.sender_id || '');
      
      // If not in cache, we'll need to fetch it
      if (!senderProfile && newMessage.sender_id) {
        fetchSenderProfile(newMessage.sender_id);
      }

      // Add the new message with cached profile (or undefined)
      const messageWithSender: MessageWithSender = {
        ...newMessage,
        sender: senderProfile
      };

      // Insert at beginning since list is inverted (newest first)
      return [messageWithSender, ...current];
    });
  };

  /**
   * Fetch a single sender profile
   */
  const fetchSenderProfile = async (senderId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, display_name, email')
      .eq('id', senderId)
      .single();

    if (data && !error) {
      // Update cache
      profilesCacheRef.current.set(senderId, data);
      
      // Update the message with the fetched profile
      setMessages(current => 
        current.map(msg => 
          msg.sender_id === senderId 
            ? { ...msg, sender: data }
            : msg
        )
      );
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