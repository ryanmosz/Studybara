/**
 * @file TimerDisplay.tsx - Countdown timer display
 * @description Shows remaining time for ephemeral content
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../../hooks/useTheme';

interface TimerDisplayProps {
  /** End time (timestamp or Date) */
  endTime: number | Date;
  /** Format: 'short' (5h), 'long' (5 hours), 'clock' (5:23:45) */
  format?: 'short' | 'long' | 'clock';
  /** Show warning color when time is low */
  showWarning?: boolean;
  /** Warning threshold in seconds */
  warningThreshold?: number;
  /** Callback when timer expires */
  onExpire?: () => void;
  /** Container style */
  style?: ViewStyle;
}

/**
 * Countdown timer display component
 * @param {TimerDisplayProps} props - Component props
 * @returns {JSX.Element} Timer display
 */
export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  endTime,
  format = 'short',
  showWarning = true,
  warningThreshold = 3600, // 1 hour
  onExpire,
  style,
}) => {
  const { theme } = useTheme();
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const end = endTime instanceof Date ? endTime.getTime() : endTime;
      const now = Date.now();
      const difference = Math.max(0, end - now);
      return Math.floor(difference / 1000); // Convert to seconds
    };

    const updateTimer = () => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      
      if (remaining === 0 && onExpire) {
        onExpire();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [endTime, onExpire]);

  const formatTime = (seconds: number): string => {
    if (seconds === 0) return 'Expired';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    switch (format) {
      case 'clock':
        return `${hours.toString().padStart(2, '0')}:${minutes
          .toString()
          .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      
      case 'long':
        if (hours > 0) {
          return `${hours} ${hours === 1 ? 'hour' : 'hours'} left`;
        } else if (minutes > 0) {
          return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} left`;
        } else {
          return `${secs} ${secs === 1 ? 'second' : 'seconds'} left`;
        }
      
      default: // 'short'
        if (hours > 0) {
          return `${hours}h left`;
        } else if (minutes > 0) {
          return `${minutes}m left`;
        } else {
          return `${secs}s left`;
        }
    }
  };

  const isWarning = showWarning && timeLeft > 0 && timeLeft <= warningThreshold;
  const textColor = timeLeft === 0 
    ? theme.colors.muted 
    : isWarning 
      ? theme.colors.destructive 
      : theme.colors.textSecondary;

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.timer, { color: textColor }]}>
        {formatTime(timeLeft)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Container styles if needed
  },
  timer: {
    fontSize: 14,
    fontWeight: '500',
  },
}); 