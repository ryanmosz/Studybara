# Studybara Setup Checklist

## 📋 Configuration Tasks (Do These First!)

### 1. ⚙️ Configure Cursor Documentation
- [ ] Open Cursor Settings (Cmd+,)
- [ ] Navigate to Features → Docs
- [ ] Add these documentation sources:
  - [ ] Expo SDK 53
  - [ ] React Native 0.79.4
  - [ ] Supabase JS v2
  - [ ] Gluestack UI
- [ ] Save settings

### 2. 🗄️ Create Supabase Project
- [ ] Go to [supabase.com](https://supabase.com)
- [ ] Create new project named "Studybara"
- [ ] Wait for project to provision
- [ ] Go to SQL Editor
- [ ] Copy entire contents of `supabase-quick-setup.sql`
- [ ] Run the SQL script
- [ ] Go to Settings → API
- [ ] Copy:
  - [ ] Project URL: `https://[your-project].supabase.co`
  - [ ] Anon Key: `eyJ...`

### 3. 🔌 Set Up MCP Supabase Integration
- [ ] Go to Supabase Dashboard → Account → Access Tokens
- [ ] Create new token named "Studybara MCP"
- [ ] In Studybara project root, create `mcp.json`:
```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": ["@modelcontextprotocol/server-supabase"],
      "env": {
        "SUPABASE_URL": "https://[your-project].supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "[your-service-key]"
      }
    }
  }
}
```
- [ ] Add `mcp.json` to `.gitignore` (CRITICAL!)
- [ ] Restart Cursor completely

### 4. 🐙 Create GitHub Repository
- [ ] Go to [github.com/new](https://github.com/new)
- [ ] Repository name: `Studybara`
- [ ] Description: "Snapchat clone with smart study features"
- [ ] Public repository (required for submission)
- [ ] Do NOT initialize with README (we'll push our own)
- [ ] Create repository
- [ ] Copy the git remote URL

### 5. 💻 Create Studybara Project
- [ ] Open terminal in clean directory (no spaces!):
```bash
cd ~/Desktop
npx create-expo-app studybara --template blank-typescript
cd studybara
```

### 6. 📦 Install Dependencies
```bash
# Core dependencies
npm install @supabase/supabase-js
npm install native-base
npm install react-native-safe-area-context react-native-svg

# Camera and media
npm install expo-camera expo-media-library

# Navigation (if using React Navigation)
npm install @react-navigation/native @react-navigation/native-stack
npm install react-native-screens react-native-gesture-handler
```

### 7. 🔗 Connect to GitHub
```bash
git remote add origin https://github.com/[your-username]/Studybara.git
git branch -M main
git add .
git commit -m "Initial commit: Studybara project setup"
git push -u origin main
```

### 8. 🔑 Environment Variables
- [ ] Create `.env.local`:
```
EXPO_PUBLIC_SUPABASE_URL=https://[your-project].supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```
- [ ] Add `.env.local` to `.gitignore`

### 9. ✅ Verify Everything Works
- [ ] Run `npm start`
- [ ] Open in Expo Go or web
- [ ] No errors in console
- [ ] GitHub shows your commit
- [ ] Supabase shows tables created

## 🎯 Ready to Code!
Once all boxes are checked, you're ready to start building Studybara! 