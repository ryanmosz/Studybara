# Manual Scripts

This folder contains manual utility scripts for common development tasks.

## Scripts

### commit-all.sh

Commits all changes on the current branch with no files left unstaged.

**Usage:**
```bash
./scripts/manual/commit-all.sh
```

**Features:**
- Shows current branch and status
- Stages all changes automatically (`git add -A`)
- Shows what will be committed
- Prompts for commit message
- Validates commit message is not empty
- Shows result with commit hash

**Example:**
```bash
$ ./scripts/manual/commit-all.sh
🚀 Committing all changes on current branch...

📍 Current branch: T104-build-ui-structure

📋 Current status:
M  src/screens/main/GroupListScreen.tsx

📦 Staging all changes...

📝 Changes to be committed:
 src/screens/main/GroupListScreen.tsx | 10 +++++-----
 1 file changed, 5 insertions(+), 5 deletions(-)

💭 Enter commit message (or press Ctrl+C to cancel):
> Fix button colors

💾 Committing...

✅ Successfully committed!

abc123f Fix button colors
``` 