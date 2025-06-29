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
  SectionList
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { GroupDetailScreen } from './GroupDetailScreen';
import { EmptyState } from '../../components/ui/cards/EmptyState';
import { LoadingIndicator } from '../../components/ui/status/LoadingIndicator';
import { CreateGroupModal } from '../../components/groups/CreateGroupModal';
import { JoinGroupModal } from '../../components/groups/JoinGroupModal';

// Mock data types
interface Group {
  id: string;
  name: string;
  hasUnread: boolean;
  isDirect?: boolean;
  memberCount?: number;
  description?: string;
  lastMessage?: {
    text: string;
    timestamp: Date;
  };
}

// Mock data for groups
const mockUserGroups: Group[] = [
  { 
    id: '1', 
    name: 'CS 101 Study Group', 
    hasUnread: true, 
    memberCount: 8,
    lastMessage: {
      text: 'Anyone doing the homework?',
      timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 mins ago
    }
  },
  { 
    id: '2', 
    name: 'John Doe', 
    hasUnread: false, 
    isDirect: true,
    lastMessage: {
      text: 'Thanks for the notes!',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    }
  },
  { 
    id: '3', 
    name: 'Math 201 Group', 
    hasUnread: true, 
    memberCount: 5,
    lastMessage: {
      text: 'Exam is next week',
      timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 mins ago
    }
  },
  { 
    id: '4', 
    name: 'Sarah Wilson', 
    hasUnread: false, 
    isDirect: true,
    lastMessage: {
      text: 'See you in class!',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    }
  },
];

const mockAllGroups: Group[] = [
  { 
    id: '5', 
    name: 'Physics 301', 
    hasUnread: false, 
    memberCount: 12,
    description: 'Advanced physics course study group focusing on quantum mechanics and relativity'
  },
  { 
    id: '6', 
    name: 'Chemistry Lab Partners', 
    hasUnread: false, 
    memberCount: 4,
    description: 'Small group for chemistry lab collaboration and report writing'
  },
  { 
    id: '7', 
    name: 'Study Cafe Regulars', 
    hasUnread: false, 
    memberCount: 15,
    description: 'Regular meetup group at campus cafe for focused study sessions'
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
  const [showAllGroups, setShowAllGroups] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [isLoading, setIsLoading] = useState(false); // Mock loading state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedJoinGroup, setSelectedJoinGroup] = useState<Group | null>(null);

  // If a group is selected, show the detail screen
  if (selectedGroup) {
    return (
      <GroupDetailScreen
        groupId={selectedGroup.id}
        groupName={selectedGroup.name}
        onBack={() => setSelectedGroup(null)}
        onNavigateToCamera={onNavigateToCamera}
      />
    );
  }

  const renderGroupItem = ({ item }: { item: Group }) => (
    <TouchableOpacity 
      style={[styles.groupItem, { backgroundColor: theme.colors.card }]}
      onPress={() => {
        console.log('Navigate to group:', item.name);
        setSelectedGroup(item); // Temporarily show detail screen
      }}
    >
      {/* Avatar/Icon */}
      <View style={[styles.avatar, { backgroundColor: theme.colors.accent + '20' }]}>
        <MaterialIcons 
          name={item.isDirect ? 'person' : 'group'} 
          size={24} 
          color={theme.colors.accent} 
        />
      </View>
      
      {/* Group Info */}
      <View style={styles.groupInfo}>
        <View style={styles.groupHeader}>
          <Text style={[styles.groupName, { color: theme.colors.text }]}>
            {item.name}
          </Text>
          {item.lastMessage && (
            <Text style={[styles.timestamp, { color: theme.colors.placeholder }]}>
              {formatTimestamp(item.lastMessage.timestamp)}
            </Text>
          )}
        </View>
        
        <View style={styles.groupSubInfo}>
          {item.lastMessage ? (
            <Text 
              style={[styles.lastMessage, { color: theme.colors.placeholder }]} 
              numberOfLines={1}
            >
              {item.lastMessage.text}
            </Text>
          ) : (
            <Text style={[styles.memberCount, { color: theme.colors.placeholder }]}>
              {item.memberCount} members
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

  const renderAllGroupItem = ({ item }: { item: Group }) => (
    <View style={[styles.allGroupItem, { backgroundColor: theme.colors.card }]}>
      <View style={styles.allGroupInfo}>
        <Text style={[styles.groupName, { color: theme.colors.text }]}>
          {item.name}
        </Text>
        <Text style={[styles.memberCount, { color: theme.colors.placeholder }]}>
          {item.memberCount} members
        </Text>
      </View>
      
      <TouchableOpacity 
        style={[styles.joinButton, { backgroundColor: theme.colors.accent }]}
        onPress={() => {
          setSelectedJoinGroup(item);
          setShowJoinModal(true);
        }}
      >
        <Text style={[styles.joinButtonText, { color: mode === 'night' ? '#000000' : '#FFFFFF' }]}>Join</Text>
      </TouchableOpacity>
    </View>
  );

  const sections = [
    {
      title: 'Your Groups',
      data: mockUserGroups,
      renderItem: renderGroupItem,
    },
    {
      title: 'All Groups',
      data: showAllGroups ? mockAllGroups : [],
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
      
      {isLoading ? (
        <LoadingIndicator message="Loading groups..." />
      ) : mockUserGroups.length === 0 && mockAllGroups.length === 0 ? (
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
        onCreateGroup={(groupName, description) => {
          console.log('Creating group:', groupName, 'Description:', description);
          setShowCreateModal(false);
          // TODO: Actually create the group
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
        onJoin={() => {
          console.log('Joining group:', selectedJoinGroup?.name);
          // TODO: Actually join the group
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