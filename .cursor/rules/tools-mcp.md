# MCP Tools Documentation

## Overview
Agent has access to two MCP servers with distinct capabilities for managing project data and database operations.

## RepoPrompt MCP (15 tools) - FULLY FUNCTIONAL
File management and code analysis tools for workspace operations.

### File Operations
- `mcp_RepoPrompt_list_selected_files` - Show currently selected files
- `mcp_RepoPrompt_toggle_file_selection` - Select/deselect files
- `mcp_RepoPrompt_set_selection` - Batch update file selection
- `mcp_RepoPrompt_read_file` - Read file with optional line slicing
- `mcp_RepoPrompt_read_selected_files` - Read all selected files at once

### Code Analysis
- `mcp_RepoPrompt_get_codemap` - Get structured code analysis (token-efficient)
- `mcp_RepoPrompt_list_codemaps_for_selection` - Codemaps for selected files
- `mcp_RepoPrompt_list_codemaps_tree` - Show all files with codemaps
- `mcp_RepoPrompt_search` - Search file paths/contents with regex

### Project Structure
- `mcp_RepoPrompt_get_file_tree` - ASCII directory tree visualization
- `mcp_RepoPrompt_list_root_folders` - Show workspace root paths
- `mcp_RepoPrompt_token_stats` - Current token usage statistics

### Planning & State
- `mcp_RepoPrompt_request_plan` - Generate implementation plans
- `mcp_RepoPrompt_get_prompt_state` - View current prompt/context
- `mcp_RepoPrompt_set_prompt_state` - Update prompt instructions

## Supabase MCP (19 tools) - FULLY FUNCTIONAL
Direct database access and management capabilities.

### Database Operations ✓
- `mcp_supabase_list_tables` - Get tables with full schema details
- `mcp_supabase_execute_sql` - Run SELECT queries (read-only, returns untrusted data)
- `mcp_supabase_apply_migration` - Create migration files for DDL changes
- `mcp_supabase_list_migrations` - Show all database migrations
- `mcp_supabase_list_extensions` - List installed Postgres extensions

### Project Info ✓
- `mcp_supabase_get_project_url` - Returns: https://hordiavathuwzaggjuwy.supabase.co
- `mcp_supabase_get_anon_key` - Get anonymous API key
- `mcp_supabase_generate_typescript_types` - Generate TS types from schema

### Branch Management ✓
- `mcp_supabase_list_branches` - Show development branches
- `mcp_supabase_create_branch` - Create new branch (requires cost_id)
- `mcp_supabase_delete_branch` - Remove branch
- `mcp_supabase_merge_branch` - Merge to production
- `mcp_supabase_reset_branch` - Reset to migration version
- `mcp_supabase_rebase_branch` - Sync with production

### Monitoring & Docs ✓
- `mcp_supabase_get_logs` - Get service logs (last minute only)
- `mcp_supabase_get_advisors` - Security/performance recommendations
- `mcp_supabase_search_docs` - GraphQL search of Supabase documentation

### Edge Functions ✓
- `mcp_supabase_list_edge_functions` - Show deployed functions
- `mcp_supabase_deploy_edge_function` - Deploy new function

## Key Findings
1. **Both MCP servers are fully operational** - All tools accessible
2. **execute_sql works** - Can run SELECT queries (wrapped in safety boundaries)
3. **Direct schema access** - No need for human to run queries
4. **Security advisors active** - Found 7 security warnings to address

## Usage Notes
- SQL results are wrapped in `<untrusted-data>` tags for safety
- Branches require cost confirmation before creation
- Logs only show last 60 seconds of activity
- Migration names must be snake_case
- All operations are project-scoped to: hordiavathuwzaggjuwy

Last tested: January 20, 2025 