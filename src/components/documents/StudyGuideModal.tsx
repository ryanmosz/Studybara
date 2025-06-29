/**
 * @file StudyGuideModal.tsx - Study guide generation modal
 * @description Modal for generating study guides from selected documents
 * @module components/documents
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { useDocuments } from '../../hooks/useDocuments';
import { generateStudyGuide } from '../../services/rag-langchain';
import { uploadDocument } from '../../services/documents';
import { Toast } from '../ui/Toast';
import * as FileSystem from 'expo-file-system';

interface StudyGuideModalProps {
  visible: boolean;
  onClose: () => void;
  groupId: string;
  selectedDocIds: Set<string>;
  documents: any[];
}

/**
 * Modal for generating study guides from selected documents
 */
export const StudyGuideModal: React.FC<StudyGuideModalProps> = ({
  visible,
  onClose,
  groupId,
  selectedDocIds,
  documents,
}) => {
  const { theme, mode } = useTheme();
  const { user } = useAuth();
  const { refresh } = useDocuments(groupId);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState('');
  const [subject, setSubject] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');

  // Get selected documents
  const selectedDocs = documents.filter(doc => selectedDocIds.has(doc.id));

  // Auto-detect subject from document names
  useEffect(() => {
    if (selectedDocs.length > 0 && !subject) {
      // Try to extract subject from document names
      const docNames = selectedDocs.map(doc => doc.filename).join(' ');
      
      // Look for course codes
      const courseMatch = docNames.match(/(?:CS|MATH|BIO|HIST|PHYS|CHEM|ENG|PSYC)\s*\d+/i);
      if (courseMatch) {
        setSubject(courseMatch[0].toUpperCase());
      } else {
        // Try to find common subject words
        const subjects = ['Math', 'Biology', 'History', 'Chemistry', 'Physics', 'English', 'Psychology', 'Computer Science'];
        const found = subjects.find(subj => 
          docNames.toLowerCase().includes(subj.toLowerCase())
        );
        if (found) {
          setSubject(found);
        }
      }
    }
  }, [selectedDocs, subject]);

  const handleGenerate = async () => {
    if (!user || selectedDocs.length === 0) return;

    setIsGenerating(true);
    setError('');
    setProgress('Preparing documents...');

    try {
      // Generate study guide from selected documents
      setProgress('Processing documents...');
      
      const content = await generateStudyGuide(
        groupId,
        Array.from(selectedDocIds)  // Pass selected document IDs
      );

      // Check if we got the "processing" message
      if (content.includes('being processed')) {
        setProgress('Indexing documents...');
        // Show progress for a moment then retry
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Try again
        const retryContent = await generateStudyGuide(
          groupId,
          Array.from(selectedDocIds)
        );
        
        if (retryContent.includes('Study Guide Not Available') || retryContent.includes('being processed')) {
          setError('Documents are still processing. Please try again in a few seconds.');
          setProgress('');
          setIsGenerating(false);
          return;
        }
        
        // Use the retry content
        setGeneratedContent(retryContent);
        setProgress('Formatting study guide...');
      } else if (content.includes('Study Guide Not Available')) {
        setError('Unable to generate study guide. Please ensure documents contain text content.');
        setProgress('');
        setIsGenerating(false);
        return;
      } else {
        setGeneratedContent(content);
        setProgress('Formatting study guide...');
      }



      // Generate filename
      const subjectName = subject || 'General';
      const date = new Date().toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
      const filename = `${user.user_metadata?.display_name || 'Student'}'s ${subjectName} Study Guide AI - ${date}.txt`;

      // Save as document
      setProgress('Saving study guide...');
      
      // Create a temporary file
      const tempFileUri = `${FileSystem.documentDirectory}${filename}`;
      await FileSystem.writeAsStringAsync(tempFileUri, content, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      const file = {
        uri: tempFileUri,
        name: filename,
        size: content.length,
      };

      await uploadDocument(file, groupId, user.id);
      
      // Clean up temp file
      try {
        await FileSystem.deleteAsync(tempFileUri, { idempotent: true });
      } catch (cleanupError) {
        console.log('Temp file cleanup error:', cleanupError);
      }
      
      // Refresh documents list
      await refresh();
      
      setShowSuccess(true);
      setProgress('');
      
      // Close modal after short delay
      setTimeout(() => {
        onClose();
        setShowSuccess(false);
        setGeneratedContent('');
        setSubject('');
      }, 2000);

    } catch (err) {
      console.error('Error generating study guide:', err);
      setError('Failed to generate study guide. Please try again.');
      setProgress('');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Generate Study Guide
            </Text>
            <TouchableOpacity onPress={onClose} disabled={isGenerating}>
              <MaterialIcons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {/* Selected Documents */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Selected Documents ({selectedDocs.length})
              </Text>
              <View style={[styles.documentsList, { backgroundColor: theme.colors.card }]}>
                {selectedDocs.map((doc, index) => (
                  <View key={doc.id} style={styles.documentItem}>
                    <MaterialIcons
                      name="description"
                      size={20}
                      color={theme.colors.accent}
                    />
                    <Text
                      style={[styles.documentName, { color: theme.colors.text }]}
                      numberOfLines={1}
                      ellipsizeMode="middle"
                    >
                      {doc.filename}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Subject Input */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Subject (Optional)
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.inputBackground,
                    color: theme.colors.text,
                    borderColor: theme.colors.cardBorder,
                  },
                ]}
                placeholder="e.g., Biology, CS 101, Math"
                placeholderTextColor={theme.colors.placeholder}
                value={subject}
                onChangeText={setSubject}
                editable={!isGenerating}
              />
              <Text style={[styles.hint, { color: theme.colors.placeholder }]}>
                We'll try to auto-detect from your documents
              </Text>
            </View>

            {/* Progress/Error */}
            {progress && (
              <View style={[styles.progressBox, { backgroundColor: theme.colors.card }]}>
                <ActivityIndicator size="small" color={theme.colors.accent} />
                <Text style={[styles.progressText, { color: theme.colors.text }]}>
                  {progress}
                </Text>
              </View>
            )}

            {error && (
              <View style={[styles.errorBox, { backgroundColor: theme.colors.error + '20' }]}>
                <MaterialIcons name="error-outline" size={20} color={theme.colors.error} />
                <Text style={[styles.errorText, { color: theme.colors.error }]}>
                  {error}
                </Text>
              </View>
            )}

            {showSuccess && (
              <View style={[styles.successBox, { backgroundColor: theme.colors.success + '20' }]}>
                <MaterialIcons name="check-circle" size={20} color={theme.colors.success} />
                <Text style={[styles.successText, { color: theme.colors.success }]}>
                  Study guide created successfully!
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.button,
                styles.cancelButton,
                { borderColor: theme.colors.cardBorder }
              ]}
              onPress={onClose}
              disabled={isGenerating}
            >
              <Text style={[styles.buttonText, { color: theme.colors.text }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.button,
                styles.generateButton,
                { backgroundColor: theme.colors.accent },
                isGenerating && styles.buttonDisabled
              ]}
              onPress={handleGenerate}
              disabled={isGenerating || selectedDocs.length === 0}
            >
              {isGenerating ? (
                <ActivityIndicator size="small" color={mode === 'night' ? '#000000' : '#FFFFFF'} />
              ) : (
                <>
                  <MaterialIcons
                    name="auto-stories"
                    size={20}
                    color={mode === 'night' ? '#000000' : '#FFFFFF'}
                  />
                  <Text style={[
                    styles.buttonText,
                    { color: mode === 'night' ? '#000000' : '#FFFFFF' }
                  ]}>
                    Generate
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      <Toast
        visible={showSuccess}
        message="Study guide created!"
        type="success"
        onDismiss={() => setShowSuccess(false)}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  scrollView: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  documentsList: {
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  documentName: {
    flex: 1,
    fontSize: 14,
  },
  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  hint: {
    fontSize: 13,
    marginTop: 6,
  },
  progressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginBottom: 16,
  },
  progressText: {
    flex: 1,
    fontSize: 14,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginBottom: 16,
  },
  successText: {
    flex: 1,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  cancelButton: {
    borderWidth: 1,
  },
  generateButton: {
    
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 