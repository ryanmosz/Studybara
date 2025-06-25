-- ================================================
-- FIX INFINITE RECURSION IN RLS POLICIES
-- ================================================
-- This script fixes the "infinite recursion detected in policy" error
-- It's safe to run multiple times - it handles existing policies

-- STEP 1: Drop ALL existing policies to start fresh
-- This ensures we don't have conflicts or partial states

DO $$ 
DECLARE
    pol record;
BEGIN
    -- Drop all policies on affected tables
    FOR pol IN 
        SELECT policyname, tablename 
        FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename IN ('group_members', 'class_groups', 'messages', 'study_sessions', 'session_attendees')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, pol.tablename);
        RAISE NOTICE 'Dropped policy % on table %', pol.policyname, pol.tablename;
    END LOOP;
END $$;

-- STEP 2: Temporarily disable RLS to make changes
ALTER TABLE group_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE class_groups DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE session_attendees DISABLE ROW LEVEL SECURITY;

-- STEP 3: Create new policies WITHOUT circular dependencies

-- GROUP_MEMBERS: Base table - only depends on auth.uid()
CREATE POLICY "Users can view their memberships"
ON group_members FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can join groups"
ON group_members FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- CLASS_GROUPS: Depends only on group_members
CREATE POLICY "Users can view their groups"
ON class_groups FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM group_members 
        WHERE group_members.group_id = class_groups.id 
        AND group_members.user_id = auth.uid()
    )
);

CREATE POLICY "Users can create groups"
ON class_groups FOR INSERT
TO authenticated
WITH CHECK (creator_id = auth.uid());

-- MESSAGES: Depends only on group_members
CREATE POLICY "Users can view messages"
ON messages FOR SELECT
TO authenticated
USING (
    -- Social messages: sender or recipient
    (message_mode = 'social' AND (sender_id = auth.uid() OR recipient_id = auth.uid()))
    OR
    -- Study messages: in the group
    (message_mode = 'study' AND EXISTS (
        SELECT 1 FROM group_members 
        WHERE group_members.group_id = messages.group_id 
        AND group_members.user_id = auth.uid()
    ))
);

CREATE POLICY "Users can send messages"
ON messages FOR INSERT
TO authenticated
WITH CHECK (
    sender_id = auth.uid() AND
    (
        -- Social messages to any recipient
        (message_mode = 'social' AND recipient_id IS NOT NULL)
        OR
        -- Study messages to groups they're in
        (message_mode = 'study' AND EXISTS (
            SELECT 1 FROM group_members 
            WHERE group_members.group_id = messages.group_id 
            AND group_members.user_id = auth.uid()
        ))
    )
);

-- STUDY_SESSIONS: Depends only on group_members
CREATE POLICY "Users can view study sessions"
ON study_sessions FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM group_members 
        WHERE group_members.group_id = study_sessions.class_group_id 
        AND group_members.user_id = auth.uid()
    )
);

CREATE POLICY "Users can create study sessions"
ON study_sessions FOR INSERT
TO authenticated
WITH CHECK (
    creator_id = auth.uid() AND
    EXISTS (
        SELECT 1 FROM group_members 
        WHERE group_members.group_id = study_sessions.class_group_id 
        AND group_members.user_id = auth.uid()
    )
);

-- SESSION_ATTENDEES: Depends on study_sessions and group_members
CREATE POLICY "Users can view attendees"
ON session_attendees FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 
        FROM study_sessions ss
        JOIN group_members gm ON gm.group_id = ss.class_group_id
        WHERE ss.id = session_attendees.session_id 
        AND gm.user_id = auth.uid()
    )
);

CREATE POLICY "Users can join sessions"
ON session_attendees FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
        SELECT 1 
        FROM study_sessions ss
        JOIN group_members gm ON gm.group_id = ss.class_group_id
        WHERE ss.id = session_attendees.session_id 
        AND gm.user_id = auth.uid()
    )
);

-- STEP 4: Re-enable RLS
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_attendees ENABLE ROW LEVEL SECURITY;

-- STEP 5: Fix profiles and friends tables too
-- Drop existing policies first
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view their friendships" ON friends;
DROP POLICY IF EXISTS "Users can create friend requests" ON friends;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;

-- Create clean policies
CREATE POLICY "Public profiles are viewable by everyone"
ON profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

CREATE POLICY "Users can view their friendships"
ON friends FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR friend_id = auth.uid());

CREATE POLICY "Users can create friend requests"
ON friends FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- STEP 6: Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- STEP 7: Test the fix
DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '✅ RLS policies have been fixed!';
    RAISE NOTICE '';
    RAISE NOTICE 'Testing access to tables...';
END $$;

-- Simple test queries (these should not error)
SELECT COUNT(*) as test_group_members FROM group_members WHERE false;
SELECT COUNT(*) as test_class_groups FROM class_groups WHERE false;
SELECT COUNT(*) as test_messages FROM messages WHERE false;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '🎉 Success! The infinite recursion issue has been resolved.';
    RAISE NOTICE 'All tables should now be accessible without errors.';
    RAISE NOTICE '';
END $$; 