# Easy Test Users for Studybara

## Quick Login Reference

Perfect for mobile testing - super short credentials!

| User | Email | Password |
|------|-------|----------|
| Alice | a@test.com | 123456 |
| Bob | b@test.com | 123456 |
| Charlie | c@test.com | 123456 |
| Diana | d@test.com | 123456 |
| Eve | e@test.com | 123456 |

## Usage

1. Open the Studybara app
2. Tap "Login"
3. Enter any of the above credentials
4. Test group features!

## Pre-configured Test Data

### Users in Groups
- **Alice (a@test.com)**, **Bob (b@test.com)**, **Charlie (c@test.com)**:
  - Already in "Test Group" and "CS101 Study Group"
  - These groups have existing messages
  - Will see blue dots for unread messages!

### Fresh Users  
- **Diana (d@test.com)**, **Eve (e@test.com)**:
  - No groups yet - perfect for testing join flow
  - Can join "Math 201 Advanced" or other groups

## Features to Test

- Create new groups
- Join existing groups (try "Math 201 Advanced")
- Send messages
- See unread indicators (blue dots on a,b,c accounts)
- Leave groups

## Re-create Users

If needed, run:
```bash
python3 scripts/create-easy-test-users.py
```

Enjoy easy mobile testing! 📱 