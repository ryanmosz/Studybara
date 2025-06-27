/**
 * @file MockSocialView.tsx - Social screen mockup
 * @description Visual mockup of the social feed interface with stories
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { socialTheme } from '../../../constants/themes';
import { 
  SectionHeader,
  PlaceholderImage,
} from './MockupComponents';
import { 
  StoryRing as ProductionStoryRing,
  MessageCard,
  TimerDisplay,
  ThemedButton,
  EmptyState 
} from '../../../components/ui';

export const MockSocialView = () => {
  const stories = [
    { name: 'You', isOwnStory: true },
    { name: 'Sam', avatar: '' },
    { name: 'Alex', avatar: '' },
    { name: 'Jo', avatar: '' },
    { name: 'Add', isAddButton: true },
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
          <ProductionStoryRing 
            key={index} 
            {...story}
            onPress={() => console.log(`Pressed ${story.name}`)}
          />
        ))}
      </ScrollView>
      
      {/* Feed */}
      <ScrollView style={styles.feed} showsVerticalScrollIndicator={false}>
        {/* Social Messages using MessageCard */}
        <MessageCard
          mode="social"
          thumbnailUrl=""
          author="@alex"
          timeInfo="3h left"
          previewText="Study break! ☕"
          onPress={() => console.log('Open snap')}
          style={{ margin: 16 }}
        />
        
        <MessageCard
          mode="social"
          thumbnailUrl=""
          author="@sam"
          timeInfo="5h left"
          previewText="Weekend vibes 🎉"
          onPress={() => console.log('Open snap')}
          style={{ margin: 16 }}
        />
        
        {/* Example TimerDisplay */}
        <View style={styles.timerExample}>
          <Text style={styles.exampleTitle}>Timer Display Examples:</Text>
          <View style={styles.timerRow}>
            <View style={styles.timerItem}>
              <Text style={styles.timerLabel}>Short:</Text>
              <TimerDisplay endTime={Date.now() + 3 * 60 * 60 * 1000} format="short" />
            </View>
            <View style={styles.timerItem}>
              <Text style={styles.timerLabel}>Long:</Text>
              <TimerDisplay endTime={Date.now() + 5 * 60 * 60 * 1000} format="long" />
            </View>
            <View style={styles.timerItem}>
              <Text style={styles.timerLabel}>Clock:</Text>
              <TimerDisplay endTime={Date.now() + 30 * 60 * 1000} format="clock" />
            </View>
          </View>
        </View>
        
        {/* Example Empty State */}
        <EmptyState
          icon="📸"
          title="No more stories"
          description="Check back later for new content from your friends!"
          action={
            <ThemedButton
              title="Refresh"
              variant="primary"
              size="small"
              onPress={() => console.log('Refresh')}
            />
          }
          style={{ marginTop: 40, paddingBottom: 100 }}
        />
        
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
  timerExample: {
    margin: 16,
    padding: 16,
    backgroundColor: socialTheme.colors.card,
    borderRadius: 16,
  },
  exampleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: socialTheme.colors.text,
    marginBottom: 16,
  },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  timerItem: {
    alignItems: 'center',
    gap: 8,
  },
  timerLabel: {
    fontSize: 14,
    color: socialTheme.colors.placeholder,
  },
}); 