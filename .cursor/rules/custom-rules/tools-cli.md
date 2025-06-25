# CLI Tools Reference

**Description**: A comprehensive list of command-line tools that the agent can execute on the local development machine. Each entry includes a description and real example of successful usage.

## File System Commands

### ls - List Directory Contents
**Description**: Lists files and directories in the current or specified directory.

**Example Usage:**
```bash
# Command sent:
ls -la

# Response received:
total 1040
drwxr-xr-x@  27 ryan  staff     864 Jun 25 15:20 ./
drwxr-xr-x@   9 ryan  staff     288 Jun 24 02:17 ../
-rw-r--r--@   1 ryan  staff    8196 Jun 25 15:35 .DS_Store
drwxr-xr-x@   4 ryan  staff     128 Jun 24 16:55 .cursor/
-rw-r--r--@   1 ryan  staff     217 Jun 24 07:13 .env.example
-rw-r--r--@   1 ryan  staff     413 Jun 24 07:15 .env.local
drwxr-xr-x@   5 ryan  staff     160 Jun 24 16:03 .expo/
drwxr-xr-x@  15 ryan  staff     480 Jun 25 15:39 .git/
-rw-r--r--@   1 ryan  staff     398 Jun 24 06:57 .gitignore
-rw-r--r--@   1 ryan  staff    2823 Jun 24 19:17 AGENT-HANDOFF.md
-rw-r--r--@   1 ryan  staff    4663 Jun 24 19:17 App.tsx
-rw-r--r--@   1 ryan  staff    1592 Jun 23 13:31 README.md
-rw-r--r--@   1 ryan  staff    1075 Jun 25 15:14 app.json
drwxr-xr-x@   6 ryan  staff     192 Jun 24 06:57 assets/
-rw-r--r--@   1 ryan  staff    6704 Jun 24 19:17 command-format.md
-rw-r--r--@   1 ryan  staff     344 Jun 24 19:24 eas.json
-rw-r--r--@   1 ryan  staff    2014 Jun 24 19:17 handoff.mdc
-rw-r--r--@   1 ryan  staff     307 Jun 24 06:57 index.ts
-rw-r--r--@   1 ryan  staff     321 Jun 24 19:17 mcp.json
drwxr-xr-x@ 496 ryan  staff   15872 Jun 24 19:08 node_modules/
-rw-r--r--@   1 ryan  staff  452206 Jun 24 19:17 package-lock.json
-rw-r--r--@   1 ryan  staff    1158 Jun 24 19:17 package.json
drwxr-xr-x@   7 ryan  staff     224 Jun 24 04:07 project-planning/
drwxr-xr-x@  10 ryan  staff     320 Jun 24 19:17 scripts/
drwxr-xr-x@  10 ryan  staff     320 Jun 24 19:17 src/
drwxr-xr-x@   4 ryan  staff     128 Jun 25 15:22 tasks/
-rw-r--r--@   1 ryan  staff      85 Jun 24 06:57 tsconfig.json
```

**Working Directory**: `/Users/ryan/Dropbox/gauntlet/cohort2/G2P2-StudySnap`

**Common Options:**
- `-l` : Long format listing
- `-a` : Show hidden files (starting with .)
- `-h` : Human-readable file sizes
- `-R` : Recursive listing

### pwd - Print Working Directory
**Description**: Shows the current working directory path.

**Example Usage:**
```bash
# Command sent:
pwd

# Response received:
/Users/ryan/Dropbox/gauntlet/cohort2/G2P2-StudySnap
```

**Working Directory**: `/Users/ryan/Dropbox/gauntlet/cohort2/G2P2-StudySnap`

---

## Shell Built-ins

### echo - Display Text
**Description**: Outputs text to the terminal. Useful for displaying messages or variable values.

**Example Usage:**
```bash
# Command sent:
echo "Hello from the agent!"

# Response received:
Hello from the agent!
```

**Working Directory**: `/Users/ryan/Dropbox/gauntlet/cohort2/G2P2-StudySnap`

**Common Uses:**
- Display messages during script execution
- Show variable values: `echo $PATH`
- Create simple text files: `echo "content" > file.txt`

---

## Version Control

### git status - Check Repository Status
**Description**: Shows the state of the working directory and staging area.

**Example Usage:**
```bash
# Command sent:
git status

# Response received (partial):
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add/rm <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   .cursor/rules/create-feature-prd.mdc
        modified:   AGENT-HANDOFF.md
        deleted:    handoff.mdc
        modified:   mcp.json
        [... more files ...]

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        .cursor/rules/mcp-quick-patterns.mdc
        .cursor/rules/tools-cli.md
```

### git add - Stage Files for Commit
**Description**: Adds file contents to the index (staging area) for the next commit.

**Example Usage:**
```bash
# Command sent:
git add .cursor/rules/*.mdc .cursor/rules/*.md AGENT-HANDOFF.md

# Response received:
# (No output on success)
```

### git rm - Remove Files from Repository
**Description**: Removes files from the working tree and from the index.

**Example Usage:**
```bash
# Command sent:
git rm handoff.mdc

# Response received:
rm 'handoff.mdc'
```

### git commit - Create a Commit
**Description**: Records changes to the repository with a descriptive message.

**Example Usage:**
```bash
# Command sent:
git commit -m "docs: clarify MCP workflow and agent capabilities

- Updated terminology to use 'agent' and 'human' consistently
- Clarified agent CAN execute local commands, CANNOT execute Supabase operations
- Created comprehensive documentation in .cursor/rules/:
  - mcp-workflow.mdc: Agent/Human collaboration model
  - mcp-quick-patterns.mdc: Common usage patterns
  - tools-cli.md: Verified CLI commands
  - tools-mcp.md: MCP capabilities documentation
- Updated AGENT-HANDOFF.md with MCP configuration details
- Removed outdated handoff.mdc file
- Fixed all MCP-related documentation to reflect correct understanding"

# Response received:
[main 3bdfa2a] docs: clarify MCP workflow and agent capabilities
 14 files changed, 993 insertions(+), 253 deletions(-)
 create mode 100644 .cursor/rules/mcp-quick-patterns.mdc
 create mode 100644 .cursor/rules/mcp-workflow.mdc
 create mode 100644 .cursor/rules/tools-cli.md
 create mode 100644 .cursor/rules/tools-mcp.md
 delete mode 100644 handoff.mdc
```

**Working Directory**: `/Users/ryan/Dropbox/gauntlet/cohort2/G2P2-StudySnap`

**Related Commands:**
- `git add <files>` - Stage files for commit
- `git status` - Check current repository status
- `git rm <file>` - Remove files from repository

---

## Notes

- This file will be updated as new CLI tools are successfully used
- Each entry includes the actual command sent and response received
- Working directory is noted as it affects command behavior
- Only tools that have been verified to work are documented here 