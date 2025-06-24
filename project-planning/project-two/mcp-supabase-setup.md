# MCP Supabase Integration for Cursor

## What is MCP?
Model Context Protocol allows Cursor to directly interact with your Supabase database - running queries, creating tables, and managing data without you manually copying SQL.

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

## How to Use in Cursor

Once configured, you can ask Cursor to:
- "Show me all tables in my Supabase database"
- "Create a new table for user preferences"
- "Query the snaps table for unviewed messages"
- "Update the database schema to add a new column"

Cursor will directly execute these against your Supabase instance!

## Security Warning ⚠️
- **NEVER commit mcp.json to git**
- This token has FULL access to your Supabase account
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

## Benefits for SnapConnect Development
- Directly create/modify tables during development
- Test queries without leaving Cursor
- Automatic schema updates as you code
- Real-time database inspection

This will save hours of switching between Cursor and Supabase dashboard! 