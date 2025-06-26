# Manual Theme System Test Checklist

**Task**: T202.4 - Test theme system  
**Date**: _______________  
**Tester**: _______________

## Prerequisites
- [ ] App running in iOS Simulator
- [ ] Logged in (use demo login if needed)
- [ ] Metro bundler running without errors

## Test Scenarios

### 1. Initial Theme Display
**Steps:**
1. Launch app and log in
2. Observe initial theme colors

**Expected:**
- Background is white (#FFFFFF)
- Primary text is dark blue (#003459)
- Mode shows "Study"
- All color swatches display correctly

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

### 2. Mode Toggle - Study to Social
**Steps:**
1. Click "Switch to Social Mode" button
2. Observe all color changes

**Expected:**
- Background changes to dark (#0C0F0A)
- Primary color changes to pink (#FF206E)
- Text color changes to white (#FFFFFF)
- All color swatches update immediately
- Mode shows "Social"
- Console logs show mode change

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

### 3. Mode Toggle - Social to Study
**Steps:**
1. Click "Switch to Study Mode" button
2. Observe all color changes

**Expected:**
- Background changes back to white
- Primary color changes back to blue
- Text color changes back to dark
- All color swatches update immediately
- Mode shows "Study"

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

### 4. UI Component Theming
**Steps:**
1. In both modes, observe:
   - Capture button example
   - Mode toggle example
   - Example card component
   - Example input field

**Expected:**
- Capture button uses mode-specific colors
- Mode toggle highlights active mode
- Card respects theme background/borders
- Input field uses theme colors

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

### 5. Theme Persistence - Set Social
**Steps:**
1. Switch to Social mode
2. Force quit app (Cmd+Q in simulator)
3. Relaunch app
4. Log in again

**Expected:**
- App reopens in Social mode
- Dark theme is active immediately
- No flash of Study theme

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

### 6. Theme Persistence - Set Study
**Steps:**
1. Switch to Study mode
2. Force quit app (Cmd+Q)
3. Relaunch app
4. Log in again

**Expected:**
- App reopens in Study mode
- Light theme is active
- Colors are correct

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

### 7. Rapid Mode Switching
**Steps:**
1. Toggle mode rapidly 5-10 times
2. Observe performance and transitions

**Expected:**
- No lag or stuttering
- Colors update instantly
- No console errors
- App remains responsive

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

### 8. Color Accuracy Check
**Steps:**
1. In Study mode, verify key colors:
   - Primary: #003459 (dark blue)
   - Secondary: #007EA7 (medium blue)
   - Accent: #00A8E8 (light blue)
2. In Social mode, verify:
   - Primary: #FF206E (pink)
   - Secondary: #41EAD4 (cyan)
   - Accent: #FBFF12 (yellow)

**Expected:**
- All colors match specifications
- Colors are clearly distinguishable

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

### 9. Text Readability
**Steps:**
1. In both modes, check text contrast
2. Verify all text is readable

**Expected:**
- Study mode: Dark text on light background
- Social mode: Light text on dark background
- All text has sufficient contrast

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

### 10. Console Logging
**Steps:**
1. Open Metro console
2. Toggle modes
3. Check console output

**Expected:**
- "Theme Test - Current mode:" logs show correct mode
- "Theme Test - Primary color:" shows correct hex value
- No error messages

**Result:** [ ] Pass [ ] Fail  
**Notes:** _________________________________

## Summary

**Total Tests Passed:** _____ / 10

**Overall Result:** [ ] All tests passed [ ] Some tests failed

## Issues Found

| Issue | Severity | Description |
|-------|----------|-------------|
| | | |
| | | |
| | | |

## Additional Notes

_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

## Sign-off

**Testing completed by:** _____________________  
**Date/Time:** _____________________ 