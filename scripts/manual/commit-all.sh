#!/bin/bash

# Script to commit all changes on the current branch
# No files left unstaged

echo "🚀 Committing all changes on current branch..."
echo ""

# Show current branch
BRANCH=$(git branch --show-current)
echo "📍 Current branch: $BRANCH"
echo ""

# Show status
echo "📋 Current status:"
git status --short
echo ""

# Check if there are any changes to commit
if [ -z "$(git status --porcelain)" ]; then
    echo "✅ No changes to commit, working tree clean"
    exit 0
fi

# Stage all changes
echo "📦 Staging all changes..."
git add -A

# Show what will be committed
echo ""
echo "📝 Changes to be committed:"
git diff --cached --stat
echo ""

# Prompt for commit message
echo "💭 Enter commit message (or press Ctrl+C to cancel):"
read -p "> " COMMIT_MSG

# Check if message is empty
if [ -z "$COMMIT_MSG" ]; then
    echo "❌ Commit message cannot be empty"
    echo "🔄 Unstaging changes..."
    git reset
    exit 1
fi

# Commit with the message
echo ""
echo "💾 Committing..."
git commit -m "$COMMIT_MSG"

# Show result
if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Successfully committed!"
    echo ""
    git log --oneline -1
else
    echo "❌ Commit failed"
    exit 1
fi 