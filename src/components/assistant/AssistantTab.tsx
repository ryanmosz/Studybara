/**
 * @file AssistantTab.tsx - AI Assistant interface
 * @description Chat interface with AI assistant for study help using uploaded documents
 * @module components/assistant
 */

import React, { useState, useRef, useEffect } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { useDocuments } from '../../hooks/useDocuments';
import {
  answerQuestion,
  generateStudyGuide,
  generateQuizQuestions,
} from '../../services/rag-langchain';
import * as FileSystem from 'expo-file-system';
import { encode } from 'base64-arraybuffer';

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
    title: 'Socratic Learning',
    description: 'Learn through guided questions and discovery',
    icon: 'psychology',
  },
];

interface AssistantTabProps {
  groupId: string;
}

/**
 * AI Assistant tab component
 * 
 * NOTE: Uses keyboard Send key instead of separate button to fix iOS double-tap issue.
 * Single-line input to show proper "Send" key and match behavior.
 * 
 * @param {AssistantTabProps} props - Component props
 * @returns {JSX.Element} Assistant tab interface
 */
export const AssistantTab: React.FC<AssistantTabProps> = ({ groupId }) => {
  const { theme, mode } = useTheme();
  const { user } = useAuth();
  const { documents, uploadFile } = useDocuments(groupId);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [showTools, setShowTools] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sessionId] = useState(() => `session-${Date.now()}`);
  const [askedQuestions, setAskedQuestions] = useState<Set<string>>(new Set());
  const [topicsCovered, setTopicsCovered] = useState<Set<string>>(new Set());
  const flatListRef = useRef<FlatList<AssistantMessage>>(null);

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: AssistantMessage = {
        id: 'welcome',
        type: 'assistant',
        content: documents.length > 0
          ? `Hi! I'm your study assistant. I can help you understand the ${documents.length} document${documents.length === 1 ? '' : 's'} in this group, answer questions, and create study materials. What would you like to work on today?`
          : 'Hi! I\'m your study assistant. Upload some documents to get started - I can help you understand course materials, answer questions, and create study guides!',
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
  }, [documents.length]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || isProcessing) return;

    // Check if documents exist
    if (documents.length === 0) {
      Alert.alert(
        'No Documents',
        'Please upload some documents first so I can help you study!',
        [{ text: 'OK' }]
      );
      return;
    }

    // Add user message
    const userMessage: AssistantMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsProcessing(true);

    try {
      // Get answer from RAG
      const response = await answerQuestion(
        inputText.trim(),
        groupId,
        sessionId
      );

      // Format response with sources
      let formattedResponse = response.answer;
      if (response.sources && response.sources.length > 0) {
        formattedResponse += '\n\n📚 Sources:';
        response.sources.forEach(source => {
          formattedResponse += `\n• ${source.filename}`;
        });
      } else {
        // No sources found - might be indexing delay
        formattedResponse += '\n\n💡 Note: If you just uploaded documents, it may take 15-20 seconds before I can access them. Try again in a moment!';
      }

      // Add assistant response
      const assistantMessage: AssistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: formattedResponse,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error getting answer:', error);
      const errorMessage: AssistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'I\'m sorry, I encountered an error while processing your question. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToolPress = async (tool: StudyTool) => {
    if (documents.length === 0) {
      Alert.alert(
        'No Documents',
        'Please upload some documents first!',
        [{ text: 'OK' }]
      );
      return;
    }

    setShowTools(false);
    setIsProcessing(true);

    try {
      if (tool.id === '1') {
        // Generate Study Guide
        await handleGenerateStudyGuide();
      } else if (tool.id === '2') {
        // Socratic Learning
        await handleSocraticLearning();
      }
    } catch (error) {
      console.error('Error with tool:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateStudyGuide = async () => {
    if (!user) return;

    // Add processing message
    const processingMessage: AssistantMessage = {
      id: Date.now().toString(),
      type: 'assistant',
      content: '📚 Generating your study guide from the available documents...',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, processingMessage]);

    try {
      // Generate the study guide
      const studyGuideContent = await generateStudyGuide(groupId);
      
      // Determine subject from documents
      const subject = documents[0]?.filename.split('.')[0] || 'Course';
      const filename = `${user.display_name}'s ${subject} Study Guide AI.txt`;
      
      // Create temporary file
      const fileUri = FileSystem.documentDirectory + 'temp_study_guide.txt';
      await FileSystem.writeAsStringAsync(fileUri, studyGuideContent);
      
      // Upload as document
      await uploadFile({
        uri: fileUri,
        name: filename,
        size: studyGuideContent.length,
      });
      
      // Clean up temp file
      await FileSystem.deleteAsync(fileUri, { idempotent: true });
      
      // Update message
      const successMessage: AssistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: `✅ I've created your study guide and saved it as "${filename}"!\n\nIt's now available in the Documents tab for everyone in the group to access. The study guide covers all the key concepts from the uploaded materials.`,
        timestamp: new Date(),
      };
      setMessages(prev => prev.map(msg => 
        msg.id === processingMessage.id ? successMessage : msg
      ));
    } catch (error) {
      console.error('Error generating study guide:', error);
      const errorMessage: AssistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'I encountered an error while generating the study guide. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => prev.map(msg => 
        msg.id === processingMessage.id ? errorMessage : msg
      ));
    }
  };

  const handleSocraticLearning = async () => {
    try {
      // Generate questions with variety, excluding previously asked
      const questions = await generateQuizQuestions(
        groupId,
        1, // One question at a time for Socratic method
        undefined, // Let it choose topic based on coverage
        Array.from(askedQuestions) // Pass previously asked questions
      );

      if (questions.length === 0) {
        throw new Error('No questions generated');
      }

      const question = questions[0];
      
      // Track this question to avoid repetition
      setAskedQuestions(prev => new Set(prev).add(question.question));
      
      // Present as conversational prompt
      const socraticMessage: AssistantMessage = {
        id: Date.now().toString(),
        type: 'assistant',
        content: `💭 Let's explore this concept:\n\n${question.question}\n\nTake your time to think about it, then share your thoughts. I'll help guide you to understand the concept better!`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, socraticMessage]);
    } catch (error) {
      console.error('Error generating Socratic question:', error);
      const errorMessage: AssistantMessage = {
        id: Date.now().toString(),
        type: 'assistant',
        content: 'I had trouble generating a question. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const renderMessage = ({ item }: { item: AssistantMessage }) => {
    const isUser = item.type === 'user';
    const isProcessingMessage = item.content.includes('Generating your study guide');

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
          {isProcessingMessage && isProcessing ? (
            <View style={styles.processingContainer}>
              <ActivityIndicator color={theme.colors.text} size="small" />
              <Text
                style={[
                  styles.messageText,
                  { color: theme.colors.text, marginLeft: 8 },
                ]}
              >
                {item.content}
              </Text>
            </View>
          ) : (
            <>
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
            </>
          )}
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
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      {/* Input Area */}
      <View style={[styles.inputContainer, { backgroundColor: theme.colors.background }]}>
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
              paddingRight: 16,
            },
          ]}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask a question..."
          placeholderTextColor={theme.colors.placeholder}
          multiline={false}
          maxLength={500}
          editable={!showTools}
          blurOnSubmit={false}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />

        {isProcessing && (
          <View style={styles.processingIndicator}>
            <ActivityIndicator size="small" color={theme.colors.accent} />
          </View>
        )}
      </View>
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
    height: 44,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 22,
    fontSize: 16,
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
  processingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processingIndicator: {
    position: 'absolute',
    right: 24,
    bottom: 26,
  },
}); 