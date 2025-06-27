#!/usr/bin/env node

/**
 * @file test-console-logs.js
 * @description Debug script to verify console logs are visible in Expo
 * @module scripts
 */

console.log('🔍 Console Log Visibility Test');
console.log('=============================\n');

console.log('If you can see these logs in your Expo terminal, console logging is working!\n');

console.log('📋 Expected Mode Toggle Logs:');
console.log('');
console.log('When toggling modes, you should see:');
console.log('1. [ModeToggle] Switching mode from study to social');
console.log('2. [ThemeContext] Setting mode to: social');
console.log('3. [ThemeContext] Mode saved to storage: social');
console.log('');

console.log('🛠️ Troubleshooting Tips:');
console.log('');
console.log('If logs are not showing:');
console.log('1. Try running: npx expo start --clear');
console.log('2. Shake device and select "Reload" from dev menu');
console.log('3. Check the terminal where you ran "npx expo start"');
console.log('4. In Expo Go, shake device and check "Show Dev Menu" → "Debug Remote JS"');
console.log('5. Try console.warn() or console.error() instead - they may be more visible');
console.log('');

console.log('📱 Alternative Ways to See Logs:');
console.log('');
console.log('1. Chrome DevTools:');
console.log('   - Shake device → "Debug Remote JS"');
console.log('   - Opens Chrome with console');
console.log('');
console.log('2. React Native Debugger:');
console.log('   - Download from: https://github.com/jhen0409/react-native-debugger');
console.log('   - Better debugging experience');
console.log('');
console.log('3. Flipper:');
console.log('   - Facebook\'s debugging platform');
console.log('   - Shows all logs and network requests');
console.log('');

console.log('💡 Quick Test:');
console.log('Add this to App.tsx temporarily:');
console.log('');
console.log('useEffect(() => {');
console.log('  console.log("App mounted!");');
console.log('  console.warn("This is a warning!");');
console.log('  console.error("This is an error!");');
console.log('}, []);');
console.log('');
console.log('Then reload the app to see which log levels appear.'); 