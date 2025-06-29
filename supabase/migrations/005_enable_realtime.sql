-- Migration: 005_enable_realtime.sql
-- Description: Enable real-time for messages table
-- Date: 2024-12-19

-- Enable real-time on messages table
ALTER TABLE messages REPLICA IDENTITY FULL;

-- Also enable on groups table for group updates
ALTER TABLE groups REPLICA IDENTITY FULL;

-- And on group_members for membership changes
ALTER TABLE group_members REPLICA IDENTITY FULL;

-- Add tables to the supabase_realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE groups;
ALTER PUBLICATION supabase_realtime ADD TABLE group_members; 