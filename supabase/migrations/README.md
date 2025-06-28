# Supabase Database Migrations

## Overview
These migration files create the database schema for Studybara's simplified design.

## Migration Files
1. **001_profiles_and_groups.sql** - Creates profiles table (extends auth.users) and groups table
2. **002_group_members.sql** - Creates group_members table for membership tracking
3. **003_documents.sql** - Creates documents table for file metadata
4. **004_messages.sql** - Creates messages table for all content types

## Running the Migrations

### Step 1: Access Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to the **SQL Editor** (in the left sidebar)

### Step 2: Run Each Migration in Order
1. Open `001_profiles_and_groups.sql`
2. Copy the entire contents
3. Paste into the SQL Editor
4. Click "Run" and verify success
5. Repeat for files 002, 003, and 004 **in that exact order**

### Step 3: Verify Tables
1. Go to **Table Editor** in the sidebar
2. Confirm these tables exist:
   - `profiles`
   - `groups`
   - `group_members`
   - `documents`
   - `messages`
3. Check that RLS is enabled (shield icon) on all tables

### Step 4: Create Storage Buckets (Manual)
1. Go to **Storage** in the sidebar
2. Create two buckets:
   - Name: `media` (for photos/videos)
   - Name: `documents` (for text files)
3. Set both buckets to **Private**

### Step 5: Handle Existing Users
If you have existing test users:
1. Run this SQL to create profile entries for them:
```sql
INSERT INTO profiles (id, display_name)
SELECT id, COALESCE(raw_user_meta_data->>'display_name', split_part(email, '@', 1))
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles);
```

## Important Notes
- The migrations use `IF NOT EXISTS` clauses, so they're safe to run multiple times
- Foreign key constraints ensure data integrity
- RLS policies are configured for group-scoped access
- Helper functions are included for common operations

## Next Steps
After running all migrations:
1. Test creating a group
2. Test joining a group
3. Test sending messages
4. Update TypeScript types using: `npx supabase gen types typescript` 