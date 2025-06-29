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
  generateQuizQuestions,
} from '../../services/rag-langchain';
import { QuizQuestion } from '../../services/openai';

// Message types for assistant
export interface AssistantMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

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
  const { documents } = useDocuments(groupId);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [sessionId] = useState(() => `session-${Date.now()}`);
  const [askedQuestions, setAskedQuestions] = useState<Set<string>>(new Set());
  const [topicsCovered, setTopicsCovered] = useState<Set<string>>(new Set());
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
  const flatListRef = useRef<FlatList<AssistantMessage>>(null);

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: AssistantMessage = {
        id: 'welcome',
        type: 'assistant',
        content: documents.length > 0
          ? `Hi, I'm your AI study partner. I learn from and can quiz you on all the material from the Documents section to my left. It's meant to be a conversation. Click the graduation cap when you're ready to start.`
          : `Hi, I'm your AI study partner. I learn from and can quiz you on all the material from the Documents section to my left. It's meant to be a conversation. Click the graduation cap when you're ready to start.`,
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
      // If there's a current question, provide feedback
      if (currentQuestion) {
        const userAnswer = inputText.trim();
        
        // Create a conversational prompt for feedback
        const feedbackPrompt = `The student was asked: "${currentQuestion.question}"
        
The correct answer is: ${currentQuestion.correctAnswer}

The student answered: "${userAnswer}"

Please provide conversational feedback that:
1. Acknowledges what the student said
2. Explains whether they're correct, partially correct, or incorrect
3. If they're close, guide them toward the right answer
4. Provide the explanation in a supportive, educational way
5. End with: "Ready for another question? Click the graduation cap button!"`;

        // Get conversational feedback from AI
        const response = await answerQuestion(
          feedbackPrompt,
          groupId,
          sessionId
        );
        
        // Add feedback message
        const feedbackMessage: AssistantMessage = {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          content: response.answer,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, feedbackMessage]);
        
        // Clear current question
        setCurrentQuestion(null);
      } else {
        // Regular Q&A flow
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
      }
    } catch (error) {
      console.error('Error processing message:', error);
      const errorMessage: AssistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'I\'m sorry, I encountered an error while processing your message. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateQuestion = async () => {
    if (documents.length === 0) {
      Alert.alert(
        'No Documents',
        'Please upload some documents first so I can create practice questions!',
        [{ text: 'OK' }]
      );
      return;
    }

    setIsProcessing(true);

    try {
      // Generate one question with variety
      const questions = await generateQuizQuestions(
        groupId,
        1, // One question at a time
        undefined, // Let it choose topic
        Array.from(askedQuestions) // Avoid repetition
      );

      if (questions.length === 0) {
        throw new Error('No questions generated');
      }

      const question = questions[0];
      
      // Track this question to avoid repetition
      setAskedQuestions(prev => new Set(prev).add(question.question));
      
      // Store current question for feedback
      setCurrentQuestion(question);
      
      // Add question to chat
      const questionMessage: AssistantMessage = {
        id: Date.now().toString(),
        type: 'assistant',
        content: question.question,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, questionMessage]);
    } catch (error) {
      console.error('Error generating question:', error);
      const errorMessage: AssistantMessage = {
        id: Date.now().toString(),
        type: 'assistant',
        content: 'I had trouble generating a question. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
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

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 180 : 0}
    >
      {/* Messages */}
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

      {/* Input Area */}
      <View style={[styles.inputContainer, { backgroundColor: theme.colors.background }]}>
        <TouchableOpacity
          style={[styles.toolsButton, { backgroundColor: theme.colors.card }]}
          onPress={handleGenerateQuestion}
          activeOpacity={0.7}
          disabled={isProcessing}
        >
          <MaterialIcons
            name="school"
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
          editable={true}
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