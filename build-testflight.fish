#!/usr/bin/env fish

# Studybara TestFlight Build & Submit Script
# Usage: ./build-testflight.fish

set -l GREEN '\033[0;32m'
set -l YELLOW '\033[1;33m'
set -l RED '\033[0;31m'
set -l NC '\033[0m' # No Color

function log_info
    echo -e "$GREEN✓$NC $argv"
end

function log_warn
    echo -e "$YELLOW⚠$NC $argv"
end

function log_error
    echo -e "$RED✗$NC $argv"
    exit 1
end

# Check prerequisites
echo "🚀 Studybara TestFlight Build Script"
echo "===================================="
echo ""
log_info "This script will:"
echo "  • Build your app for production (~25 min)"
echo "  • Submit to TestFlight (~5 min)"
echo "  • Open App Store Connect"
echo ""
log_warn "You'll need to interact 2-3 times for Apple credentials"
echo ""
sleep 2

# Check if we're in the right directory
if not test -f "app.json"
    log_error "Not in project root! Please run from /Users/ryan/Dropbox/gauntlet/cohort2/G2P2-StudySnap"
end

# Check if .env.production exists
if not test -f ".env.production"
    log_error ".env.production not found! Copy from .env.local first"
end

# Check if EAS CLI is installed
if not command -v eas &> /dev/null
    log_error "EAS CLI not installed. Run: npm install -g eas-cli"
end

# Check if logged in to EAS
log_info "Checking EAS login..."
if not eas whoami &> /dev/null
    log_warn "Not logged in to EAS. Running eas login..."
    eas login
end

# Clear any previous builds
log_info "Clearing caches..."
rm -rf node_modules/.cache/
rm -rf $TMPDIR/metro-*
rm -rf $TMPDIR/react-*

# Start the build
log_info "Starting iOS production build..."
log_warn "This will take 25-35 minutes (with cache clearing)"
log_warn "You may need to enter your Apple ID password once for keychain access"
echo ""

set -l build_start_time (date +%s)

# Run the build
# Note: --non-interactive skips most prompts, but Apple credentials might still be needed
# --clear-cache prevents JavaScript bundling errors from stale dependencies
if not eas build --platform ios --profile production --non-interactive --clear-cache
    log_error "Build failed! Check the logs above"
end

set -l build_end_time (date +%s)
set -l build_duration (math $build_end_time - $build_start_time)
set -l build_minutes (math $build_duration / 60)

log_info "Build completed in $build_minutes minutes"

# Wait a moment for EAS to process
sleep 5

# Submit to TestFlight
log_info "Submitting to TestFlight..."
log_warn "You'll need your Apple ID credentials"

if not eas submit --platform ios --latest
    log_error "Submission failed! Check your Apple credentials"
end

log_info "🎉 Success! Your app has been submitted to TestFlight"
log_info "Apple will process it in 5-10 minutes"
log_info "Check your email for confirmation"

# Get the latest build info
echo ""
echo "📱 Build Details:"
eas build:list --platform ios --limit 1

# Open App Store Connect
echo ""
read -P "Open App Store Connect in browser? (y/n): " -n 1 response
if test "$response" = "y"
    open "https://appstoreconnect.apple.com/apps/6747990619/testflight/ios"
end

echo ""
log_info "Next steps:"
echo "  1. Wait for Apple processing email (~5-10 min)"
echo "  2. Add testers in App Store Connect"
echo "  3. Test on your devices!" 