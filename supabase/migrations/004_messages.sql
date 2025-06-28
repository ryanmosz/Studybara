-- Migration: 004_messages.sql
-- Description: Create unified messages table for all content types
-- Date: 2024-12-19

-- Create messages table (unified for all content types)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES auth.users(id),
  content_type TEXT CHECK (content_type IN ('text', 'photo', 'video', 'document')),
  text_content TEXT,
  media_url TEXT,
  thumbnail_url TEXT,
  document_id UUID REFERENCES documents(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast message retrieval
CREATE INDEX IF NOT EXISTS idx_messages_group_created ON messages(group_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_document ON messages(document_id);

-- Enable RLS on messages
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users see group messages" ON messages;
DROP POLICY IF EXISTS "Users can send messages" ON messages;

-- RLS Policies for messages
-- Users can see messages in their groups
CREATE POLICY "Users see group messages" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = messages.group_id
      AND group_members.user_id = auth.uid()
    )
  );

-- Users can send messages to their groups
CREATE POLICY "Users can send messages" ON messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = messages.group_id
      AND group_members.user_id = auth.uid()
    )
  );

-- Users cannot update messages (immutable)
-- Users cannot delete messages (immutable for MVP)

-- Drop trigger if exists before creating
DROP TRIGGER IF EXISTS update_last_read_on_message_view ON messages;

-- Create the trigger for updating last_read (defined in 002_group_members.sql)
CREATE TRIGGER update_last_read_on_message_view
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION update_last_read_timestamp();

-- Update the has_unread_messages function now that messages table exists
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
  
  -- If user is not a member, return false
  IF v_last_read IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Check if there are messages after last_read
  SELECT EXISTS(
    SELECT 1 FROM messages
    WHERE group_id = p_group_id
    AND created_at > v_last_read
    LIMIT 1
  ) INTO v_has_unread;
  
  RETURN v_has_unread;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Function to create auto-notification message when document is uploaded
CREATE OR REPLACE FUNCTION create_document_upload_message()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert a message to notify group members about the document upload
  INSERT INTO messages (
    group_id,
    sender_id,
    content_type,
    document_id,
    text_content,
    created_at
  ) VALUES (
    NEW.group_id,
    NEW.uploaded_by,
    'document',
    NEW.id,
    NEW.filename, -- Store filename in text_content for easy display
    NEW.created_at
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists before creating
DROP TRIGGER IF EXISTS create_message_on_document_upload ON documents;

-- Trigger to auto-create message when document is uploaded
CREATE TRIGGER create_message_on_document_upload
  AFTER INSERT ON documents
  FOR EACH ROW EXECUTE FUNCTION create_document_upload_message();

-- Helper function to get recent messages for a group
CREATE OR REPLACE FUNCTION get_recent_messages(
  p_group_id UUID,
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  sender_id UUID,
  sender_name TEXT,
  content_type TEXT,
  text_content TEXT,
  media_url TEXT,
  thumbnail_url TEXT,
  document_id UUID,
  document_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    m.id,
    m.sender_id,
    p.display_name as sender_name,
    m.content_type,
    m.text_content,
    m.media_url,
    m.thumbnail_url,
    m.document_id,
    d.filename as document_name,
    m.created_at
  FROM messages m
  JOIN profiles p ON p.id = m.sender_id
  LEFT JOIN documents d ON d.id = m.document_id
  WHERE m.group_id = p_group_id
  ORDER BY m.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Storage bucket policies for media (reference only - create buckets via Dashboard)
-- Note: These policies would be applied to the storage.objects table
-- CREATE POLICY "Users can upload media" ON storage.objects
--   FOR INSERT WITH CHECK (
--     bucket_id = 'media' AND
--     auth.uid()::text = (storage.foldername(name))[1]
--   );

-- CREATE POLICY "Users can view media in their groups" ON storage.objects
--   FOR SELECT USING (
--     bucket_id = 'media' AND
--     EXISTS (
--       SELECT 1 FROM messages m
--       JOIN group_members gm ON gm.group_id = m.group_id
--       WHERE (m.media_url LIKE '%' || storage.objects.name || '%' OR
--              m.thumbnail_url LIKE '%' || storage.objects.name || '%')
--       AND gm.user_id = auth.uid()
--     )
--   ); 