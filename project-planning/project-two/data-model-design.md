# SnapConnect Data Model Design

## 🎯 Design Principles
1. **Dual-Use Architecture**: Same content types, different persistence rules
2. **Performance First**: Optimize for fast reads (viewing content)
3. **Scalability**: Design for millions of messages and thousands of groups
4. **Privacy**: Clear separation between ephemeral and permanent content

## 📊 Core Tables

### 1. **users** (extends Supabase auth.users)
```sql
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. **messages** (unified content table)
```sql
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

-- Indexes for performance
CREATE INDEX idx_messages_group_id ON messages(group_id) WHERE message_mode = 'study';
CREATE INDEX idx_messages_recipient_id ON messages(recipient_id) WHERE message_mode = 'social';
CREATE INDEX idx_messages_expires_at ON messages(expires_at) WHERE expires_at IS NOT NULL;
CREATE INDEX idx_messages_ocr_text ON messages USING gin(to_tsvector('english', ocr_text));
```

### 3. **class_groups**
```sql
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

-- Function to generate unique invite codes
CREATE OR REPLACE FUNCTION generate_invite_code() 
RETURNS TEXT AS $$
BEGIN
  RETURN upper(substr(md5(random()::text), 1, 8));
END;
$$ LANGUAGE plpgsql;
```

### 4. **group_members**
```sql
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

-- Index for fast lookups
CREATE INDEX idx_group_members_user_id ON group_members(user_id);
```

### 5. **friends**
```sql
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

-- Index for bidirectional lookups
CREATE INDEX idx_friends_friend_id ON friends(friend_id);
```

### 6. **study_sessions**
```sql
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

-- Index for finding active sessions
CREATE INDEX idx_study_sessions_times ON study_sessions(start_time, end_time);
```

### 7. **session_attendees**
```sql
CREATE TABLE public.session_attendees (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES public.study_sessions(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(session_id, user_id)
);
```

## 🔐 Row Level Security (RLS) Policies

### Messages Table
```sql
-- Study messages: viewable by group members
CREATE POLICY "Study messages viewable by group members" ON messages
  FOR SELECT USING (
    message_mode = 'study' AND 
    EXISTS (
      SELECT 1 FROM group_members 
      WHERE group_members.group_id = messages.group_id 
      AND group_members.user_id = auth.uid()
    )
  );

-- Social messages: viewable by sender and recipient
CREATE POLICY "Social messages viewable by participants" ON messages
  FOR SELECT USING (
    message_mode = 'social' AND 
    (sender_id = auth.uid() OR recipient_id = auth.uid())
  );

-- Users can create messages
CREATE POLICY "Users can create messages" ON messages
  FOR INSERT WITH CHECK (sender_id = auth.uid());

-- Recipients can update viewed status
CREATE POLICY "Recipients can mark as viewed" ON messages
  FOR UPDATE USING (
    message_mode = 'social' AND 
    recipient_id = auth.uid()
  );
```

## 🚀 Performance Optimizations

### 1. Expired Content Cleanup
```sql
-- Function to clean up expired social messages
CREATE OR REPLACE FUNCTION cleanup_expired_messages() 
RETURNS void AS $$
BEGIN
  DELETE FROM messages 
  WHERE message_mode = 'social' 
  AND expires_at < NOW() - INTERVAL '1 hour';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup every hour
SELECT cron.schedule('cleanup-expired-messages', '0 * * * *', 'SELECT cleanup_expired_messages()');
```

### 2. Full-Text Search for Study Content
```sql
-- Add search vector column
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
```

### 3. Group Statistics View
```sql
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
```

## 📱 Real-time Subscriptions

### Key Subscriptions Needed
1. **New messages in groups** - When study content is added
2. **Friend requests** - When someone adds you
3. **Social messages** - When you receive a snap
4. **Study session updates** - When sessions are created/modified

```javascript
// Example subscription for group messages
const groupMessagesSubscription = supabase
  .channel('group_messages')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `group_id=eq.${groupId}`
  }, handleNewMessage)
  .subscribe();
```

## 🔄 Migration Strategy

### Initial Setup Order
1. Create profiles table
2. Create class_groups table
3. Create messages table (depends on profiles and groups)
4. Create group_members table
5. Create friends table
6. Create study_sessions and attendees tables
7. Add RLS policies
8. Create indexes and functions

### Sample Data for Testing
```sql
-- Insert test group
INSERT INTO class_groups (name, course_code, university, semester, creator_id)
VALUES ('Calculus II', 'MATH 220', 'State University', 'Spring 2025', auth.uid());

-- Join the group
INSERT INTO group_members (group_id, user_id, role)
VALUES ('[group_id]', auth.uid(), 'admin');
```

## 🎯 Key Design Decisions

1. **Unified Messages Table**: Instead of separate tables for study/social content, we use one table with a mode field. This allows code reuse and simpler queries.

2. **Flexible Content Storage**: The same table handles photos, videos, and text, reducing complexity.

3. **Search Optimization**: Full-text search on OCR content makes finding study materials fast.

4. **Automatic Cleanup**: Expired social content is automatically removed to save storage.

5. **Performance Indexes**: Strategic indexes on frequently queried fields ensure fast response times.

---

*This data model supports all our user stories while maintaining flexibility for future features.* 