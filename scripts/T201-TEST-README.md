# T201 Group Management Backend - Automated Testing

## Overview
This automated test suite comprehensively tests all T201 group management functionality including:
- User creation and profiles
- Group CRUD operations
- Group membership (join/leave)
- Real-time update preparation
- Unread message indicators

## Test Coverage

### 1. User Management (T201.1)
- Creates 5 test users with unique emails
- Sets display names via profile sync
- Handles existing users gracefully

### 2. Group Creation (T201.2)
- Creates 4 multi-person groups with varying member counts
- Creates 1 direct message (2-person) group
- Tests is_direct_message flag functionality

### 3. Group Membership (T201.3, T201.4)
- Tests joining groups via API
- Tests leaving groups
- Verifies membership changes

### 4. Unread Indicators (T201.6)
- Creates test messages
- Verifies last_read timestamps
- Tests marking groups as read
- Validates unread logic

### 5. Real-time Preparation (T201.5)
- Sends multiple messages rapidly
- Verifies data structure supports real-time
- Tests message ordering

## Running the Tests

### Method 1: Shell Script (Recommended)
```bash
cd /path/to/project
chmod +x scripts/run-t201-tests.sh
./scripts/run-t201-tests.sh
```

### Method 2: Python Direct
```bash
cd /path/to/project
pip3 install requests
python3 scripts/test-group-management.py
```

### Method 3: Manual MCP Verification
After running tests, use MCP tools to verify:

```sql
-- Check groups
mcp_supabase_execute_sql "SELECT * FROM groups ORDER BY created_at DESC LIMIT 10"

-- Check memberships
mcp_supabase_execute_sql "SELECT gm.*, g.name FROM group_members gm JOIN groups g ON gm.group_id = g.id"

-- Check messages
mcp_supabase_execute_sql "SELECT * FROM messages ORDER BY created_at DESC LIMIT 20"

-- Check unread status
mcp_supabase_execute_sql "
  SELECT g.name, gm.last_read, 
    (SELECT MAX(created_at) FROM messages m WHERE m.group_id = g.id) as latest_message
  FROM groups g 
  JOIN group_members gm ON g.id = gm.group_id
"
```

## Test Data

### Test Users
- test_alice@studybara.com (Alice Test)
- test_bob@studybara.com (Bob Test)
- test_charlie@studybara.com (Charlie Test)
- test_diana@studybara.com (Diana Test)
- test_eve@studybara.com (Eve Test)

All test users use password: `TestPassword123!`

### Test Groups
1. CS101 Study Group (2 members)
2. Math 201 Advanced (3 members)
3. Physics Lab Partners (4 members)
4. Chemistry Study Session (4 members)
5. Direct Message Group (2 members)

## Expected Results

### Success Criteria
- ✅ All 5 test users created/logged in
- ✅ 5 groups created with correct member counts
- ✅ Join/leave operations work correctly
- ✅ Messages create unread status
- ✅ Last_read updates clear unread status
- ✅ Real-time data structure verified

### Console Output
```
[HH:MM:SS] Starting Studybara Group Management Test Suite
[HH:MM:SS] Target: https://hordiavathuwzaggjuwy.supabase.co

✅ PASS - Create Test Users (X.XXs)
    - Created user: test_alice@studybara.com
    - Created user: test_bob@studybara.com
    ...

✅ PASS - Create Groups of Various Sizes (X.XXs)
    - Created group 'CS101 Study Group' with 2 members
    ...

✅ PASS - Test Join/Leave Groups (X.XXs)
    - User test_eve@studybara.com joined group
    - User test_charlie@studybara.com left group

✅ PASS - Test Unread Indicators (X.XXs)
    - Initial last_read: 2024-01-XX...
    - Sent message: Hey everyone, ready for the exam?
    - Unread indicator should be active
    - Updated last_read: 2024-01-XX...
    - Unread indicator should be cleared

✅ PASS - Test Real-time Updates Preparation (X.XXs)
    - Sent 3 messages for real-time testing
    - All messages stored correctly

==============================================================
Total Tests: 5
✅ Passed: 5
❌ Failed: 0
Success Rate: 100.0%
==============================================================

🎉 ALL TESTS PASSED! Group management backend is working correctly.
```

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Ensure Supabase project is active
   - Check API keys are correct
   - Verify email confirmations are disabled for testing

2. **RLS Policy Errors**
   - Ensure all migrations have been run
   - Check RLS policies allow test operations
   - Verify user tokens are being passed correctly

3. **Network Errors**
   - Check internet connection
   - Verify Supabase URL is accessible
   - Check for firewall restrictions

### Cleanup

Test users remain in the database after testing. To clean up:

```sql
-- Find test users
mcp_supabase_execute_sql "SELECT * FROM auth.users WHERE email LIKE 'test_%@studybara.com'"

-- Clean up test data (be careful!)
mcp_supabase_execute_sql "DELETE FROM messages WHERE sender_id IN (SELECT id FROM auth.users WHERE email LIKE 'test_%@studybara.com')"
mcp_supabase_execute_sql "DELETE FROM group_members WHERE user_id IN (SELECT id FROM auth.users WHERE email LIKE 'test_%@studybara.com')"
mcp_supabase_execute_sql "DELETE FROM groups WHERE created_by IN (SELECT id FROM auth.users WHERE email LIKE 'test_%@studybara.com')"
```

## Next Steps

After T201 testing passes:
1. Proceed to T202 (Wire Up Messaging System)
2. Test with iOS Simulator running the app
3. Verify real-time updates with multiple clients
4. Test camera integration (T301)

## Notes

- Tests use REST API, not WebSocket connections
- Real-time functionality verified by data structure only
- Full end-to-end testing requires running app
- Test data persists for manual verification 