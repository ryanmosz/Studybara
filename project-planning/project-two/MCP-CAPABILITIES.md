# Supabase MCP Capabilities Reference

## 🎯 Quick Summary

MCP provides **read-only access** to your Supabase database schema for the agent.
- The agent CAN execute commands on your local machine (npm, git, etc.)
- The agent CANNOT execute operations on Supabase servers (migrations, RLS changes, etc.)
- Human must run SQL migrations and admin operations in Supabase Dashboard

## ✅ What MCP Allows the Agent to Do

### 1. Read Database Schema via MCP
The agent can analyze your database structure via MCP to understand:
- Table names and relationships
- Column types and constraints
- Existing indexes and keys
- RLS policies in place

### 2. Generate Database Operations
The agent can **write code** for the human to execute:

```javascript
// The agent can generate these for the human to run in the app:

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

### 3. Generate Complex Queries
The agent understands your schema via MCP and can write sophisticated queries:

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

### 4. Generate SQL Migrations
The agent can write SQL for the human to run in Supabase Dashboard:

```sql
-- Add a new column
ALTER TABLE messages 
ADD COLUMN like_count INTEGER DEFAULT 0;

-- Create an index
CREATE INDEX idx_messages_group_id ON messages(group_id);

-- Add RLS policy
CREATE POLICY "Users can view their own messages"
ON messages FOR SELECT
TO authenticated
USING (auth.uid() = sender_id OR auth.uid() = recipient_id);
```

### 5. Generate Storage Operations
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

### 6. Generate Auth Code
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

## ❌ What the Agent CANNOT Do (on Supabase)

The agent cannot execute operations on Supabase servers:
- **Cannot run** SQL queries or migrations in Supabase Dashboard
- **Cannot create** tables or modify schema on Supabase
- **Cannot insert** data directly into Supabase (only via your app)
- **Cannot modify** RLS policies on Supabase
- **Cannot change** Supabase project settings
- **Cannot access** Supabase admin functions

## ✅ What the Agent CAN Do (Locally)

The agent can execute on your local development machine:
- **Run** `npm install` to add packages
- **Execute** `npm run dev` to start servers
- **Create** and edit files locally
- **Run** git commands for version control
- **Execute** database commands if you have local PostgreSQL
- **Start** Docker containers
- **Run** tests and linters

## 🚀 The Workflow: Local Execution + Remote Guidance

### Example: Adding a New Feature

**Human:** "I need to add a favorites feature to StudySnap"

**Agent executes locally:**
```bash
# Creates files
touch src/services/favorites.ts
touch src/components/FavoriteButton.tsx

# Installs any needed packages
npm install react-native-vector-icons

# Commits changes
git add .
git commit -m "feat: add favorites feature structure"
```

**Agent generates for Supabase:**
```sql
-- Human runs this in Supabase Dashboard:
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

CREATE POLICY "Users can manage own favorites"
ON favorites FOR ALL
TO authenticated
USING (auth.uid() = user_id);
```

### Example: Debugging

**Human:** "Why am I getting a null error when fetching messages?"

**Agent:**
1. Reads message fetching code locally
2. Analyzes database schema via MCP
3. Identifies missing join or null field
4. Updates code locally to fix the issue
5. Runs tests locally to verify

## 📝 Best Practices

### For the Human Developer:
1. **Let agent handle local tasks** - It can run all local commands
2. **Review SQL before running** in Supabase Dashboard
3. **Understand the division** - Local = automated, Supabase = manual
4. **Provide feedback** - Share errors from both local and Supabase

### When Working with the Agent:
1. **Be clear about location** - "Install locally" vs "Create in Supabase"
2. **Leverage automation** - Let agent handle all local setup
3. **Focus on Supabase tasks** - That's where human input is needed
4. **Trust local execution** - Agent can handle complex local workflows

## 🎯 Key Takeaway

The agent is a full development partner who can:
- Execute everything on your local machine
- Read and understand your Supabase structure via MCP
- Generate perfect SQL and code based on that understanding

But for security, Supabase operations require human execution. This creates an efficient workflow where most work is automated, and human intervention is only needed for database administration tasks. 