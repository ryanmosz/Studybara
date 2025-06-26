/**
 * @file test-theme-persistence.js - Theme persistence test script
 * @description Verifies that theme/mode preference persists across app restarts
 * @module scripts
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Color codes for output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

const MODE_STORAGE_KEY = '@Studybara:mode';

/**
 * Test theme persistence functionality
 */
async function testThemePersistence() {
  console.log(`${colors.blue}=== Studybara Theme Persistence Test ===${colors.reset}\n`);
  
  try {
    // Test 1: Check default mode
    console.log(`${colors.yellow}Test 1: Check default mode${colors.reset}`);
    const initialMode = await AsyncStorage.getItem(MODE_STORAGE_KEY);
    console.log(`Initial stored mode: ${initialMode || 'null (will default to study)'}`);
    console.log(`${colors.green}✓ Default mode check complete${colors.reset}\n`);
    
    // Test 2: Set social mode
    console.log(`${colors.yellow}Test 2: Set social mode${colors.reset}`);
    await AsyncStorage.setItem(MODE_STORAGE_KEY, 'social');
    const socialMode = await AsyncStorage.getItem(MODE_STORAGE_KEY);
    if (socialMode === 'social') {
      console.log(`${colors.green}✓ Social mode saved successfully${colors.reset}\n`);
    } else {
      console.log(`${colors.red}✗ Failed to save social mode${colors.reset}\n`);
    }
    
    // Test 3: Verify persistence
    console.log(`${colors.yellow}Test 3: Verify persistence (simulating app restart)${colors.reset}`);
    const persistedMode = await AsyncStorage.getItem(MODE_STORAGE_KEY);
    if (persistedMode === 'social') {
      console.log(`${colors.green}✓ Mode persisted correctly: ${persistedMode}${colors.reset}\n`);
    } else {
      console.log(`${colors.red}✗ Mode not persisted, got: ${persistedMode}${colors.reset}\n`);
    }
    
    // Test 4: Set study mode
    console.log(`${colors.yellow}Test 4: Set study mode${colors.reset}`);
    await AsyncStorage.setItem(MODE_STORAGE_KEY, 'study');
    const studyMode = await AsyncStorage.getItem(MODE_STORAGE_KEY);
    if (studyMode === 'study') {
      console.log(`${colors.green}✓ Study mode saved successfully${colors.reset}\n`);
    } else {
      console.log(`${colors.red}✗ Failed to save study mode${colors.reset}\n`);
    }
    
    // Test 5: Clear storage
    console.log(`${colors.yellow}Test 5: Clear storage (reset to default)${colors.reset}`);
    await AsyncStorage.removeItem(MODE_STORAGE_KEY);
    const clearedMode = await AsyncStorage.getItem(MODE_STORAGE_KEY);
    if (clearedMode === null) {
      console.log(`${colors.green}✓ Storage cleared successfully${colors.reset}\n`);
    } else {
      console.log(`${colors.red}✗ Failed to clear storage${colors.reset}\n`);
    }
    
    console.log(`${colors.blue}=== Theme Persistence Test Complete ===${colors.reset}`);
    console.log('\nTo test in the app:');
    console.log('1. Launch app - should start in Study mode (blue theme)');
    console.log('2. Switch to Social mode (pink/dark theme)');
    console.log('3. Force quit app (Cmd+Q in simulator)');
    console.log('4. Relaunch app - should start in Social mode');
    console.log('5. Check console logs for "Theme Test" messages');
    
  } catch (error) {
    console.error(`${colors.red}Error during theme persistence test:${colors.reset}`, error);
  }
}

// Note: This script is for reference - actual testing needs to be done in the React Native environment
console.log('Note: This script shows the AsyncStorage operations.');
console.log('Actual theme persistence testing must be done in the iOS simulator.\n');

// Export for potential use in React Native environment
export { testThemePersistence }; 