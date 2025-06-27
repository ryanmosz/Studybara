# MCP Supabase Integration for Cursor

## What is MCP?
Model Context Protocol allows the agent in Cursor to read and understand your Supabase database structure. With this knowledge, the agent can:
- Generate perfect SQL migrations and queries
- Create code that matches your exact schema
- Execute all local development tasks
- But CANNOT modify your Supabase database directly

## The Key Division
- **Agent executes locally**: npm installs, file creation, git commits, dev servers
- **Human executes on Supabase**: SQL migrations, RLS policies, admin operations

## Setup Instructions

### 1. Create Personal Access Token
1. Go to https://supabase.com/dashboard/account/tokens
2. Click "Generate new token"
3. Name it: "Cursor MCP Development"
4. Copy the token immediately (you won't see it again!)

### 2. Create mcp.json Configuration
Create a file called `mcp.json` in your project root:

```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "-y",
        "@supabase/mcp-server-supabase@latest",
        "--project-ref=YOUR_PROJECT_REF"
      ],
      "env": {
        "SUPABASE_ACCESS_TOKEN": "YOUR_PERSONAL_ACCESS_TOKEN"
      }
    }
  }
}
```

### 3. Get Your Project Reference
1. Go to your Supabase project dashboard
2. Click on "Settings" → "General"
3. Copy the "Reference ID" (looks like: jpzeqrqypwvbgbmwtrxr)

### 4. Update mcp.json
Replace:
- `YOUR_PROJECT_REF` with your actual project reference
- `YOUR_PERSONAL_ACCESS_TOKEN` with your token

### 5. CRITICAL: Security Setup
Add to `.gitignore`:
```
# MCP Configuration - NEVER COMMIT!
mcp.json
```

Create `mcp.json.example` for team reference:
```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "-y",
        "@supabase/mcp-server-supabase@latest",
        "--project-ref=REPLACE_WITH_PROJECT_REF"
      ],
      "env": {
        "SUPABASE_ACCESS_TOKEN": "REPLACE_WITH_TOKEN"
      }
    }
  }
}
```

## How MCP Works in Cursor

Once configured, MCP allows the agent to:
- **Read** your database schema via MCP and understand table relationships
- **Analyze** your existing tables, columns, and constraints
- **Generate** SQL migrations tailored to your specific database
- **Write** queries that match your exact table structure
- **Create** RLS policies that work with your schema

The agent CANNOT:
- Execute SQL queries on Supabase
- Modify your Supabase database
- Change RLS policies directly
- Access your actual data

But the agent CAN:
- Execute all local commands (npm, git, etc.)
- Create and modify local files
- Run development servers
- Install packages

## Example Workflow

**Human asks:** "I need to add a 'like_count' column to my posts table"

**Agent executes locally:**
```bash
# Updates TypeScript types
# Modifies src/types/database.ts

# Updates any affected components
# Modifies src/components/PostCard.tsx

# Commits changes
git add .
git commit -m "feat: add like_count to posts"
```

**Agent provides for Supabase:**
```sql
-- Human: Run this in Supabase Dashboard
ALTER TABLE posts 
ADD COLUMN like_count INTEGER DEFAULT 0;

-- If you need an index:
CREATE INDEX idx_posts_like_count ON posts(like_count);
```

**Human then:**
1. Reviews the SQL
2. Runs it in Supabase Dashboard
3. Confirms it worked
4. Tests the application

## Security Warning ⚠️
- **NEVER commit mcp.json to git**
- This token has access to read your database structure
- Only use for development
- Regenerate token if accidentally exposed

## Troubleshooting

### If MCP isn't working:
1. Restart Cursor after creating mcp.json
2. Check the MCP panel in Cursor (View → MCP Servers)
3. Verify your project-ref is correct
4. Ensure token hasn't expired

### Common Issues:
- Wrong project reference → Check Supabase dashboard
- Invalid token → Generate a new one
- Not seeing in Cursor → Restart Cursor completely

## Benefits for Studybara Development
- Agent generates migrations that perfectly match your schema
- Agent handles all local development automatically
- Human only needs to handle Supabase admin tasks
- Clear division of responsibilities
- Faster development with fewer errors

Remember: The agent is your full development partner for local work, and MCP makes it smart about your database structure so it can generate perfect SQL for you to run! 