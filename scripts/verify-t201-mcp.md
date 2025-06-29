# MCP Commands to Verify T201 Test Results

Copy and run these commands in your MCP-enabled environment to verify the test results:

## 1. Check Test Users
```sql
mcp_supabase_execute_sql "SELECT id, email, display_name, created_at FROM profiles WHERE email LIKE 'test_%@studybara.com' ORDER BY created_at DESC"
```

## 2. Check Created Groups
```sql
mcp_supabase_execute_sql "SELECT g.id, g.name, g.is_direct_message, g.created_by, p.display_name as creator_name, g.created_at FROM groups g LEFT JOIN profiles p ON g.created_by = p.id WHERE g.created_by IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com') ORDER BY g.created_at DESC"
```

## 3. Check Group Memberships
```sql
mcp_supabase_execute_sql "SELECT g.name as group_name, p.display_name as member_name, gm.is_admin, gm.joined_at, gm.last_read FROM group_members gm JOIN groups g ON gm.group_id = g.id JOIN profiles p ON gm.user_id = p.id WHERE g.created_by IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com') ORDER BY g.name, gm.joined_at"
```

## 4. Check Messages Sent
```sql
mcp_supabase_execute_sql "SELECT m.id, g.name as group_name, p.display_name as sender, m.content_type, m.text_content, m.created_at FROM messages m JOIN groups g ON m.group_id = g.id JOIN profiles p ON m.sender_id = p.id WHERE m.sender_id IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com') ORDER BY m.created_at DESC LIMIT 20"
```

## 5. Check Unread Status (Compare last_read vs latest message)
```sql
mcp_supabase_execute_sql "SELECT g.name as group_name, p.display_name as member_name, gm.last_read, (SELECT MAX(created_at) FROM messages WHERE group_id = g.id) as latest_message_time, CASE WHEN (SELECT MAX(created_at) FROM messages WHERE group_id = g.id) > gm.last_read THEN 'UNREAD' ELSE 'READ' END as status FROM group_members gm JOIN groups g ON gm.group_id = g.id JOIN profiles p ON gm.user_id = p.id WHERE g.created_by IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com') ORDER BY g.name, p.display_name"
```

## 6. Summary Statistics
```sql
mcp_supabase_execute_sql "SELECT 'Test Users' as metric, COUNT(*) as count FROM profiles WHERE email LIKE 'test_%@studybara.com' UNION ALL SELECT 'Test Groups' as metric, COUNT(*) as count FROM groups WHERE created_by IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com') UNION ALL SELECT 'Test Messages' as metric, COUNT(*) as count FROM messages WHERE sender_id IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com') UNION ALL SELECT 'Group Memberships' as metric, COUNT(*) as count FROM group_members WHERE group_id IN (SELECT id FROM groups WHERE created_by IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com'))"
```

## Cleanup Commands (Use Carefully!)

### Remove Test Messages
```sql
mcp_supabase_execute_sql "DELETE FROM messages WHERE sender_id IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com')"
```

### Remove Test Group Memberships
```sql
mcp_supabase_execute_sql "DELETE FROM group_members WHERE group_id IN (SELECT id FROM groups WHERE created_by IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com'))"
```

### Remove Test Groups
```sql
mcp_supabase_execute_sql "DELETE FROM groups WHERE created_by IN (SELECT id FROM profiles WHERE email LIKE 'test_%@studybara.com')"
```

### Note: Cannot delete test users via API
Test users remain in auth.users table. Mark them as test accounts or use a separate test database for production. 