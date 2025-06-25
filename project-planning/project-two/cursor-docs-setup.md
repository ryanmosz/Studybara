# Critical: Cursor Documentation Setup

## Why This Matters
Recent API changes (especially video recording since Expo 49) mean AI assistants often generate outdated code. Adding versioned docs to Cursor prevents hours of debugging.

## How to Add Docs to Cursor

### Step 1: Open Cursor Settings
- Press `Cmd + ,` (Mac) or `Ctrl + ,` (Windows)
- Navigate to "Features" → "Docs"

### Step 2: Add These Documentation Sources

1. **Expo SDK 53 (or your version)**
   - Click "Add new doc"
   - URL: `https://docs.expo.dev/versions/v53.0.0/`
   - Name: "Expo SDK 53"
   - ✅ Enable for your project

2. **React Native 0.79.4 (or your version)**
   - Click "Add new doc"
   - URL: `https://reactnative.dev/docs/0.79/getting-started`
   - Name: "React Native 0.79.4"
   - ✅ Enable for your project

3. **Supabase JS v2**
   - Click "Add new doc"
   - URL: `https://supabase.com/docs/reference/javascript/introduction`
   - Name: "Supabase JS v2"
   - ✅ Enable for your project

4. **Expo Camera (Critical for Video)**
   - URL: `https://docs.expo.dev/versions/v53.0.0/sdk/camera/`
   - Name: "Expo Camera SDK 53"

### Step 3: Add to .cursorrules
Create `.cursorrules` in your project root:

```
When using React Native or Expo APIs, ALWAYS reference the documentation for:
- Expo SDK 53
- React Native 0.79.4
- Supabase JS v2

For camera/video functionality, use the Expo Camera SDK 53 documentation.
Do not use deprecated APIs or syntax from older versions.
```

## Specific Version Checks

### Check Your Versions
```bash
# Check Expo SDK version
expo --version

# Check React Native version (in package.json)
cat package.json | grep "react-native"

# Check Supabase version
cat package.json | grep "@supabase/supabase-js"
```

### Video Recording Gotcha
For video recording in Expo SDK 53+:
```typescript
// OLD (pre-49) - This won't work!
camera.recordAsync()

// NEW (50+) - Use this pattern
import { Camera } from 'expo-camera';
// Check current docs for exact API
```

## Red Flags in Generated Code
Watch for these outdated patterns:
- `Camera.Constants` (deprecated)
- `recordAsync()` without proper setup
- Old permission request patterns
- Deprecated navigation syntax

## Quick Test
After adding docs, test by asking Cursor:
"Show me the current Expo Camera video recording API for SDK 53"

If it shows old syntax, the docs aren't properly loaded.

## Bonus: MCP Supabase Integration
While you're configuring Cursor, also set up MCP for better database awareness:
1. See `mcp-supabase-setup.md` for full instructions
2. This allows the agent to read your schema via MCP and generate perfect queries
3. Massive time saver during development!

---

**Remember**: Spending 10 minutes on Cursor setup saves DAYS of debugging! 