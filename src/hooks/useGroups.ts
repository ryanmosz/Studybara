/**
 * @file useGroups.ts - Group management hook
 * @description Manages group data, membership, and real-time updates
 * @module hooks/useGroups
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import { useAuth } from './useAuth';
import type { Group, GroupMember, Profile } from '../types/database';
import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';

// Extended group type with computed properties
export interface GroupWithMeta extends Group {
  memberCount?: number;
  hasUnread?: boolean;
  lastMessage?: {
    created_at: string;
    content_type: string;
    text_content?: string;
  };
  members?: (GroupMember & { profile?: Profile })[];
}

/**
 * Hook for managing groups and memberships
 * @returns Group management functions and state
 */
export const useGroups = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState<GroupWithMeta[]>([]);
  const [allGroups, setAllGroups] = useState<GroupWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [groupsChannel, setGroupsChannel] = useState<RealtimeChannel | null>(null);
  const [updateTrigger, setUpdateTrigger] = useState(0); // Force update trigger

  /**
   * Fetch groups the current user is a member of
   */
  const fetchUserGroups = useCallback(async (silent = false) => {
    if (!user) {
      console.log('[useGroups] No user, skipping fetch');
      return;
    }

    console.log('[useGroups] Fetching user groups for:', user.id);
    
    // Only show loading indicator if not a silent refresh
    if (!silent) {
      setLoading(true);
    }
    setError(null);

    try {
      // Get user's groups with member info
      const { data: userGroups, error: groupsError } = await supabase
        .from('groups')
        .select(`
          *,
          group_members!inner(
            user_id,
            last_read,
            is_admin
          )
        `)
        .eq('group_members.user_id', user.id)
        .order('updated_at', { ascending: false });

      if (groupsError) throw groupsError;

      console.log('[useGroups] Fetched groups:', userGroups?.length || 0);

      // Process groups to add metadata
      const processedGroups = await Promise.all(
        (userGroups || []).map(async (group) => {
          // Get member count
          const { count: memberCount } = await supabase
            .from('group_members')
            .select('*', { count: 'exact', head: true })
            .eq('group_id', group.id);

          // Get user's last read timestamp
          const userMembership = group.group_members?.find(
            (m: any) => m.user_id === user.id
          );
          const lastRead = userMembership?.last_read;

          // Get latest message for this group
          const { data: messages } = await supabase
            .from('messages')
            .select('created_at, content_type, text_content')
            .eq('group_id', group.id)
            .order('created_at', { ascending: false })
            .limit(1);

          const latestMessage = messages?.[0];

          // Check if there are unread messages
          // If lastRead is null, user has never read messages, so any message is unread
          const hasUnread = latestMessage && (!lastRead || new Date(latestMessage.created_at) > new Date(lastRead));

          return {
            ...group,
            memberCount,
            hasUnread,
            lastMessage: latestMessage,
            group_members: undefined // Remove from final object
          } as GroupWithMeta;
        })
      );

      setGroups(processedGroups);
    } catch (err) {
      console.error('[useGroups] Error fetching groups:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch groups');
    } finally {
      setLoading(false);
    }
  }, [user]);

  /**
   * Fetch all groups for discovery
   */
  const fetchAllGroups = useCallback(async () => {
    console.log('[useGroups] Fetching all groups for discovery');
    
    try {
      const { data: allGroupsData, error: allGroupsError } = await supabase
        .from('groups')
        .select('*')
        .order('created_at', { ascending: false });

      if (allGroupsError) throw allGroupsError;

      console.log('[useGroups] Fetched all groups:', allGroupsData?.length || 0);
      setAllGroups(allGroupsData || []);
    } catch (err) {
      console.error('[useGroups] Error fetching all groups:', err);
    }
  }, []);

  /**
   * Set up real-time subscriptions - moved after ref initialization
   */
  useEffect(() => {
    if (!user) {
      console.log('[useGroups] No user, skipping subscription');
      return;
    }

    console.log('[useGroups] Setting up real-time subscriptions for user:', user.id);

    // Clean up any existing channel first
    if (groupsChannel) {
      console.log('[useGroups] Cleaning up existing channel');
      supabase.removeChannel(groupsChannel);
    }

    // Create a simple channel just for new messages
    const channelName = `user-groups-${user.id}-${Date.now()}`; // Add timestamp to ensure uniqueness
    
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        },
        async (payload: any) => {
          console.log('[useGroups] New message detected:', {
            groupId: payload.new.group_id,
            senderId: payload.new.sender_id,
            type: payload.new.content_type,
            time: new Date().toLocaleTimeString()
          });
          
          // Just call fetchUserGroups directly - it's memoized with useCallback
          console.log('[useGroups] Refreshing groups...');
          await fetchUserGroups(true); // Silent refresh - no loading indicator
          
          // Force a state update to ensure React re-renders
          setUpdateTrigger(prev => prev + 1);
        }
      )
      .subscribe((status, error) => {
        console.log('[useGroups] Subscription status:', status);
        if (error) {
          console.error('[useGroups] Subscription error:', error);
        }
      });

    setGroupsChannel(channel);

    // Cleanup
    return () => {
      console.log('[useGroups] Cleaning up subscription');
      supabase.removeChannel(channel);
    };
  }, [user?.id, fetchUserGroups]); // Include fetchUserGroups in dependencies

  // Separate effect for group/member changes (less critical for real-time)
  useEffect(() => {
    if (!user) return;

    // Poll for group changes less frequently
    const interval = setInterval(() => {
      fetchUserGroups(true); // Silent refresh
      fetchAllGroups();
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [user?.id, fetchUserGroups, fetchAllGroups]);

  // Initial data fetch
  useEffect(() => {
    if (user) {
      fetchUserGroups();
      fetchAllGroups();
    } else {
      setGroups([]);
      setAllGroups([]);
      setLoading(false);
    }
  }, [user, fetchUserGroups, fetchAllGroups]);

  /**
   * Create a new group
   */
  const createGroup = useCallback(async (
    memberUserIds: string[],
    name?: string,
    description?: string
  ) => {
    if (!user) throw new Error('Must be logged in to create groups');

    console.log('[useGroups] Creating group:', { memberUserIds, name, description });

    try {
      // Determine if this is a direct message (2-person group)
      const isDirectMessage = memberUserIds.length === 1;

      // Create the group
      const { data: newGroup, error: groupError } = await supabase
        .from('groups')
        .insert({
          name: name || (isDirectMessage ? null : 'New Group'),
          description,
          is_direct_message: isDirectMessage,
          created_by: user.id
        })
        .select()
        .single();

      if (groupError) throw groupError;

      console.log('[useGroups] Created group:', newGroup.id);

      // Add creator as admin member
      const { error: creatorError } = await supabase
        .from('group_members')
        .insert({
          group_id: newGroup.id,
          user_id: user.id,
          is_admin: true
        });

      if (creatorError) throw creatorError;

      // Add other members
      const memberInserts = memberUserIds.map(userId => ({
        group_id: newGroup.id,
        user_id: userId,
        is_admin: false
      }));

      if (memberInserts.length > 0) {
        const { error: membersError } = await supabase
          .from('group_members')
          .insert(memberInserts);

        if (membersError) throw membersError;
      }

      console.log('[useGroups] Added members to group:', newGroup.id);

      // Refresh groups list
      await fetchUserGroups();

      return newGroup;
    } catch (err) {
      console.error('[useGroups] Error creating group:', err);
      throw err;
    }
  }, [user, fetchUserGroups]);

  /**
   * Join an existing group
   */
  const joinGroup = useCallback(async (groupId: string) => {
    if (!user) throw new Error('Must be logged in to join groups');

    console.log('[useGroups] Joining group:', groupId);

    try {
      const { error } = await supabase
        .from('group_members')
        .insert({
          group_id: groupId,
          user_id: user.id,
          is_admin: false
        });

      if (error) {
        // Check if already a member
        if (error.code === '23505') {
          console.log('[useGroups] Already a member of group:', groupId);
          return;
        }
        throw error;
      }

      console.log('[useGroups] Successfully joined group:', groupId);

      // Refresh groups list
      await fetchUserGroups();
    } catch (err) {
      console.error('[useGroups] Error joining group:', err);
      throw err;
    }
  }, [user, fetchUserGroups]);

  /**
   * Leave a group
   */
  const leaveGroup = useCallback(async (groupId: string) => {
    if (!user) throw new Error('Must be logged in to leave groups');

    console.log('[useGroups] Leaving group:', groupId);

    try {
      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('group_id', groupId)
        .eq('user_id', user.id);

      if (error) throw error;

      console.log('[useGroups] Successfully left group:', groupId);

      // Refresh groups list
      await fetchUserGroups();
    } catch (err) {
      console.error('[useGroups] Error leaving group:', err);
      throw err;
    }
  }, [user, fetchUserGroups]);

  /**
   * Update user's last read timestamp for a group
   */
  const markGroupAsRead = useCallback(async (groupId: string) => {
    if (!user) return;

    console.log('[useGroups] Marking group as read:', groupId);

    try {
      const { error } = await supabase
        .from('group_members')
        .update({ last_read: new Date().toISOString() })
        .eq('group_id', groupId)
        .eq('user_id', user.id);

      if (error) throw error;

      // Update local state
      setGroups(prev => prev.map(group => 
        group.id === groupId 
          ? { ...group, hasUnread: false }
          : group
      ));
    } catch (err) {
      console.error('[useGroups] Error marking group as read:', err);
    }
  }, [user]);

  return {
    groups,
    allGroups,
    loading,
    error,
    createGroup,
    joinGroup,
    leaveGroup,
    markGroupAsRead,
    refreshGroups: fetchUserGroups,
    refreshAllGroups: fetchAllGroups
  };
}; 