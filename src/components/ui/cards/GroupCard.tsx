/**
 * @file GroupCard.tsx - Class group display card
 * @description Card component for showing class group information
 */

import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface GroupCardProps {
  /** Group name */
  name: string;
  /** Course code */
  courseCode: string;
  /** Number of members */
  memberCount: number;
  /** Recent activity description */
  recentActivity?: string;
  /** Group icon emoji */
  icon?: string;
  /** Active/selected state */
  isActive?: boolean;
  /** Card press handler */
  onPress?: () => void;
  /** Additional container styles */
  style?: ViewStyle;
}

/**
 * Class group information card
 * @param {GroupCardProps} props - Component props
 * @returns {JSX.Element} Group card
 */
export const GroupCard: React.FC<GroupCardProps> = ({
  name,
  courseCode,
  memberCount,
  recentActivity,
  icon = '📚',
  isActive = false,
  onPress,
  style,
}) => {
  const { theme } = useTheme();

  const cardStyle: ViewStyle = {
    backgroundColor: isActive ? theme.colors.primary : theme.colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: isActive ? theme.colors.primary : theme.colors.border,
    ...style,
  };

  const textColor = isActive && theme.mode === 'light' 
    ? theme.colors.background 
    : theme.colors.text;

  const secondaryTextColor = isActive && theme.mode === 'light'
    ? theme.colors.background
    : theme.colors.textSecondary;

  return (
    <TouchableOpacity 
      style={cardStyle} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.headerText}>
          <Text 
            style={[styles.name, { color: textColor }]}
            numberOfLines={1}
          >
            {name}
          </Text>
          <Text 
            style={[styles.courseCode, { color: secondaryTextColor }]}
          >
            {courseCode}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.members, { color: secondaryTextColor }]}>
          {memberCount} {memberCount === 1 ? 'member' : 'members'}
        </Text>
        
        {recentActivity && (
          <Text 
            style={[styles.activity, { color: secondaryTextColor }]}
            numberOfLines={1}
          >
            {recentActivity}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 32,
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  courseCode: {
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  members: {
    fontSize: 14,
  },
  activity: {
    fontSize: 14,
    flex: 1,
    marginLeft: 12,
    textAlign: 'right',
  },
}); 