/**
 * @file MockClassesView.tsx - Classes/Education screen mockup
 * @description Visual mockup of the classes interface with Discord-style sidebar
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { studyTheme } from '../../../constants/themes';
import { 
  ClassCard,
  SectionHeader,
  PlaceholderImage,
  IconButton
} from './MockupComponents';
import { 
  GroupCard, 
  MessageCard, 
  ThemedButton,
  FloatingActionButton,
  OCRBadge 
} from '../../../components/ui';

export const MockClassesView = () => {
  const [selectedGroup, setSelectedGroup] = useState(0);
  
  const activeClasses = [
    { icon: '📚', name: 'Math 101', courseCode: 'MATH-101', memberCount: 45 },
    { icon: '🧪', name: 'Chemistry', courseCode: 'CHEM-201', memberCount: 38 },
    { icon: '📖', name: 'English Lit', courseCode: 'ENG-150', memberCount: 52 },
  ];
  
  const archivedClasses = [
    { icon: '🎨', name: 'Art History', courseCode: 'ART-100', memberCount: 30 },
  ];
  
  return (
    <View style={[styles.container, { backgroundColor: studyTheme.colors.background }]}>
      {/* Header */}
      <SectionHeader 
        title="My Classes" 
        rightElement={
          <View style={styles.headerRight}>
            <Text style={styles.swipeHint}>← Camera</Text>
            <IconButton icon="add-circle-outline" theme="study" size={28} />
          </View>
        }
        theme="study"
      />
      
      <View style={styles.content}>
        {/* Sidebar */}
        <View style={[styles.sidebar, { backgroundColor: studyTheme.colors.inputBackground }]}>
          <Text style={styles.sectionLabel}>▼ ACTIVE</Text>
          {activeClasses.map((cls, index) => (
            <GroupCard 
              key={index} 
              {...cls}
              isActive={index === selectedGroup}
              onPress={() => setSelectedGroup(index)}
              style={{ marginBottom: 8 }}
            />
          ))}
          
          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>▼ ARCHIVED</Text>
          {archivedClasses.map((cls, index) => (
            <GroupCard 
              key={index} 
              {...cls}
              isActive={false}
              style={{ marginBottom: 8, opacity: 0.6 }}
            />
          ))}
          
          <ThemedButton
            title="+ Join Class"
            variant="outline"
            onPress={() => console.log('Join class')}
            style={{ marginTop: 20 }}
          />
        </View>
        
        {/* Main Content */}
        <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.className}>{activeClasses[selectedGroup].name}</Text>
          
          {/* Study Messages using MessageCard */}
          <MessageCard
            mode="study"
            thumbnailUrl=""
            author="Sarah Chen"
            timeInfo="2 hours ago"
            previewText="Chapter 5: Derivatives - Find the derivative of f(x) = 3x² + 2x - 5..."
            hasOCR={true}
            onPress={() => console.log('Open message')}
            style={{ marginBottom: 16 }}
          />
          
          <MessageCard
            mode="study"
            thumbnailUrl=""
            author="Mike Johnson"
            timeInfo="Yesterday"
            previewText="Problem Set 3 - Calculate the integral of sin(x)cos(x)dx..."
            hasOCR={true}
            onPress={() => console.log('Open message')}
            style={{ marginBottom: 16 }}
          />
          
          {/* Show OCR badge examples */}
          <View style={styles.ocrExamples}>
            <Text style={styles.sectionTitle}>OCR Status Examples:</Text>
            <View style={styles.badgeRow}>
              <OCRBadge status="complete" />
              <OCRBadge status="processing" />
              <OCRBadge status="pending" />
              <OCRBadge status="error" />
            </View>
          </View>
          
          {/* Add more space at bottom */}
          <View style={{ height: 100 }} />
        </ScrollView>
      </View>
      
      {/* Floating Action Button */}
      <FloatingActionButton
        onPress={() => console.log('Create new group')}
        position="bottom-right"
        size="large"
      >
        +
      </FloatingActionButton>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  swipeHint: {
    color: studyTheme.colors.placeholder,
    fontSize: 14,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 180,
    padding: 16,
    borderRightWidth: 1,
    borderRightColor: studyTheme.colors.cardBorder,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: studyTheme.colors.placeholder,
    marginBottom: 8,
  },
  joinClass: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: studyTheme.colors.primary,
    borderStyle: 'dashed',
  },
  joinText: {
    color: studyTheme.colors.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  mainContent: {
    flex: 1,
    padding: 16,
  },
  className: {
    fontSize: 24,
    fontWeight: '700',
    color: studyTheme.colors.text,
    marginBottom: 16,
  },
  studyPost: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: studyTheme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  postMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  postType: {
    color: studyTheme.colors.text,
    fontWeight: '500',
  },
  postTime: {
    color: studyTheme.colors.placeholder,
    fontSize: 14,
  },
  postContent: {
    gap: 12,
  },
  postCaption: {
    color: studyTheme.colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  ocrBox: {
    padding: 12,
    borderRadius: 8,
  },
  ocrLabel: {
    color: studyTheme.colors.secondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  ocrText: {
    color: studyTheme.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  ocrExamples: {
    marginTop: 24,
    padding: 16,
    backgroundColor: studyTheme.colors.card,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: studyTheme.colors.text,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
}); 