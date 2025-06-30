# Studybara Build Size Optimization Action Plan

## Current Status
- Build size: 175 MB
- Target: 20-40 MB
- Potential time savings: 3-5 minutes per build

## Step 1: Analyze Current Size (5 minutes)

Run these commands from project root:

```bash
# Check total size
cd /Users/ryan/Dropbox/gauntlet/cohort2/G2P2-StudySnap
du -sh .

# Find top 20 largest directories
du -sh * | sort -hr | head -20

# Find files larger than 1MB
find . -type f -size +1M -exec ls -lh {} \; | sort -k5 -hr | head -20

# Check hidden directories (like .git)
du -sh .* 2>/dev/null | sort -hr | head -10
```

## Step 2: Verify Asset Usage (5 minutes)

Before excluding any assets, check if they're used in the app:

```bash
# Check which assets are referenced in code
grep -r "assets/" src/ --include="*.tsx" --include="*.ts"
grep -r "require.*assets" src/

# Check app.json for asset references
cat app.json | grep -i asset

# List all images in assets/
ls -lah assets/*.{JPG,JPEG,png,jpg,jpeg} 2>/dev/null
```

## Step 3: Create .easignore File (5 minutes)

Based on your project structure, create `.easignore`:

```bash
# Create the file
touch .easignore
```

Add this content:

```
# iOS dependencies (rebuilt by EAS)
ios/Pods/
ios/build/
ios/DerivedData/

# Python environment
venv/
__pycache__/
*.pyc

# Large test images (verify these aren't needed first!)
assets/*.JPG
assets/*.JPEG
assets/DSC_*.JPG
assets/*DSC*.JPG

# Keep only required images
!assets/icon.png
!assets/splash-icon.png
!assets/adaptive-icon.png
!assets/favicon.png
!assets/studybara-*.png

# Documentation and planning
project-planning/
tasks/
documents/
*.md
!README.md

# Scripts
scripts/

# Version control
.git/
.gitignore

# Logs and temp files
*.log
.DS_Store

# Build outputs
*.ipa
*.apk
*.aab

# EAS guides (documentation)
EAS-*.md
RAG-*.md
Build-*.md
```

## Step 4: Test Impact (2 minutes)

```bash
# Check size without .easignore
du -sh .

# Estimate size with .easignore (macOS)
tar --exclude-from=.easignore -czf - . | wc -c | awk '{print $1/1024/1024 " MB"}'

# Or use rsync to see what would be included
rsync -av --dry-run --exclude-from=.easignore . /tmp/test/ | wc -l
```

## Step 5: Verify Critical Files (2 minutes)

Ensure these are NOT excluded:

```bash
# Check critical files are included
for file in "app.json" "package.json" "eas.json" "App.tsx" "src/"; do
  if rsync -av --dry-run --exclude-from=.easignore "$file" /tmp/test/ > /dev/null 2>&1; then
    echo "✅ $file included"
  else
    echo "❌ $file EXCLUDED - FIX THIS!"
  fi
done
```

## Step 6: Test Next Build

```bash
# Run your next build with .easignore in place
eas build --platform ios --profile production

# Compare upload time with previous build
```

## Expected Results

| Item | Current | After .easignore |
|------|---------|------------------|
| Project size | 175 MB | ~30-40 MB |
| Upload time | 17s | ~3-5s |
| Files uploaded | ~5000+ | ~1000 |

## Specific Items to Check

Based on your project structure:

1. **ios/Pods/** - Likely 50-80 MB (auto-installed by EAS)
2. **venv/** - Python environment, not needed
3. **assets/*.JPG** - Test photos (8 files, ~10-20 MB?)
4. **.git/** - Version history (~20-30 MB)
5. **scripts/** - Test scripts folder
6. **documents/** - Test documents folder
7. **project-planning/** - Documentation

## Quick Checklist

- [ ] Run size analysis commands
- [ ] Verify which assets are actually used
- [ ] Create .easignore file
- [ ] Test size reduction
- [ ] Verify no critical files excluded
- [ ] Commit .easignore to git
- [ ] Run next build and compare times

## Notes

- Your app icons (studybara-*.png) are kept
- All source code is kept
- Only excluding test data and build artifacts
- ios/Pods/ removal alone should save ~50MB 