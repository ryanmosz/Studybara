/**
 * @file GroupListScreen.tsx - Main group list interface
 * @description Displays list of user's groups and group discovery with full UI
 * @module screens/main
 */

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  FlatList,
  TouchableOpacity,
  SectionList,
  Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useGroups } from '../../hooks/useGroups';
import { GroupDetailScreen } from './GroupDetailScreen';
import { EmptyState } from '../../components/ui/cards/EmptyState';
import { LoadingIndicator } from '../../components/ui/status/LoadingIndicator';
import { CreateGroupModal } from '../../components/groups/CreateGroupModal';
import { JoinGroupModal } from '../../components/groups/JoinGroupModal';
import type { GroupWithMeta } from '../../hooks/useGroups';

/**
 * Format timestamp for display
 */
const formatTimestamp = (date: Date | string): string => {
  const timestamp = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - timestamp.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  return `${days}d`;
};

interface GroupListScreenProps {
  onNavigateToCamera?: (groupId?: string, groupName?: string) => void;
}

/**
 * Main screen displaying user's groups and group discovery
 * @returns {JSX.Element} GroupListScreen component
 */
export const GroupListScreen: React.FC<GroupListScreenProps> = ({ onNavigateToCamera }) => {
  const { theme, mode } = useTheme();
  const { groups, allGroups, loading, joinGroup, markGroupAsRead } = useGroups();
  const [showAllGroups, setShowAllGroups] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<GroupWithMeta | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedJoinGroup, setSelectedJoinGroup] = useState<GroupWithMeta | null>(null);

  // If a group is selected, show the detail screen
  if (selectedGroup) {
    return (
      <GroupDetailScreen
        groupId={selectedGroup.id}
        groupName={selectedGroup.name || 'Group'}
        onBack={() => setSelectedGroup(null)}
        onNavigateToCamera={onNavigateToCamera}
      />
    );
  }

  const renderGroupItem = ({ item }: { item: GroupWithMeta }) => (
    <TouchableOpacity 
      style={[styles.groupItem, { backgroundColor: theme.colors.card }]}
      onPress={() => {
        console.log('[GroupListScreen] Navigate to group:', item.name);
        // Mark as read when opening
        if (item.hasUnread) {
          markGroupAsRead(item.id);
        }
        setSelectedGroup(item);
      }}
    >
      {/* Avatar/Icon */}
      <View style={[styles.avatar, { backgroundColor: theme.colors.accent + '20' }]}>
        <MaterialIcons 
          name={item.is_direct_message ? 'person' : 'group'} 
          size={24} 
          color={theme.colors.accent} 
        />
      </View>
      
      {/* Group Info */}
      <View style={styles.groupInfo}>
        <View style={styles.groupHeader}>
          <Text style={[styles.groupName, { color: theme.colors.text }]}>
            {item.name || 'Unnamed Group'}
          </Text>
          {item.lastMessage && (
            <Text style={[styles.timestamp, { color: theme.colors.placeholder }]}>
              {formatTimestamp(item.lastMessage.created_at)}
            </Text>
          )}
        </View>
        
        <View style={styles.groupSubInfo}>
          {item.lastMessage ? (
            <Text 
              style={[styles.lastMessage, { color: theme.colors.placeholder }]} 
              numberOfLines={1}
            >
              {item.lastMessage.text_content || `[${item.lastMessage.content_type}]`}
            </Text>
          ) : (
            <Text style={[styles.memberCount, { color: theme.colors.placeholder }]}>
              {item.memberCount || 0} members
            </Text>
          )}
        </View>
      </View>
      
      {/* Unread Indicator */}
      {item.hasUnread && (
        <View style={[styles.unreadDot, { backgroundColor: theme.colors.accent }]} />
      )}
    </TouchableOpacity>
  );

  const renderAllGroupItem = ({ item }: { item: GroupWithMeta }) => {
    // Check if user is already a member of this group
    const isJoined = groups.some(g => g.id === item.id);
    
    return (
      <View style={[styles.allGroupItem, { backgroundColor: theme.colors.card }]}>
        <View style={styles.allGroupInfo}>
          <Text style={[styles.groupName, { color: theme.colors.text }]}>
            {item.name || 'Unnamed Group'}
          </Text>
          <Text style={[styles.memberCount, { color: theme.colors.placeholder }]}>
            {item.memberCount || 0} members
          </Text>
          {item.description && (
            <Text 
              style={[styles.groupDescription, { color: theme.colors.placeholder }]} 
              numberOfLines={2}
            >
              {item.description}
            </Text>
          )}
        </View>
        
        {!isJoined && (
          <TouchableOpacity 
            style={[styles.joinButton, { backgroundColor: theme.colors.accent }]}
            onPress={() => {
              setSelectedJoinGroup(item);
              setShowJoinModal(true);
            }}
          >
            <Text style={[styles.joinButtonText, { color: mode === 'night' ? '#000000' : '#FFFFFF' }]}>
              Join
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const sections = [
    {
      title: 'Your Groups',
      data: groups,
      renderItem: renderGroupItem,
    },
    {
      title: 'All Groups',
      data: showAllGroups ? allGroups.filter(g => !groups.some(ug => ug.id === g.id)) : [],
      renderItem: renderAllGroupItem,
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Groups
        </Text>
      </View>
      
      {loading ? (
        <LoadingIndicator message="Loading groups..." />
      ) : groups.length === 0 && allGroups.length === 0 ? (
        <View style={styles.emptyContainer}>
          <EmptyState
            icon="groups"
            title="No groups yet"
            description="Create or join a group to start collaborating"
          />
        </View>
      ) : (
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => {
          if (section.title === 'All Groups') {
            return (
              <TouchableOpacity
                style={[styles.sectionHeader, { backgroundColor: theme.colors.background }]}
                onPress={() => setShowAllGroups(!showAllGroups)}
              >
                <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                  {section.title}
                </Text>
                <MaterialIcons 
                  name={showAllGroups ? 'expand-less' : 'expand-more'} 
                  size={24} 
                  color={theme.colors.text} 
                />
              </TouchableOpacity>
            );
          }
          
          return (
            <View style={[styles.sectionHeader, { backgroundColor: theme.colors.background }]}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                {section.title}
              </Text>
            </View>
          );
        }}
        renderSectionFooter={() => <View style={styles.sectionFooter} />}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
      />
      )}
      
      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.accent }]}
        onPress={() => setShowCreateModal(true)}
      >
        <MaterialIcons name="add" size={28} color={mode === 'night' ? '#000000' : '#FFFFFF'} />
      </TouchableOpacity>
      
      {/* Modals */}
      <CreateGroupModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateSuccess={() => {
          console.log('[GroupListScreen] Group created successfully');
        }}
      />
      
      <JoinGroupModal
        visible={showJoinModal}
        groupName={selectedJoinGroup?.name || ''}
        groupDescription={selectedJoinGroup?.description}
        memberCount={selectedJoinGroup?.memberCount}
        onClose={() => {
          setShowJoinModal(false);
          setSelectedJoinGroup(null);
        }}
        onJoin={async () => {
          if (selectedJoinGroup) {
            console.log('[GroupListScreen] Joining group:', selectedJoinGroup.name);
            try {
              await joinGroup(selectedJoinGroup.id);
              setShowJoinModal(false);
              setSelectedJoinGroup(null);
            } catch (error) {
              console.error('[GroupListScreen] Error joining group:', error);
              Alert.alert(
                'Error',
                'Failed to join group. You may already be a member or the group may no longer exist.',
                [{ text: 'OK' }]
              );
            }
          }
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  sectionFooter: {
    height: 8,
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupInfo: {
    flex: 1,
    marginLeft: 12,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
  },
  groupSubInfo: {
    flexDirection: 'row',
  },
  lastMessage: {
    fontSize: 14,
    flex: 1,
  },
  memberCount: {
    fontSize: 14,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: 8,
  },
  allGroupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
  },
  allGroupInfo: {
    flex: 1,
  },
  groupDescription: {
    fontSize: 13,
    marginTop: 4,
  },
  joinButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  joinButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 50,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
}); 