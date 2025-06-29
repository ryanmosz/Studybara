/**
 * @file GroupDetailScreen.tsx - Group detail view with tabs
 * @description Shows messages, documents, and AI assistant for a specific group
 * @module screens/main
 */

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useGroups } from '../../hooks/useGroups';
import { MessageList } from '../../components/messages/MessageList';
import { DocumentsList } from '../../components/documents/DocumentsList';
import { AssistantTab } from '../../components/assistant/AssistantTab';

const { width: screenWidth } = Dimensions.get('window');

interface GroupDetailScreenProps {
  groupId: string;
  groupName: string;
  onBack: () => void;
  onNavigateToCamera?: (groupId: string, groupName: string) => void;
}

type TabType = 'messages' | 'documents' | 'assistant';

/**
 * Group detail screen with tabbed interface
 * @param {GroupDetailScreenProps} props - Component props
 * @returns {JSX.Element} Group detail screen
 */
export const GroupDetailScreen: React.FC<GroupDetailScreenProps> = ({
  groupId,
  groupName,
  onBack,
  onNavigateToCamera,
}) => {
  const { theme, mode } = useTheme();
  const { leaveGroup } = useGroups();
  const [activeTab, setActiveTab] = useState<TabType>('messages');
  const [isLeaving, setIsLeaving] = useState(false);

  const handleLeaveGroup = () => {
    Alert.alert(
      'Leave Group',
      `Are you sure you want to leave "${groupName}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            setIsLeaving(true);
            console.log('[GroupDetailScreen] Leaving group:', groupId);
            
            try {
              await leaveGroup(groupId);
              console.log('[GroupDetailScreen] Successfully left group');
              // Navigate back to group list
              onBack();
            } catch (error) {
              console.error('[GroupDetailScreen] Error leaving group:', error);
              Alert.alert(
                'Error',
                'Failed to leave group. Please try again.',
                [{ text: 'OK' }]
              );
              setIsLeaving(false);
            }
          },
        },
      ]
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'messages':
        return <MessageList groupId={groupId} />;
      
      case 'documents':
        return <DocumentsList groupId={groupId} />;
      
      case 'assistant':
        return <AssistantTab groupId={groupId} />;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.cardBorder }]}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        
        <Text style={[styles.headerTitle, { color: theme.colors.text }]} numberOfLines={1}>
          {groupName}
        </Text>
        
        <TouchableOpacity 
          onPress={handleLeaveGroup} 
          style={styles.menuButton}
          disabled={isLeaving}
        >
          <MaterialIcons 
            name="more-vert" 
            size={24} 
            color={isLeaving ? theme.colors.placeholder : theme.colors.text} 
          />
        </TouchableOpacity>
      </View>

      {/* Tab Bar */}
      <View style={[styles.tabBar, { borderBottomColor: theme.colors.cardBorder }]}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'messages' && styles.activeTab,
          ]}
          onPress={() => setActiveTab('messages')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'messages' ? theme.colors.accent : theme.colors.placeholder }
            ]}
          >
            Messages
          </Text>
          {activeTab === 'messages' && (
            <View style={[styles.tabIndicator, { backgroundColor: theme.colors.accent }]} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'documents' && styles.activeTab,
          ]}
          onPress={() => setActiveTab('documents')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'documents' ? theme.colors.accent : theme.colors.placeholder }
            ]}
          >
            Documents
          </Text>
          {activeTab === 'documents' && (
            <View style={[styles.tabIndicator, { backgroundColor: theme.colors.accent }]} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'assistant' && styles.activeTab,
          ]}
          onPress={() => setActiveTab('assistant')}
        >
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'assistant' ? theme.colors.accent : theme.colors.placeholder }
            ]}
          >
            Assistant
          </Text>
          {activeTab === 'assistant' && (
            <View style={[styles.tabIndicator, { backgroundColor: theme.colors.accent }]} />
          )}
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.contentContainer}>
        {renderTabContent()}
      </View>

      {/* Floating Respond Button - Only in Messages tab */}
      {activeTab === 'messages' && (
        <TouchableOpacity
          style={[styles.respondButton, { backgroundColor: theme.colors.accent }]}
          onPress={() => {
            console.log('[GroupDetailScreen] Navigate to camera with group selected:', groupName);
            onNavigateToCamera?.(groupId, groupName);
          }}
        >
          <MaterialIcons name="camera-alt" size={24} color={mode === 'night' ? '#000000' : '#FFFFFF'} />
          <Text style={[styles.respondButtonText, { color: mode === 'night' ? '#000000' : '#FFFFFF' }]}>Respond</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    marginHorizontal: 16,
    textAlign: 'center',
  },
  menuButton: {
    padding: 4,
  },
  headerSpacer: {
    width: 32,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    position: 'relative',
  },
  activeTab: {
    // Active tab styles handled by text color
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: '10%',
    right: '10%',
    height: 3,
    borderRadius: 2,
  },
  contentContainer: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  placeholderText: {
    fontSize: 18,
    marginBottom: 8,
  },
  placeholderSubtext: {
    fontSize: 14,
  },
  respondButton: {
    position: 'absolute',
    bottom: 50,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    gap: 8,
  },
  respondButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 