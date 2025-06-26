# Manual Authentication Test Checklist

## Prerequisites
- [ ] Metro bundler running (`npm start`)
- [ ] iOS Simulator open with Expo Go
- [ ] Clear app data if needed (delete and reinstall)

## Test Scenarios

### 1. Initial App Launch (No Session)
- [ ] Launch the app fresh
- [ ] Verify simple loading spinner appears
- [ ] Verify app navigates to Login screen
- [ ] Confirm no console errors

### 2. Demo Login Test
- [ ] Click "Login as Demo Student" button
- [ ] Verify button shows spinner while loading
- [ ] Verify successful navigation to MainTabs
- [ ] Verify user email shown: "demo@studysnap.app"
- [ ] Verify mode toggle works (Study/Social)

### 3. Signup Flow Test
- [ ] Navigate to signup screen via "Sign up here"
- [ ] Enter test data:
  - Email: test_[timestamp]@test.com
  - Username: testuser_[timestamp]
  - Password: TestPass123!
- [ ] Click signup button
- [ ] Verify button shows spinner during signup
- [ ] Verify automatic login after signup
- [ ] Verify navigation to MainTabs

### 4. Logout Test
- [ ] From MainTabs, click Logout button
- [ ] Verify navigation back to Login screen
- [ ] Verify session is cleared

### 5. Login with Created Account
- [ ] Enter credentials from signup test
- [ ] Toggle password visibility with eye icon
- [ ] Click login button
- [ ] Verify button shows spinner
- [ ] Verify successful login to MainTabs

### 6. Session Persistence Test
- [ ] While logged in, force quit the app (swipe up)
- [ ] Reopen the app
- [ ] Verify brief loading spinner
- [ ] Verify automatic navigation to MainTabs
- [ ] Verify user remains logged in

### 7. Password Toggle Test
- [ ] On login screen, enter password
- [ ] Click eye icon to show password
- [ ] Verify password becomes visible
- [ ] Click eye icon again to hide
- [ ] Verify password is hidden

### 8. Error Handling Tests
- [ ] Try login with wrong password
  - Verify error toast appears with "Invalid login credentials"
  - Verify button returns to normal state
- [ ] Try login with short password (<6 chars)
  - Should NOT show "must be 6 characters" error
  - Should show "Invalid login credentials" from server
- [ ] Try login with non-existent email
  - Verify error message
- [ ] Try signup with weak password (e.g., "123")
  - Verify shows "Password must be at least 6 characters" error

### 9. Theme Persistence Test
- [ ] While logged in, switch to Social mode
- [ ] Note the pink/dark theme
- [ ] Force quit and reopen
- [ ] Verify theme persists after restart

### 10. Network Error Test (Optional)
- [ ] Turn on Airplane Mode
- [ ] Try regular login
  - Verify shows "Network request failed. Please check your internet connection."
  - NOT "Invalid login credentials"
- [ ] Try demo login
  - Verify shows "Network request failed. Please check your internet connection."
  - NOT "Demo user not set up"
- [ ] Turn off Airplane Mode
- [ ] Retry login - should work normally

## Results Summary

| Test | Pass/Fail | Notes |
|------|-----------|-------|
| Initial Launch | | |
| Demo Login | | |
| Signup Flow | | |
| Logout | | |
| Login | | |
| Session Persistence | | |
| Password Toggle | | |
| Error Handling | | |
| Theme Persistence | | |
| Network Errors | | |

## Issues Found
- [ ] Document any bugs or unexpected behavior

## Overall Assessment
- [ ] Authentication system working as expected
- [ ] All critical flows functional
- [ ] Ready for next phase of development 