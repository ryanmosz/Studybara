# MCP Tools Reference

**Description**: A comprehensive list of MCP (Model Context Protocol) tool calls that the agent makes to read Supabase database information. Each entry includes a description and real example of the request sent and response received.

## Database Schema Reading

### (Awaiting First MCP Call)
**Description**: This section will be populated when the first MCP call is made to read database schema.

**Example Format:**
```typescript
// Request sent via MCP:
{
  "method": "supabase.getTables",
  "params": {
    "project_ref": "hordiavathuwzaggjuwy"
  }
}

// Response received:
{
  "tables": [
    {
      "name": "profiles",
      "columns": [
        { "name": "id", "type": "uuid", "is_nullable": false },
        { "name": "username", "type": "text", "is_nullable": false },
        { "name": "display_name", "type": "text", "is_nullable": true }
      ]
    },
    // ... more tables
  ]
}
```

---

## RLS Policy Reading

### (Awaiting First RLS Query)
**Description**: This section will document MCP calls to read Row Level Security policies.

---

## Index and Constraint Reading

### (Awaiting First Index Query)
**Description**: This section will document MCP calls to read database indexes and constraints.

---

## RepoPrompt MCP Server

### search - Search Files and Content
**Description**: Search file paths and/or file contents. Can search by path patterns or content within files.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_search({ 
  pattern: "*.ts", 
  mode: "path" 
})

// Response received:
{
  "paths": [
    "src/components/ui/LoadingSpinner.tsx",
    "src/constants/themes.ts",
    "src/contexts/ThemeContext.tsx",
    "src/hooks/useTheme.ts",
    "src/screens/auth/LoginScreen.tsx",
    "src/screens/auth/SignupScreen.tsx",
    "src/services/supabase.ts",
    "src/types/database.ts",
    "src/types/index.ts",
    "src/types/navigation.ts",
    "App.tsx",
    "index.ts"
  ]
}
```

### toggle_file_selection - Select/Deselect Files
**Description**: Select or deselect individual files for inclusion in the AI context.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_toggle_file_selection({ 
  path: "src/services/supabase.ts", 
  checked: true 
})

// Response received:
"ok"
```

### set_selection - Bulk File Selection
**Description**: Modify the current file selection in bulk. Can replace or add to existing selection.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_set_selection({ 
  paths: ["src/types/database.ts", "src/services/supabase.ts"],
  operation: "replace"  // or "add"
})

// Response received:
"ok"
```

### list_selected_files - Get Selected Files
**Description**: Returns paths of all currently selected files for AI context.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_list_selected_files({ random_string: "check-selection" })

// Response received:
["src/types/database.ts", "src/services/supabase.ts"]
```

### set_prompt_state - Set Context Instructions
**Description**: Replace the current user instructions (prompt) that guides the AI's understanding of the task.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_set_prompt_state({ 
  prompt: "Build a study session tracking feature for StudySnap" 
})

// Response received:
"ok"
```

### get_prompt_state - Get Current Prompt State
**Description**: Returns the current prompt and selected file paths in RepoPrompt.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_get_prompt_state({ random_string: "check-state" })

// Response received:
{
  "prompt": "",          // Current prompt text (empty)
  "selectedPaths": []    // Array of selected file paths (empty)
}
```

### token_stats - Get Token Statistics
**Description**: Returns current token usage statistics for the loaded repository context.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_token_stats({ random_string: "check-stats" })

// Response received:
{
  "files": 0,      // Number of files currently selected
  "total": 238     // Total tokens used
}
```

### list_root_folders - Get Repository Root Folders
**Description**: Lists the root folders loaded in RepoPrompt. Useful for understanding what repositories are accessible.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_list_root_folders({ random_string: "check-mcp" })

// Response received:
[]  // Empty array indicates no root folders are currently loaded
```

### get_file_tree - Display Repository Structure
**Description**: Returns an ASCII representation of the project's directory tree.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_get_file_tree({ mode: "auto" })

// Response received:
""  // Empty string when no folders are loaded
```

### list_codemaps_for_selection - Get Code Structure
**Description**: Returns structured code analysis (codemaps) for selected files, including classes, functions, imports, etc.

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_list_codemaps_for_selection({ random_string: "check-codemaps" })

// Response received:
{
  "src/services/supabase.ts": {
    "classes": [{
      "methods": [],
      "name": "supabase",
      "properties": [
        { "name": "const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL", "typeName": "" },
        { "name": "const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY", "typeName": "" }
      ]
    }],
    "enums": [],
    "filePath": "/Users/ryan/Dropbox/gauntlet/cohort2/G2P2-StudySnap/src/services/supabase.ts",
    "functions": [],
    "globalVars": [],
    "imports": [],
    "macros": [],
    "referencedTypes": []
  }
}
```

### request_plan - Generate Implementation Plan
**Description**: Generate a high-level implementation plan based on selected files and prompt. (Currently disabled by user)

**Example Usage:**
```typescript
// Request sent via MCP:
mcp_RepoPrompt_request_plan({ 
  instructions: "Add a new feature to track user study sessions" 
})

// Response received:
Error: [-32602] Invalid params: Tool "request_plan" is disabled by the user.
```

---

## Additional RepoPrompt Tools (From Screenshots)

These tools were visible in the screenshots but not yet tested:

### read_file - Read File Contents
**Description**: Read file contents with optional line slicing.

### read_selected_files - Read All Selected Files
**Description**: Return full contents of all currently selected files in a single response.

### get_codemap - Get Code Structure for Specific Files
**Description**: Return FileAPI codemaps for one or more files.

### list_codemaps_tree - List Available Codemaps
**Description**: Return an ASCII file-tree of all files that currently have a scanned code-map.

---

## MCP Server Configuration

As discovered in `mcp.json`, the system now has two MCP servers:

1. **Supabase MCP** (`@supabase/mcp-server-supabase`)
   - Provides read-only access to Supabase database schema
   - Project ref: `hordiavathuwzaggjuwy`

2. **RepoPrompt MCP** (`/Users/ryan/RepoPrompt/repoprompt_cli`)
   - Provides repository file management and prompt context
   - Allows selecting files and managing prompts for AI context
   - Includes code analysis and structure understanding

---

## Notes

- This file will be updated as MCP calls are made to Supabase
- Each entry includes the actual request sent and response received
- MCP provides read-only access to database schema information
- The agent cannot execute operations via MCP, only read structure
- All examples will be from actual usage, not hypothetical

## MCP Limitations Discovered

As we use MCP, we'll document any limitations or unexpected behaviors here:
- The `request_plan` tool is currently disabled by the user

## Useful MCP Patterns

Patterns that prove useful for common tasks:
- Use `search` to find files by extension or pattern
- Use `set_selection` to bulk select related files
- Use `list_codemaps_for_selection` to understand code structure
- Combine file selection with `set_prompt_state` for focused AI assistance 