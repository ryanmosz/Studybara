/**
 * @file MockClassesView.tsx - Classes/Education screen mockup
 * @description Visual mockup of the classes interface with Discord-style sidebar
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { studyTheme } from '../../../../constants/themes';
import { 
  ClassCard,
  SectionHeader,
  PlaceholderImage,
  IconButton
} from './MockupComponents';

export const MockClassesView = () => {
  const activeClasses = [
    { icon: '📚', name: 'Math 101' },
    { icon: '🧪', name: 'Chemistry' },
    { icon: '📖', name: 'English Lit' },
  ];
  
  const archivedClasses = [
    { icon: '🎨', name: 'Art History' },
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
            <ClassCard key={index} {...cls} isActive={index === 0} />
          ))}
          
          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>▼ ARCHIVED</Text>
          {archivedClasses.map((cls, index) => (
            <ClassCard key={index} {...cls} />
          ))}
          
          <View style={styles.joinClass}>
            <Text style={styles.joinText}>+ Join Class</Text>
          </View>
        </View>
        
        {/* Main Content */}
        <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.className}>Math 101</Text>
          
          {/* Study Post 1 */}
          <View style={[styles.studyPost, { backgroundColor: studyTheme.colors.card }]}>
            <View style={styles.postMeta}>
              <Text style={styles.postType}>📸 Recent</Text>
              <Text style={styles.postTime}>2 hours ago</Text>
            </View>
            <View style={styles.postContent}>
              <PlaceholderImage aspectRatio="landscape" theme="study" />
              <Text style={styles.postCaption}>"Chapter 5: Derivatives"</Text>
              <View style={[styles.ocrBox, { backgroundColor: studyTheme.colors.inputBackground }]}>
                <Text style={styles.ocrLabel}>📝 OCR Text:</Text>
                <Text style={styles.ocrText}>
                  "Find the derivative of f(x) = 3x² + 2x - 5..."
                </Text>
              </View>
            </View>
          </View>
          
          {/* Study Post 2 */}
          <View style={[styles.studyPost, { backgroundColor: studyTheme.colors.card }]}>
            <View style={styles.postMeta}>
              <Text style={styles.postType}>📝 Study mode</Text>
              <Text style={styles.postTime}>Yesterday</Text>
            </View>
            <View style={styles.postContent}>
              <PlaceholderImage aspectRatio="landscape" theme="study" />
              <Text style={styles.postCaption}>"Problem Set 3"</Text>
              <View style={[styles.ocrBox, { backgroundColor: studyTheme.colors.inputBackground }]}>
                <Text style={styles.ocrLabel}>📝 OCR Text:</Text>
                <Text style={styles.ocrText}>
                  "1. Calculate the integral of sin(x)cos(x)dx..."
                </Text>
              </View>
            </View>
          </View>
          
          {/* Add more space at bottom */}
          <View style={{ height: 100 }} />
        </ScrollView>
      </View>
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
}); 