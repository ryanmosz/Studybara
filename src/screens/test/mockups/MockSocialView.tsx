/**
 * @file MockSocialView.tsx - Social screen mockup
 * @description Visual mockup of the social feed interface with stories
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { nightTheme } from '../../../constants/themes';
import { 
  SectionHeader,
  StoryRing,
  PlaceholderImage,
  IconButton
} from './MockupComponents';
import { MessageCard } from '../../../components/ui';

// Story data
const stories = [
  { emoji: '📸', username: 'me', hasStory: true, isOwn: true },
  { emoji: '🎮', username: 'alex_g', hasStory: true },
  { emoji: '🏀', username: 'jordan23', hasStory: true },
  { emoji: '🎵', username: 'maya_m', hasStory: false },
  { emoji: '☕', username: 'coffeeluvr', hasStory: true },
];

export const MockSocialView = () => {
  return (
    <View style={[styles.container, { backgroundColor: nightTheme.colors.background }]}>
      {/* Header */}
      <SectionHeader 
        title="Social Feed" 
        rightElement={
          <View style={styles.headerRight}>
            <Text style={styles.swipeHint}>Camera →</Text>
            <IconButton 
              icon="paper-plane-outline" 
              theme="night"
              size={24}
            />
          </View>
        }
      />
      
      {/* Stories Row */}
      <View style={styles.storiesContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storiesScroll}
        >
          {stories.map((story, index) => (
            <StoryRing key={index} {...story} />
          ))}
        </ScrollView>
      </View>
      
      {/* Social Messages using MessageCard */}
      <ScrollView style={styles.feed} showsVerticalScrollIndicator={false}>
        <MessageCard
          mode="night"
          thumbnailUrl=""
          author="Alex Garcia"
          timeInfo="2h left"
          previewText="Study break! ☕"
          onPress={() => console.log('Open message')}
          style={{ marginBottom: 16 }}
        />
        
        <MessageCard
          mode="night"
          thumbnailUrl=""
          author="Jordan Williams"
          timeInfo="5h left"
          previewText="Who's up for basketball after finals? 🏀"
          onPress={() => console.log('Open message')}
          style={{ marginBottom: 16 }}
        />
        
        {/* Placeholder for more content */}
        <PlaceholderImage aspectRatio="portrait" theme="night" />
        
        <View style={{ height: 100 }} />
      </ScrollView>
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
    color: nightTheme.colors.placeholder,
    fontSize: 14,
  },
  storiesContainer: {
    borderBottomWidth: 1,
    borderBottomColor: nightTheme.colors.cardBorder,
    paddingBottom: 12,
  },
  storiesScroll: {
    paddingHorizontal: 16,
    gap: 4,
  },
  feed: {
    flex: 1,
    padding: 16,
  },
  post: {
    marginBottom: 16,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    fontSize: 24,
  },
  authorName: {
    fontWeight: '600',
    color: nightTheme.colors.text,
  },
  expiryTimer: {
    fontSize: 14,
    color: nightTheme.colors.primary,
    marginLeft: 'auto',
  },
  postImage: {
    borderRadius: 12,
    marginBottom: 12,
  },
  postCaption: {
    fontSize: 16,
    color: nightTheme.colors.text,
    marginBottom: 8,
  },
  postActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    fontSize: 20,
  },
  temporaryNotice: {
    marginTop: 8,
    padding: 12,
    backgroundColor: nightTheme.colors.card,
    borderRadius: 8,
  },
  noticeText: {
    fontSize: 14,
    color: nightTheme.colors.text,
    textAlign: 'center',
  },
  fadingIndicator: {
    fontSize: 12,
    color: nightTheme.colors.placeholder,
    textAlign: 'center',
    marginTop: 4,
  },
}); 