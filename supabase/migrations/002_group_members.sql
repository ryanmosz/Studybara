-- Migration: 002_group_members.sql
-- Description: Create group_members table for membership tracking
-- Date: 2024-12-19

-- Create group_members table
CREATE TABLE IF NOT EXISTS public.group_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_admin BOOLEAN DEFAULT FALSE,
  last_read TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);

-- Enable RLS on group_members
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users see group members" ON group_members;
DROP POLICY IF EXISTS "Users can join groups" ON group_members;
DROP POLICY IF EXISTS "Users can leave groups" ON group_members;
DROP POLICY IF EXISTS "Admins can remove members" ON group_members;
DROP POLICY IF EXISTS "Admins can update member roles" ON group_members;

-- RLS Policies for group_members
-- Users can see members of their groups
CREATE POLICY "Users see group members" ON group_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members gm
      WHERE gm.group_id = group_members.group_id
      AND gm.user_id = auth.uid()
    )
  );

-- Users can join groups (simplified for MVP)
CREATE POLICY "Users can join groups" ON group_members
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can leave groups (delete their own membership)
CREATE POLICY "Users can leave groups" ON group_members
  FOR DELETE USING (user_id = auth.uid());

-- Group admins can remove members
CREATE POLICY "Admins can remove members" ON group_members
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM group_members gm
      WHERE gm.group_id = group_members.group_id
      AND gm.user_id = auth.uid()
      AND gm.is_admin = true
    )
  );

-- Group admins can update member roles
CREATE POLICY "Admins can update member roles" ON group_members
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM group_members gm
      WHERE gm.group_id = group_members.group_id
      AND gm.user_id = auth.uid()
      AND gm.is_admin = true
    )
  );

-- Function to update last_read timestamp when user views messages
CREATE OR REPLACE FUNCTION update_last_read_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the last_read for the user in this group
  UPDATE group_members
  SET last_read = NOW()
  WHERE group_id = NEW.group_id 
  AND user_id = auth.uid();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note: This trigger will be created after the messages table exists
-- CREATE TRIGGER update_last_read_on_message_view
--   AFTER INSERT ON messages
--   FOR EACH ROW EXECUTE FUNCTION update_last_read_timestamp();

-- Helper function for auto-joining users to direct message groups
CREATE OR REPLACE FUNCTION auto_join_direct_message_members(
  p_group_id UUID,
  p_creator_id UUID,
  p_other_user_id UUID
)
RETURNS VOID AS $$
BEGIN
  -- Add creator as admin
  INSERT INTO group_members (group_id, user_id, is_admin)
  VALUES (p_group_id, p_creator_id, TRUE);
  
  -- Add other user as regular member
  INSERT INTO group_members (group_id, user_id, is_admin)
  VALUES (p_group_id, p_other_user_id, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has unread messages in a group
CREATE OR REPLACE FUNCTION has_unread_messages(p_group_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_last_read TIMESTAMP WITH TIME ZONE;
  v_has_unread BOOLEAN;
BEGIN
  -- Get user's last_read timestamp
  SELECT last_read INTO v_last_read
  FROM group_members
  WHERE group_id = p_group_id AND user_id = p_user_id;
  
  -- Check if there are messages after last_read
  -- This will be used after messages table is created
  -- For now, return false
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER; 