# T302.6 - Document Management Flow Test Checklist

## Test Environment
- [ ] Expo server running with latest changes
- [ ] Logged in as test user (e.g., b@test.com)
- [ ] Member of at least one group (e.g., CS101 Study Group)

## 1. Document Upload Tests
- [ ] Navigate to Documents tab in a group
- [ ] Tap the upload button (+)
- [ ] Select a .txt file (e.g., abraham_lincoln.txt)
- [ ] Verify upload progress indicator shows
- [ ] Verify success toast message appears
- [ ] Verify document appears in the Documents list immediately
- [ ] Verify file size is displayed correctly
- [ ] Verify uploader name is shown

## 2. Message Auto-Generation Tests
- [ ] After uploading, switch to Messages tab
- [ ] Verify a document message was automatically created
- [ ] Verify message shows correct filename (without emoji)
- [ ] Verify message shows "Tap to view" hint
- [ ] Verify message timestamp is correct
- [ ] Verify message sender is correct

## 3. Document Viewing Tests

### From Documents Tab:
- [ ] Tap "View text" on a document
- [ ] Verify document viewer opens
- [ ] Verify document content displays correctly
- [ ] Verify file size and date shown in footer
- [ ] Verify close button works

### From Messages Tab:
- [ ] Tap on a document message
- [ ] Verify document viewer opens
- [ ] Verify same content as from Documents tab
- [ ] Verify loading state if content takes time
- [ ] Verify error handling if document not found

## 4. Document Deletion Tests
- [ ] In Documents tab, tap delete icon on your own document
- [ ] Verify confirmation alert appears
- [ ] Confirm deletion
- [ ] Verify document removed from list
- [ ] Switch to Messages tab
- [ ] Verify message now shows "[Deleted] filename"
- [ ] Verify deleted message is grayed out
- [ ] Verify tapping deleted message does nothing

## 5. Real-time Updates Tests

### Test with Two Devices/Users:
- [ ] User A uploads a document
- [ ] User B sees document appear in Documents tab without refresh
- [ ] User B sees message appear in Messages tab instantly
- [ ] User A deletes document
- [ ] User B sees document removed and message updated to [Deleted]

## 6. Edge Cases & Error Handling
- [ ] Try uploading non-.txt file (should show error)
- [ ] Try uploading very large file
- [ ] Try uploading file with special characters in name
- [ ] Test viewing document while offline
- [ ] Test uploading while offline

## 7. UI/UX Polish
- [ ] Verify all loading states have spinners
- [ ] Verify all errors show user-friendly messages
- [ ] Verify empty states show helpful text
- [ ] Verify theme colors work in both day/night mode
- [ ] Verify touch feedback on all interactive elements

## 8. Cross-Group Testing
- [ ] Upload document in Group A
- [ ] Switch to Group B
- [ ] Verify Group A's documents don't appear in Group B
- [ ] Upload document in Group B
- [ ] Verify each group maintains separate documents

## Known Issues Fixed
- [x] Duplicate messages when uploading - FIXED
- [x] Empty file uploads - FIXED (using base64-arraybuffer)
- [x] Document viewer shows empty - FIXED
- [x] Blue-on-blue visibility - FIXED
- [x] Real-time deletion not updating messages - FIXED (added UPDATE event subscription)
- [x] Blue dot not updating in real-time - FIXED (force update trigger + await fetchUserGroups)
- [x] Real-time subscription mismatch error - FIXED (simplified approach)
- [x] Duplicate key warning in DocumentsList - FIXED (deduplication + removed immediate state update)
- [x] Loading indicator flashing on real-time updates - FIXED (added silent refresh option)

## Current Status
- Real-time message insertion works ✅
- Blue dot updates immediately when new messages arrive ✅
- Document upload and viewing working correctly ✅
- Real-time deletion updates working ✅

## Performance Checks
- [ ] Documents list loads quickly
- [ ] Document viewer opens without lag
- [ ] Large documents (>1MB) display smoothly
- [ ] Scrolling through many documents is smooth

## Test Status: 
Date: _____________
Tester: ___________
Result: [ ] PASS  [ ] FAIL

## Notes:
_________________________________
_________________________________
_________________________________ 