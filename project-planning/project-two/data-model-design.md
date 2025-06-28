# Studybara Data Model Design - Final v2

## 🎯 Design Principles
1. **Unified Architecture**: All interactions are groups (even 1-on-1 chats)
2. **Performance First**: Optimize for real-time messaging and document access
3. **Simplicity**: Minimal tables, clear relationships
4. **Privacy**: Group-scoped content with proper RLS

## 📊 Core Tables

### 1. **profiles** (extends Supabase auth.users)
```sql
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for user lookups
CREATE INDEX idx_profiles_email ON profiles(email);
```

### 2. **groups** (handles both multi-person and 1-on-1)
```sql
CREATE TABLE public.groups (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT,
  description TEXT,
  is_direct_message BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX idx_groups_created_by ON groups(created_by);
CREATE INDEX idx_groups_is_direct ON groups(is_direct_message);
```

### 3. **group_members**
```sql
CREATE TABLE public.group_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_admin BOOLEAN DEFAULT FALSE,
  last_read TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- Indexes for performance
CREATE INDEX idx_group_members_user_id ON group_members(user_id);
CREATE INDEX idx_group_members_group_id ON group_members(group_id);
```

### 4. **messages** (unified for all content types)
```sql
CREATE TABLE public.messages (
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
CREATE INDEX idx_messages_group_created ON messages(group_id, created_at DESC);
CREATE INDEX idx_messages_sender ON messages(sender_id);
```

### 5. **documents**
```sql
CREATE TABLE public.documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES auth.users(id),
  filename TEXT NOT NULL,
  description TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for document queries
CREATE INDEX idx_documents_group_id ON documents(group_id);
CREATE INDEX idx_documents_uploaded_by ON documents(uploaded_by);
```

## 🔐 Row Level Security (RLS) Policies

### Groups Table
```sql
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;

-- Users can see groups they're members of
CREATE POLICY "Users see their groups" ON groups
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = groups.id
      AND group_members.user_id = auth.uid()
    )
  );

-- For MVP: All users can see all groups (for discovery)
CREATE POLICY "All groups visible for discovery" ON groups
  FOR SELECT USING (true);

-- Users can create groups
CREATE POLICY "Users can create groups" ON groups
  FOR INSERT WITH CHECK (created_by = auth.uid());

-- Group creators can update their groups
CREATE POLICY "Creators can update groups" ON groups
  FOR UPDATE USING (created_by = auth.uid());
```

### Group Members Table
```sql
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;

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

-- Users can leave groups
CREATE POLICY "Users can leave groups" ON group_members
  FOR DELETE USING (user_id = auth.uid());
```

### Messages Table
```sql
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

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
```

### Documents Table
```sql
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Users can see documents in their groups
CREATE POLICY "Users see group documents" ON documents
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = documents.group_id
      AND group_members.user_id = auth.uid()
    )
  );

-- Users can upload documents to their groups
CREATE POLICY "Users can upload documents" ON documents
  FOR INSERT WITH CHECK (
    uploaded_by = auth.uid() AND
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = documents.group_id
      AND group_members.user_id = auth.uid()
    )
  );
```

## 🚀 Real-time Subscriptions

### Key Subscriptions
```javascript
// New messages in a group
const messagesSubscription = supabase
  .channel(`messages:${groupId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `group_id=eq.${groupId}`
  }, handleNewMessage)
  .subscribe();

// Group member changes
const membersSubscription = supabase
  .channel(`members:${groupId}`)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'group_members',
    filter: `group_id=eq.${groupId}`
  }, handleMemberChange)
  .subscribe();

// New documents
const documentsSubscription = supabase
  .channel(`documents:${groupId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'documents',
    filter: `group_id=eq.${groupId}`
  }, handleNewDocument)
  .subscribe();
```

## 🔄 Migration Order

1. Create profiles table
2. Create groups table
3. Create group_members table
4. Create documents table
5. Create messages table (depends on documents)
6. Add all RLS policies
7. Create indexes

## 📝 Helper Functions

### Auto-join for 2-person groups
```sql
CREATE OR REPLACE FUNCTION auto_join_direct_message()
RETURNS TRIGGER AS $$
DECLARE
  other_user_id UUID;
BEGIN
  -- Only for direct messages
  IF NEW.is_direct_message THEN
    -- Get the other user from the group name or members
    -- Implementation depends on how we pass the other user
    -- For now, assume it's passed via a temporary table or parameter
    
    -- Add both users as members
    INSERT INTO group_members (group_id, user_id, is_admin)
    VALUES 
      (NEW.id, NEW.created_by, TRUE),
      (NEW.id, other_user_id, FALSE);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Update last_read timestamp
```sql
CREATE OR REPLACE FUNCTION update_last_read()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE group_members
  SET last_read = NOW()
  WHERE group_id = NEW.group_id 
  AND user_id = auth.uid();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger when viewing messages
CREATE TRIGGER update_last_read_trigger
  AFTER SELECT ON messages
  FOR EACH ROW EXECUTE FUNCTION update_last_read();
```

## 🎯 Key Design Decisions

1. **Unified Groups**: Both multi-person groups and 1-on-1 chats use the same table with `is_direct_message` flag

2. **Simple Messages**: One table handles all content types (text, photo, video, document references)

3. **Document References**: Documents have their own table for metadata, messages just reference them

4. **No User Profiles Table**: Using auth.users directly with minimal profile extension

5. **Real-time First**: Designed for Supabase real-time subscriptions from the start

6. **MVP Simplicity**: All groups visible to all users for easy discovery (can be restricted later)

## 📊 Storage Buckets

```sql
-- Create storage buckets (via Supabase dashboard or API)
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('media', 'media', false),      -- For photos/videos
  ('documents', 'documents', false); -- For text documents

-- Storage policies
CREATE POLICY "Users can upload media" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'media' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view group media" ON storage.objects
  FOR SELECT USING (
    bucket_id IN ('media', 'documents')
    -- Additional group membership check needed
  );
```

## 🔍 Future Considerations

1. **Search**: Add full-text search on messages and documents
2. **Notifications**: Track push notification tokens and preferences
3. **AI Context**: Store document embeddings for RAG
4. **Analytics**: Track feature usage and engagement
5. **Moderation**: Content flagging and reporting system

---

*This simplified data model supports all core features while maintaining flexibility for future enhancements.* 