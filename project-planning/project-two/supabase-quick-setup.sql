-- SnapConnect Supabase Schema
-- Run this in Supabase SQL editor to set up your database

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For text search

-- 1. Profiles table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Function to generate unique invite codes
CREATE OR REPLACE FUNCTION generate_invite_code() 
RETURNS TEXT AS $$
BEGIN
  RETURN upper(substr(md5(random()::text), 1, 8));
END;
$$ LANGUAGE plpgsql;

-- 2. Class Groups table
CREATE TABLE public.class_groups (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  course_code TEXT NOT NULL,
  university TEXT NOT NULL,
  semester TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL DEFAULT generate_invite_code(),
  creator_id UUID REFERENCES public.profiles(id) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Settings
  auto_ocr BOOLEAN DEFAULT TRUE,
  require_approval BOOLEAN DEFAULT FALSE
);

-- 3. Messages table (unified for study and social content)
CREATE TABLE public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sender_id UUID REFERENCES public.profiles(id) NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('photo', 'video', 'text')),
  message_mode TEXT NOT NULL CHECK (message_mode IN ('study', 'social')),
  
  -- Content fields
  media_url TEXT, -- for photos/videos
  text_content TEXT, -- for text overlay or pure text messages
  thumbnail_url TEXT, -- for video thumbnails
  
  -- Study mode specific
  group_id UUID REFERENCES public.class_groups(id), -- NULL for social
  ocr_text TEXT, -- extracted text from OCR
  content_tags TEXT[], -- ['whiteboard', 'notes', 'textbook']
  
  -- Social mode specific  
  recipient_id UUID REFERENCES public.profiles(id), -- NULL for study
  expires_at TIMESTAMP WITH TIME ZONE, -- NULL for study
  viewed BOOLEAN DEFAULT FALSE,
  viewed_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  filter_used TEXT, -- name of filter/effect applied
  duration INTEGER, -- video duration in seconds
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT study_has_group CHECK (
    (message_mode = 'study' AND group_id IS NOT NULL) OR message_mode != 'study'
  ),
  CONSTRAINT social_has_recipient CHECK (
    (message_mode = 'social' AND recipient_id IS NOT NULL) OR message_mode != 'social'
  )
);

-- 4. Group Members table
CREATE TABLE public.group_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  group_id UUID REFERENCES public.class_groups(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'moderator', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  contribution_count INTEGER DEFAULT 0,
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- 5. Friends table
CREATE TABLE public.friends (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  friend_id UUID REFERENCES public.profiles(id) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'blocked')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, friend_id),
  CHECK (user_id != friend_id)
);

-- 6. Study Sessions table
CREATE TABLE public.study_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  class_group_id UUID REFERENCES public.class_groups(id) NOT NULL,
  creator_id UUID REFERENCES public.profiles(id) NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT NOT NULL,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  max_attendees INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  canceled BOOLEAN DEFAULT FALSE,
  
  -- Ensure end time is after start time
  CHECK (end_time > start_time)
);

-- 7. Session Attendees table
CREATE TABLE public.session_attendees (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES public.study_sessions(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(session_id, user_id)
);

-- Create indexes for performance
CREATE INDEX idx_messages_group_id ON messages(group_id) WHERE message_mode = 'study';
CREATE INDEX idx_messages_recipient_id ON messages(recipient_id) WHERE message_mode = 'social';
CREATE INDEX idx_messages_expires_at ON messages(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX idx_messages_ocr_text ON messages USING gin(to_tsvector('english', ocr_text));
CREATE INDEX idx_group_members_user_id ON group_members(user_id);
CREATE INDEX idx_friends_friend_id ON friends(friend_id);
CREATE INDEX idx_study_sessions_times ON study_sessions(start_time, end_time);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_attendees ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" 
  ON public.profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

-- Messages policies
CREATE POLICY "Study messages viewable by group members" ON messages
  FOR SELECT USING (
    message_mode = 'study' AND 
    EXISTS (
      SELECT 1 FROM group_members 
      WHERE group_members.group_id = messages.group_id 
      AND group_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Social messages viewable by participants" ON messages
  FOR SELECT USING (
    message_mode = 'social' AND 
    (sender_id = auth.uid() OR recipient_id = auth.uid())
  );

CREATE POLICY "Users can create messages" ON messages
  FOR INSERT WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Recipients can mark as viewed" ON messages
  FOR UPDATE USING (
    message_mode = 'social' AND 
    recipient_id = auth.uid()
  );

-- Class Groups policies
CREATE POLICY "Users can view groups they're in" 
  ON public.class_groups FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM public.group_members 
    WHERE group_members.group_id = class_groups.id 
    AND group_members.user_id = auth.uid()
  ));

CREATE POLICY "Users can create groups" 
  ON public.class_groups FOR INSERT 
  WITH CHECK (auth.uid() = creator_id);

-- Group Members policies
CREATE POLICY "Users can view members of their groups" 
  ON public.group_members FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM public.group_members gm 
    WHERE gm.group_id = group_members.group_id 
    AND gm.user_id = auth.uid()
  ));

