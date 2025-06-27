# Manual Camera Test Checklist - T301.5

## Test Environment
- [ ] iOS Simulator or Physical Device via Expo Go
- [ ] Metro running on port 8081
- [ ] Branch: `feature/T301-camera-module`

## Permission Flow Tests
- [ ] Launch app and login
- [ ] Navigate to Test Mode → Camera Test
- [ ] Camera permission request appears
- [ ] Grant permission - camera preview shows
- [ ] (iOS) Test deny permission - settings button available
- [ ] Settings navigation works on iOS

## Photo Capture Tests
- [ ] Camera preview displays correctly
- [ ] Capture button visible (blue for Study, pink for Social)
- [ ] Tap capture - loading spinner appears
- [ ] Photo captures successfully
- [ ] Photo URI logged to console
- [ ] Preview screen shows captured photo

## Camera Controls Tests
- [ ] Controls toggle button (bottom left) visible
- [ ] Tap to expand controls menu
- [ ] Flash mode cycles: off → on → auto → off
- [ ] Zoom slider works smoothly (0-100%)
- [ ] Camera flip (front/back) works
- [ ] Controls disable during capture
- [ ] Tap to collapse menu

## Photo Preview Tests
- [ ] Captured photo displays correctly
- [ ] Retake button returns to camera
- [ ] Confirm button shows success alert
- [ ] (Study mode) Caption input appears and works
- [ ] Navigation after confirm works properly

## Theme Integration Tests
- [ ] Toggle between Study/Social modes in main screen
- [ ] Return to camera test
- [ ] Capture button color matches mode (blue/pink)
- [ ] All UI elements use correct theme colors
- [ ] Mode persists across screens

## Performance Metrics
- [ ] Camera initialization: < 1 second
- [ ] Photo capture: < 3 seconds
- [ ] Mode switching: < 100ms
- [ ] Controls toggle: instant

## Edge Cases
- [ ] Rapid photo captures work
- [ ] App backgrounding/foregrounding maintains state
- [ ] Memory usage remains stable
- [ ] No console errors during testing

## Physical Device Testing (via Expo Go)
- [ ] Flash modes actually toggle flash
- [ ] Zoom actually zooms camera
- [ ] Performance acceptable on real device
- [ ] All features work as on simulator

---

## Test Summary
- Total Tests: 36
- Passed: ___
- Failed: ___
- Status: ☐ PASS / ☐ FAIL

## Notes
- iOS Simulator: Flash and zoom controls appear but won't function (expected)
- Physical device required for full flash/zoom verification
- Console logs help verify functionality

## Sign-off
- Tester: ________________
- Date: ________________
- Task T301.5 Complete: ☐ 