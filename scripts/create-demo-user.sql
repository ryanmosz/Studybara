-- Create Demo User for Studybara
-- Run this in Supabase SQL Editor

-- First, create the auth user
-- Note: You'll need to create the auth user through Supabase Dashboard > Authentication > Users
-- Email: demo@studybara.app
-- Password: DemoUser123!

-- After creating the auth user, get their ID and update it here:
-- Replace 'YOUR_DEMO_USER_ID' with the actual UUID from the auth.users table

-- Create the demo user profile
INSERT INTO public.profiles (id, username, display_name, avatar_url)
VALUES (
  'YOUR_DEMO_USER_ID', -- Replace with actual auth user ID
  'demo_student',
  'Demo Student',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=DemoStudent'
)
ON CONFLICT (id) DO UPDATE SET
  username = EXCLUDED.username,
  display_name = EXCLUDED.display_name,
  avatar_url = EXCLUDED.avatar_url;

-- Create a sample class group for the demo user
INSERT INTO public.class_groups (id, name, course_code, university, semester, invite_code, creator_id)
VALUES (
  gen_random_uuid(),
  'Calculus II Demo',
  'MATH 220',
  'Demo University',
  'Spring 2025',
  'DEMO2025',
  'YOUR_DEMO_USER_ID' -- Replace with actual auth user ID
)
ON CONFLICT (invite_code) DO NOTHING;

-- Add demo user to their own group
INSERT INTO public.group_members (group_id, user_id, role)
SELECT id, 'YOUR_DEMO_USER_ID', 'admin'
FROM public.class_groups
WHERE invite_code = 'DEMO2025'
ON CONFLICT (group_id, user_id) DO NOTHING;

-- Instructions:
-- 1. Go to Supabase Dashboard > Authentication > Users
-- 2. Click "Add user" > "Create new user"
-- 3. Enter:
--    Email: demo@studybara.app
--    Password: DemoUser123!
-- 4. Copy the created user's ID
-- 5. Replace 'YOUR_DEMO_USER_ID' in this script with the actual ID
-- 6. Run this script in SQL Editor 