/**
 * @file useGroups.ts - Group management hook
 * @description Manages group data, membership, and real-time updates
 * @module hooks/useGroups
 */

import { useState, useEffect, useCallback, useRef } from 'react';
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

  // Store stable references to fetch functions for use in subscriptions
  const fetchUserGroupsRef = useRef<() => Promise<void>>();
  const fetchAllGroupsRef = useRef<() => Promise<void>>();

  /**
   * Fetch groups the current user is a member of
   */
  const fetchUserGroups = useCallback(async () => {
    if (!user) {
      console.log('[useGroups] No user, skipping fetch');
      return;
    }

    console.log('[useGroups] Fetching user groups for:', user.id);
    setLoading(true);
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

  // Update refs whenever callbacks change
  useEffect(() => {
    fetchUserGroupsRef.current = fetchUserGroups;
    fetchAllGroupsRef.current = fetchAllGroups;
  }, [fetchUserGroups, fetchAllGroups]);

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

  /**
   * Set up real-time subscriptions
   */
  useEffect(() => {
    if (!user) return;

    console.log('[useGroups] Setting up real-time subscriptions');

    // Clean up any existing channel first
    if (groupsChannel) {
      console.log('[useGroups] Cleaning up existing channel before creating new one');
      supabase.removeChannel(groupsChannel);
      setGroupsChannel(null);
    }

    // Create a unique channel name for this user
    const channelName = `groups-changes-${user.id}`;
    
    const channel = supabase.channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'groups'
        },
        (payload: RealtimePostgresChangesPayload<Group>) => {
          console.log('[useGroups] Group change:', payload.eventType, payload.new);
          fetchUserGroupsRef.current?.(); // Refresh on any group change
          fetchAllGroupsRef.current?.(); // Also refresh all groups for discovery
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_members'
        },
        (payload: RealtimePostgresChangesPayload<GroupMember>) => {
          console.log('[useGroups] Member change:', payload.eventType);
          fetchUserGroupsRef.current?.(); // Refresh on any member change
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        },
        async (payload: any) => {
          const newMessage = payload.new;
          console.log('[useGroups] New message in group:', newMessage.group_id);
          
          // Simply refresh the groups to get the latest hasUnread status
          // This is more reliable than trying to update state manually
          fetchUserGroupsRef.current?.();
        }
      )
      .subscribe((status, error) => {
        console.log('[useGroups] Subscription status:', status);
        if (error) {
          console.error('[useGroups] Subscription error:', error);
        }
        if (status === 'SUBSCRIBED') {
          console.log('[useGroups] Successfully subscribed to real-time updates');
        }
      });

    setGroupsChannel(channel);

    // Cleanup
    return () => {
      console.log('[useGroups] Cleaning up subscriptions');
      if (channel) {
        console.log('[useGroups] Channel state before cleanup:', channel.state);
        supabase.removeChannel(channel);
      }
    };
  }, [user?.id]); // Only re-subscribe when user changes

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