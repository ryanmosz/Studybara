/**
 * @file PopulateDocuments.tsx - Temporary admin tool to populate missing document files
 * @description This component can be temporarily added to the app to populate missing files
 * @module components/documents
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../services/supabase';
import { LoadingSpinner } from '../ui/LoadingSpinner';

// Document content templates
const documentContents: Record<string, string> = {
  'Lecture 1 - Variables and Data Types.txt': `CS 101: Introduction to Computer Science
Lecture 1 - Variables and Data Types
Professor Smith

Topics Covered:
1. Introduction to Variables
2. Primitive Data Types
3. Variable Declaration and Initialization
4. Type Conversion

[Full lecture content would appear here]`,

  'Lecture 2 - Control Flow and Loops.txt': `CS 101: Introduction to Computer Science
Lecture 2 - Control Flow and Loops
Professor Smith

Topics Covered:
1. Conditional Statements
2. Loops
3. Break and Continue

[Full lecture content would appear here]`,

  'Lecture 8 - Cell Division and Mitosis.txt': `BIO 150: Introduction to Biology
Lecture 8 - Cell Division and Mitosis
Dr. Johnson

Topics Covered:
1. The Cell Cycle
2. Stages of Mitosis
3. Cytokinesis

[Full lecture content would appear here]`,

  'Assignment 1 - Calculator Program.txt': `CS 101: Assignment 1
Create a calculator program with basic operations.
Due: End of Week 2`,

  'default': `Course Document

This is a sample document for testing purposes.
The actual content would be uploaded by instructors or students.`
};

export const PopulateDocuments: React.FC = () => {
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const populateDocuments = async () => {
    setIsLoading(true);
    setResults([]);
    const newResults: string[] = [];

    try {
      // Get all documents
      const { data: documents, error: fetchError } = await supabase
        .from('documents')
        .select('id, filename, file_url, group_id');

      if (fetchError) throw fetchError;

      newResults.push(`Found ${documents?.length || 0} documents to check`);

      let populated = 0;
      let skipped = 0;

      for (const doc of documents || []) {
        try {
          // Extract storage path
          const urlParts = doc.file_url.split('/storage/v1/object/public/documents/');
          if (urlParts.length < 2) {
            skipped++;
            continue;
          }

          const storagePath = urlParts[1];
          
          // Check if file exists
          const { error: downloadError } = await supabase.storage
            .from('documents')
            .download(storagePath);

          if (!downloadError) {
            skipped++;
            continue;
          }

          // Create missing file
          const content = documentContents[doc.filename] || documentContents['default'];
          const blob = new Blob([content], { type: 'text/plain' });
          
          const { error: uploadError } = await supabase.storage
            .from('documents')
            .upload(storagePath, blob, {
              contentType: 'text/plain',
              upsert: true
            });

          if (!uploadError) {
            populated++;
            newResults.push(`✅ Created: ${doc.filename}`);
          }
        } catch (err) {
          console.error(`Error processing ${doc.filename}:`, err);
        }
      }

      newResults.push(`\nSummary: ${populated} created, ${skipped} skipped`);
      Alert.alert('Success', `Populated ${populated} missing documents`);
    } catch (error) {
      console.error('Population error:', error);
      Alert.alert('Error', 'Failed to populate documents');
    } finally {
      setIsLoading(false);
      setResults(newResults);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Document Population Tool
      </Text>
      
      <Text style={[styles.description, { color: theme.colors.placeholder }]}>
        This will create placeholder files for any documents that are missing from storage.
      </Text>

      <TouchableOpacity
        style={[
          styles.button,
          { backgroundColor: theme.colors.primary },
          isLoading && styles.buttonDisabled
        ]}
        onPress={populateDocuments}
        disabled={isLoading}
      >
        {isLoading ? (
          <LoadingSpinner size="small" color="#FFFFFF" />
        ) : (
          <>
            <MaterialIcons name="cloud-upload" size={24} color="#FFFFFF" />
            <Text style={styles.buttonText}>Populate Missing Documents</Text>
          </>
        )}
      </TouchableOpacity>

      {results.length > 0 && (
        <ScrollView style={styles.results}>
          {results.map((result, index) => (
            <Text
              key={index}
              style={[styles.resultText, { color: theme.colors.text }]}
            >
              {result}
            </Text>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 12,
    margin: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    marginBottom: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  results: {
    marginTop: 16,
    maxHeight: 200,
  },
  resultText: {
    fontSize: 13,
    marginVertical: 2,
  },
}); 