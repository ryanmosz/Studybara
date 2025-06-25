# Supabase MCP Capabilities Reference

## 🎯 Quick Summary

MCP provides **application-level access** to your Supabase database, NOT admin access.
Think of it as having the same permissions as your React Native app.

## ✅ Current MCP Capabilities

### 1. Database CRUD Operations
```javascript
// Examples of what you CAN do:

// SELECT - Query data
await supabase.from('messages').select('*').eq('sender_id', userId)

// INSERT - Add records  
await supabase.from('messages').insert({ content: 'Hello', sender_id: userId })

// UPDATE - Modify records
await supabase.from('profiles').update({ display_name: 'New Name' }).eq('id', userId)

// DELETE - Remove records
await supabase.from('messages').delete().eq('id', messageId)

// UPSERT - Insert or update
await supabase.from('profiles').upsert({ id: userId, username: 'user123' })
```

### 2. Complex Queries
```javascript
// Joins
await supabase
  .from('messages')
  .select(`
    *,
    sender:profiles!sender_id(username, avatar_url),
    group:class_groups!group_id(name, course_code)
  `)

// Aggregations
await supabase
  .from('messages')
  .select('*', { count: 'exact' })
  .eq('group_id', groupId)

// Full-text search
await supabase
  .from('messages')
  .select('*')
  .textSearch('ocr_text', 'calculus formula')
```

### 3. Real-time Subscriptions
```javascript
// Listen to changes
const subscription = supabase
  .channel('messages')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `group_id=eq.${groupId}`
  }, payload => {
    console.log('New message:', payload.new)
  })
  .subscribe()
```

### 4. Storage Operations
```javascript
// Upload files
await supabase.storage
  .from('study-materials')
  .upload(`notes/${userId}/calculus.pdf`, file)

// Get public URL
const { data } = supabase.storage
  .from('study-materials')
  .getPublicUrl('notes/example.pdf')

// List files
await supabase.storage
  .from('study-materials')
  .list('notes', { limit: 100 })
```

### 5. Authentication
```javascript
// Sign up
await supabase.auth.signUp({ email, password })

// Sign in
await supabase.auth.signInWithPassword({ email, password })

// Reset password
await supabase.auth.resetPasswordForEmail(email)

// Update user
await supabase.auth.updateUser({ data: { display_name: 'John' } })
```

### 6. RPC Functions
```javascript
// Call custom database functions
await supabase.rpc('get_study_statistics', { user_id: userId })
await supabase.rpc('calculate_gpa', { student_id: studentId })
```

## ❌ What MCP CANNOT Do

- **ALTER TABLE** - Change table structure
- **CREATE/DROP** - Create or delete tables
- **GRANT/REVOKE** - Change permissions
- **CREATE POLICY** - Modify RLS policies
- **CREATE FUNCTION** - Add database functions
- **CREATE TRIGGER** - Add triggers
- **CREATE INDEX** - Add indexes
- **TRUNCATE** - Clear entire tables
- **Database backups/restores**
- **Access system tables**

## 🚀 Recommended Enhancements

### 1. Enable Vector Search (for AI features)
```json
// In mcp.json
{
  "mcpServers": {
    "supabase": {
      "args": [
        // ... existing args
        "--enable-vector-search"
      ]
    }
  }
}
```

Benefits:
- Semantic search on study materials
- Find similar notes/messages
- AI-powered content recommendations

### 2. Add Custom RPC Functions
Create these in Supabase Dashboard:

```sql
-- Get user's study statistics
CREATE OR REPLACE FUNCTION get_study_stats(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  stats JSON;
BEGIN
  SELECT json_build_object(
    'total_messages', COUNT(*) FILTER (WHERE sender_id = p_user_id),
    'study_sessions_attended', COUNT(DISTINCT sa.session_id),
    'groups_joined', COUNT(DISTINCT gm.group_id)
  ) INTO stats
  FROM profiles p
  LEFT JOIN messages m ON m.sender_id = p.id
  LEFT JOIN session_attendees sa ON sa.user_id = p.id
  LEFT JOIN group_members gm ON gm.user_id = p.id
  WHERE p.id = p_user_id;
  
  RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Search for study buddies
CREATE OR REPLACE FUNCTION find_study_buddies(
  p_user_id UUID,
  p_course_code TEXT
)
RETURNS TABLE (
  user_id UUID,
  username TEXT,
  shared_groups INT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.username,
    COUNT(DISTINCT gm2.group_id)::INT as shared_groups
  FROM profiles p
  JOIN group_members gm1 ON gm1.user_id = p.id
  JOIN class_groups cg ON cg.id = gm1.group_id
  JOIN group_members gm2 ON gm2.group_id = gm1.group_id
  WHERE 
    gm2.user_id = p_user_id
    AND p.id != p_user_id
    AND cg.course_code = p_course_code
  GROUP BY p.id, p.username
  ORDER BY shared_groups DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 3. Storage Buckets Configuration
Set up in Supabase Dashboard:
- `study-materials` - For notes and documents
- `message-media` - For photo/video messages  
- `profile-avatars` - For user avatars

### 4. Database Functions for Complex Operations
```sql
-- Batch operations
CREATE OR REPLACE FUNCTION mark_messages_as_viewed(
  p_user_id UUID,
  p_message_ids UUID[]
)
RETURNS VOID AS $$
BEGIN
  UPDATE messages
  SET viewed = true, viewed_at = NOW()
  WHERE id = ANY(p_message_ids)
  AND recipient_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## 📝 Best Practices

1. **Always respect RLS** - MCP enforces it automatically
2. **Use transactions** for multi-step operations
3. **Leverage RPC functions** for complex logic
4. **Cache frequently accessed data** client-side
5. **Use real-time sparingly** - It has connection limits
6. **Batch operations** when possible to reduce API calls

## 🔗 Useful Resources

- [Supabase JavaScript Client Docs](https://supabase.com/docs/reference/javascript/introduction)
- [PostgREST API](https://postgrest.org/en/stable/api.html)
- [Supabase RLS Guide](https://supabase.com/docs/guides/auth/row-level-security) 