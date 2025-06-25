# MCP Capabilities - VERIFIED January 20, 2025

## Status: BOTH MCP SERVERS FULLY OPERATIONAL ✅

### What Agent CAN Do (Tested & Verified)

#### Local Operations
- ✅ Run all npm commands (install, start, build, test)
- ✅ Execute git operations (status, add, commit, push)
- ✅ File system operations (create, edit, delete files)
- ✅ Terminal commands (ls, pwd, echo, etc.)

#### Supabase Operations via MCP
- ✅ **Read database schema** - list_tables with full details
- ✅ **Execute SELECT queries** - execute_sql works!
- ✅ **Create migrations** - apply_migration generates migration files
- ✅ **List migrations** - view all migration history
- ✅ **Get security advisors** - found 7 active warnings
- ✅ **View logs** - last 60 seconds of service logs
- ✅ **Generate TypeScript types** - from current schema
- ✅ **Search documentation** - GraphQL queries to docs

#### RepoPrompt Operations
- ✅ All 15 tools fully functional
- ✅ File selection and reading
- ✅ Code analysis (codemaps)
- ✅ Search capabilities
- ✅ Project planning

### Key Discovery
**Agent HAS direct database access!** Previous understanding was incorrect. The execute_sql tool allows SELECT queries with results wrapped in safety boundaries.

### What Agent Still CANNOT Do
- ❌ Run Supabase CLI commands directly
- ❌ Execute DDL directly (must use apply_migration)
- ❌ Access Supabase dashboard
- ❌ Modify RLS policies directly

### Workflow Corrections
1. **Schema Reading**: Agent can query directly via execute_sql
2. **Migrations**: Agent creates via apply_migration, auto-applied
3. **Testing**: Agent can verify schema changes immediately

### Example: Agent Creates Migration
```typescript
// Agent generated this migration directly:
mcp_supabase_apply_migration({
  name: "add_study_mode_to_profiles",
  query: "ALTER TABLE public.profiles ADD COLUMN..."
})
// Result: Migration 20250625092453 created and applied
```

This significantly improves development speed - no manual SQL execution needed! 