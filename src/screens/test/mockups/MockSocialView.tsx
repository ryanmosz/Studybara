/**
 * @file MockSocialView.tsx - Social screen mockup
 * @description Visual mockup of the social feed interface with stories
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { socialTheme } from '../../../../constants/themes';
import { 
  StoryRing, 
  SectionHeader,
  PlaceholderImage,
  IconButton
} from './MockupComponents';

export const MockSocialView = () => {
  const stories = [
    { emoji: '😊', username: 'You', isOwn: true },
    { emoji: '📚', username: 'Sam' },
    { emoji: '🎉', username: 'Alex' },
    { emoji: '📷', username: 'Jo' },
    { emoji: '➕', username: 'Add', hasStory: false },
  ];
  
  return (
    <View style={[styles.container, { backgroundColor: socialTheme.colors.background }]}>
      {/* Header */}
      <SectionHeader 
        title="Stories" 
        rightElement={
          <View style={styles.headerRight}>
            <Text style={styles.swipeHint}>Camera →</Text>
          </View>
        }
        theme="social"
      />
      
      {/* Stories Row */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.storiesContainer}
      >
        {stories.map((story, index) => (
          <StoryRing key={index} {...story} />
        ))}
      </ScrollView>
      
      {/* Feed */}
      <ScrollView style={styles.feed} showsVerticalScrollIndicator={false}>
        {/* Social Post 1 */}
        <View style={[styles.post, { backgroundColor: socialTheme.colors.card }]}>
          <View style={styles.postHeader}>
            <Text style={styles.username}>@alex</Text>
            <Text style={styles.timer}>• 3h left</Text>
          </View>
          <View style={styles.postImage}>
            <PlaceholderImage aspectRatio="square" theme="social" />
          </View>
          <Text style={styles.postCaption}>"Study break! ☕"</Text>
          <View style={styles.postActions}>
            <Text style={styles.actionButton}>💬 Reply</Text>
            <Text style={styles.actionButton}>❤️ Like</Text>
          </View>
        </View>
        
        {/* Social Post 2 */}
        <View style={[styles.post, { backgroundColor: socialTheme.colors.card }]}>
          <View style={styles.postHeader}>
            <Text style={styles.username}>@sam</Text>
            <Text style={styles.timer}>• 5h left</Text>
          </View>
          <View style={styles.postImage}>
            <PlaceholderImage aspectRatio="square" theme="social" />
          </View>
          <Text style={styles.postCaption}>"Weekend vibes 🎉"</Text>
          <View style={styles.postActions}>
            <Text style={styles.actionButton}>💬 Reply</Text>
            <Text style={styles.actionButton}>❤️ Like</Text>
          </View>
        </View>
        
        {/* Add more space at bottom */}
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
  },
  swipeHint: {
    color: socialTheme.colors.placeholder,
    fontSize: 14,
  },
  storiesContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: socialTheme.colors.cardBorder,
  },
  feed: {
    flex: 1,
  },
  post: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  username: {
    color: socialTheme.colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  timer: {
    color: socialTheme.colors.primary,
    fontSize: 14,
    marginLeft: 4,
  },
  postImage: {
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  postCaption: {
    color: socialTheme.colors.text,
    fontSize: 18,
    padding: 16,
    textAlign: 'center',
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 40,
    paddingBottom: 16,
  },
  actionButton: {
    color: socialTheme.colors.text,
    fontSize: 16,
  },
}); 