/**
 * @file AssistantTab.tsx - AI Assistant interface
 * @description Chat interface with AI assistant for study help using uploaded documents
 * @module components/assistant
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';

// Message types for assistant
export interface AssistantMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Study tool options
export interface StudyTool {
  id: string;
  title: string;
  description: string;
  icon: string;
}

// Mock conversation
const mockMessages: AssistantMessage[] = [
  {
    id: '1',
    type: 'assistant',
    content: 'Hi! I\'m your study assistant. I can help you understand your uploaded documents, answer questions, and create study materials. What would you like to work on today?',
    timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 mins ago
  },
  {
    id: '2',
    type: 'user',
    content: 'Can you help me understand the main concepts from Chapter 5?',
    timestamp: new Date(Date.now() - 8 * 60 * 1000), // 8 mins ago
  },
  {
    id: '3',
    type: 'assistant',
    content: 'I\'d be happy to help! Based on Chapter_5_Notes.txt, here are the main concepts:\n\n1. **Newton\'s Laws of Motion**\n   - First Law: Objects at rest stay at rest\n   - Second Law: F = ma\n   - Third Law: Equal and opposite reactions\n\n2. **Force and Acceleration**\n   - Direct relationship between force and acceleration\n   - Inverse relationship with mass\n\nWould you like me to explain any of these in more detail?',
    timestamp: new Date(Date.now() - 7 * 60 * 1000), // 7 mins ago
  },
];

// Study tools available
const studyTools: StudyTool[] = [
  {
    id: '1',
    title: 'Generate Study Guide',
    description: 'Create a comprehensive study guide from your documents',
    icon: 'auto-stories',
  },
  {
    id: '2',
    title: 'Practice Questions',
    description: 'Generate quiz questions to test your knowledge',
    icon: 'quiz',
  },
  {
    id: '3',
    title: 'Key Concepts',
    description: 'Extract and explain important concepts',
    icon: 'lightbulb',
  },
  {
    id: '4',
    title: 'Summary',
    description: 'Get a concise summary of your documents',
    icon: 'summarize',
  },
];

interface AssistantTabProps {
  groupId: string;
}

/**
 * AI Assistant tab component
 * 
 * NOTE: Input area is wrapped in ScrollView with keyboardShouldPersistTaps="always"
 * to fix iOS double-tap issue. Without this, the first tap on the send button
 * would only blur the keyboard, requiring a second tap to actually send.
 * 
 * @param {AssistantTabProps} props - Component props
 * @returns {JSX.Element} Assistant tab interface
 */
export const AssistantTab: React.FC<AssistantTabProps> = ({ groupId }) => {
  const { theme, mode } = useTheme();
  const [messages, setMessages] = useState<AssistantMessage[]>(mockMessages);
  const [inputText, setInputText] = useState('');
  const [showTools, setShowTools] = useState(false);

  const handleSend = () => {
    if (!inputText.trim()) return;

    // Add user message
    const userMessage: AssistantMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages([...messages, userMessage]);
    setInputText('');

    // Simulate assistant response
    setTimeout(() => {
      const assistantMessage: AssistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'I\'m analyzing your question... (This will connect to OpenAI in Phase 4)',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    }, 1000);
  };

  const handleToolPress = (tool: StudyTool) => {
    Alert.alert(
      tool.title,
      `${tool.description}\n\nThis feature will be implemented in Phase 4.`,
      [{ text: 'OK' }]
    );
    setShowTools(false);
  };

  const renderMessage = ({ item }: { item: AssistantMessage }) => {
    const isUser = item.type === 'user';

    return (
      <View
        style={[
          styles.messageContainer,
          isUser && styles.userMessageContainer,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            {
              backgroundColor: isUser
                ? theme.colors.accent
                : theme.colors.card,
            },
            isUser && styles.userMessageBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              {
                color: isUser
                  ? (mode === 'night' ? '#000000' : '#FFFFFF')
                  : theme.colors.text,
              },
            ]}
          >
            {item.content}
          </Text>
          <Text
            style={[
              styles.timestamp,
              {
                color: isUser
                  ? (mode === 'night' ? '#000000' : '#FFFFFF') + '80'
                  : theme.colors.placeholder,
              },
            ]}
          >
            {item.timestamp.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  const renderTool = ({ item }: { item: StudyTool }) => (
    <TouchableOpacity
      style={[styles.toolCard, { backgroundColor: theme.colors.card }]}
      onPress={() => handleToolPress(item)}
      activeOpacity={0.7}
    >
      <MaterialIcons
        name={item.icon as any}
        size={28}
        color={theme.colors.accent}
      />
      <Text style={[styles.toolTitle, { color: theme.colors.text }]}>
        {item.title}
      </Text>
      <Text style={[styles.toolDescription, { color: theme.colors.placeholder }]}>
        {item.description}
      </Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 180 : 0}
    >
      {/* Messages or Tools */}
      {showTools ? (
        <View style={styles.toolsContainer}>
          <View style={styles.toolsHeader}>
            <Text style={[styles.toolsTitle, { color: theme.colors.text }]}>
              Study Tools
            </Text>
            <TouchableOpacity onPress={() => setShowTools(false)}>
              <MaterialIcons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={studyTools}
            renderItem={renderTool}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.toolRow}
            contentContainerStyle={styles.toolsGrid}
          />
        </View>
      ) : (
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Input Area - Wrapped in ScrollView to fix iOS double-tap issue */}
      <ScrollView
        horizontal
        scrollEnabled={false}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={[styles.inputContainer, { backgroundColor: theme.colors.background }]}
      >
        <TouchableOpacity
          style={[styles.toolsButton, { backgroundColor: theme.colors.card }]}
          onPress={() => setShowTools(!showTools)}
          activeOpacity={0.7}
        >
          <MaterialIcons
            name={showTools ? 'chat' : 'school'}
            size={24}
            color={theme.colors.accent}
          />
        </TouchableOpacity>

        <TextInput
          style={[
            styles.textInput,
            {
              backgroundColor: theme.colors.card,
              color: theme.colors.text,
            },
          ]}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask a question..."
          placeholderTextColor={theme.colors.placeholder}
          multiline
          maxLength={500}
          editable={!showTools}
          blurOnSubmit={false}  // Keep focus when tapping send button
        />

        <TouchableOpacity
          style={[
            styles.sendButton,
            {
              backgroundColor: inputText.trim() ? theme.colors.accent : theme.colors.card,
            },
          ]}
          onPress={handleSend}
          disabled={!inputText.trim() || showTools}
          activeOpacity={0.7}
        >
          <MaterialIcons
            name="send"
            size={24}
            color={
              inputText.trim()
                ? (mode === 'night' ? '#000000' : '#FFFFFF')
                : theme.colors.placeholder
            }
          />
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingBottom: 100,
  },
  messageContainer: {
    marginVertical: 4,
    alignItems: 'flex-start',
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
  },
  userMessageBubble: {
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  timestamp: {
    fontSize: 12,
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  toolsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 22,
    fontSize: 16,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolsContainer: {
    flex: 1,
  },
  toolsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  toolsTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  toolsGrid: {
    paddingHorizontal: 12,
  },
  toolRow: {
    justifyContent: 'space-between',
  },
  toolCard: {
    flex: 0.47,
    padding: 16,
    margin: 4,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  toolTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  toolDescription: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
}); 