CREATE POLICY "Users can join groups" 
  ON public.group_members FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Friends policies
CREATE POLICY "Users can view their friends" 
  ON public.friends FOR SELECT 
  USING (auth.uid() = user_id OR auth.uid() = friend_id);

CREATE POLICY "Users can add friends" 
  ON public.friends FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Study Sessions policies
CREATE POLICY "Users can view sessions in their groups" 
  ON public.study_sessions FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM public.group_members 
    WHERE group_members.group_id = study_sessions.class_group_id 
    AND group_members.user_id = auth.uid()
  ));

CREATE POLICY "Group members can create sessions" 
  ON public.study_sessions FOR INSERT 
  WITH CHECK (
    auth.uid() = creator_id 
    AND EXISTS (
      SELECT 1 FROM public.group_members 
      WHERE group_members.group_id = class_group_id 
      AND group_members.user_id = auth.uid()
    )
  );

-- Session Attendees policies
CREATE POLICY "Users can view attendees of sessions they can see" 
  ON public.session_attendees FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM public.study_sessions ss
    JOIN public.group_members gm ON gm.group_id = ss.class_group_id
    WHERE ss.id = session_attendees.session_id 
    AND gm.user_id = auth.uid()
  ));

CREATE POLICY "Users can join sessions" 
  ON public.session_attendees FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('media', 'media', false),
  ('avatars', 'avatars', false);

-- Storage policies
CREATE POLICY "Users can upload media" 
  ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id IN ('media', 'avatars') AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view media" 
  ON storage.objects FOR SELECT 
  USING (bucket_id IN ('media', 'avatars'));

-- Performance optimization functions

-- Function to clean up expired social messages
CREATE OR REPLACE FUNCTION cleanup_expired_messages() 
RETURNS void AS $$
BEGIN
  DELETE FROM messages 
  WHERE message_mode = 'social' 
  AND expires_at < NOW() - INTERVAL '1 hour';
END;
$$ LANGUAGE plpgsql;

-- Add search vector column for full-text search
ALTER TABLE messages ADD COLUMN search_vector tsvector;

-- Update search vector on insert/update
CREATE OR REPLACE FUNCTION messages_search_vector_update() 
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := 
    setweight(to_tsvector('english', COALESCE(NEW.text_content, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.ocr_text, '')), 'B');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER messages_search_vector_trigger 
  BEFORE INSERT OR UPDATE ON messages
  FOR EACH ROW EXECUTE FUNCTION messages_search_vector_update();

-- Index for fast search
CREATE INDEX idx_messages_search ON messages USING gin(search_vector);

-- Create helpful views

-- Group statistics view
CREATE VIEW group_statistics AS
SELECT 
  g.id as group_id,
  g.name as group_name,
  COUNT(DISTINCT gm.user_id) as member_count,
  COUNT(DISTINCT m.id) as content_count,
  MAX(m.created_at) as last_activity
FROM class_groups g
LEFT JOIN group_members gm ON g.id = gm.group_id
LEFT JOIN messages m ON g.id = m.group_id AND m.message_mode = 'study'
GROUP BY g.id, g.name;

-- Active sessions view
CREATE VIEW active_sessions AS
SELECT 
  ss.*,
  COUNT(sa.user_id) as attendee_count
FROM study_sessions ss
LEFT JOIN session_attendees sa ON ss.id = sa.session_id
WHERE ss.end_time > NOW() - INTERVAL '1 hour'
  AND ss.canceled = FALSE
GROUP BY ss.id; 