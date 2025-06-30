# EAS Build and Distribution Guide

## Overview

EAS (Expo Application Services) is Expo's cloud build service that creates native iOS and Android binaries from your React Native code. This guide explains the different build types, distribution methods, and when to use each.

## Build Types and Distribution Methods

### 1. **Preview Builds** (Internal Distribution)
**Purpose**: Quick testing with team members, stakeholders, or beta testers
**Distribution**: Direct download link or QR code
**Who can install**: Only specific devices registered in your Apple Developer account
**Installation method**: Direct install via link (no TestFlight needed)

```bash
# Create a preview build
eas build --platform ios --profile preview

# Time: ~15-20 minutes
```

**Example output:**
```
Build details: https://expo.dev/accounts/[username]/projects/[project]/builds/[build-id]
Download: https://expo.dev/artifacts/eas/[artifact-id].ipa
```

### 2. **Production Builds** (App Store/TestFlight)
**Purpose**: Official app distribution via TestFlight or App Store
**Distribution**: Apple TestFlight or App Store
**Who can install**: 
- TestFlight: Up to 10,000 beta testers
- App Store: Anyone
**Installation method**: TestFlight app or App Store

```bash
# Create a production build
eas build --platform ios --profile production

# Time: ~20-30 minutes
```

### 3. **Development Builds** (Development Client)
**Purpose**: Local development with native modules
**Distribution**: Direct to developer devices
**Who can install**: Registered development devices only
**Installation method**: Direct install or Expo Go

```bash
# Create a development build
eas build --platform ios --profile development

# Time: ~15-20 minutes
```

## Complete Workflow Examples

### Scenario 1: Quick Team Testing (Preview Build)

**Total time: ~20 minutes**

1. **Build** (~15-20 min):
   ```bash
   eas build --platform ios --profile preview
   ```

2. **Share** (instant):
   - Copy the build URL from output
   - Send to team members
   - They click link on their iPhone to install

**When to use:**
- Testing new features with internal team
- Getting quick feedback from stakeholders
- Validating fixes before TestFlight

### Scenario 2: Beta Testing via TestFlight

**Total time: ~45-60 minutes**

1. **Build production binary** (~20-30 min):
   ```bash
   eas build --platform ios --profile production
   ```

2. **Submit to Apple** (~2-5 min):
   ```bash
   eas submit --platform ios --latest
   ```

3. **Apple processing** (~15-30 min):
   - Apple reviews the build
   - Build appears in TestFlight

4. **Configure in App Store Connect** (~5 min):
   - Add test information
   - Invite beta testers

**When to use:**
- Large-scale beta testing (up to 10,000 users)
- Testing with external users
- Pre-release validation
- When you need crash reports and analytics

### Scenario 3: App Store Release

**Total time: 2-7 days**

1. **Build production binary** (~20-30 min):
   ```bash
   eas build --platform ios --profile production
   ```

2. **Submit to Apple** (~2-5 min):
   ```bash
   eas submit --platform ios --latest --submission-profile production
   ```

3. **App Store Review** (2-7 days):
   - Apple reviews your app
   - May request changes

## Build Configuration (eas.json)

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",    // Direct download
      "autoIncrement": true          // Auto-increment build number
    },
    "production": {
      "distribution": "store",       // For TestFlight/App Store
      "autoIncrement": true
    }
  }
}
```

## Sharing Builds

### Preview/Internal Builds
```bash
# After build completes, you'll see:
Build details: https://expo.dev/accounts/ryan-m-2215/projects/studysnap/builds/[build-id]

# Share this link with testers
# They must have their device UDID registered in your Apple Developer account
```

### TestFlight Builds
```bash
# After submission:
1. Go to App Store Connect
2. Navigate to TestFlight
3. Add testers by email
4. They receive TestFlight invitation
```

## Common Commands

```bash
# Check build status
eas build:list --platform ios --limit 5

# Cancel a running build
eas build:cancel [build-id]

# Download build artifact
eas build:download --platform ios --id [build-id]

# Submit specific build to store
eas submit --platform ios --id [build-id]

# Submit latest build
eas submit --platform ios --latest
```

## Decision Tree: Which Build Type?

```
Need to test your app?
│
├─ With 1-10 internal people?
│  └─ Use Preview Build (20 min)
│
├─ With 10-10,000 beta testers?
│  └─ Use Production Build + TestFlight (45-60 min)
│
├─ Just developing locally?
│  └─ Use Development Build or Expo Go
│
└─ Ready for App Store?
   └─ Use Production Build + App Store submission (2-7 days)
```

## Tips and Best Practices

1. **Preview builds are fastest** - Use for rapid iteration
2. **TestFlight builds persist** - Good for ongoing beta programs
3. **Auto-increment build numbers** - Prevents version conflicts
4. **Check device limits** - Preview builds limited to registered devices
5. **Plan for Apple review** - TestFlight processing takes 15-30 min

## Troubleshooting

**"This device is not registered"**
- For preview builds, add device UDID to Apple Developer portal
- Use `eas device:create` to register new devices

**"Build number already exists"**
- Enable `autoIncrement` in eas.json
- Or manually increment version in app.json

**"Submission failed"**
- Check App Store Connect for missing information
- Ensure all app metadata is complete
- Verify certificates are valid 