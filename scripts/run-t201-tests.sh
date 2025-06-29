#!/bin/bash

# T201 Group Management Backend - Automated Test Runner
# This script runs comprehensive tests for all group management features

echo "======================================"
echo "T201 Group Management Backend Tests"
echo "======================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is required but not installed."
    echo "Please install Python 3 and try again."
    exit 1
fi

# Check if requests library is installed
python3 -c "import requests" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "Installing required Python package: requests"
    pip3 install requests
fi

# Navigate to project root
cd "$(dirname "$0")/.." || exit

# Make test script executable
chmod +x scripts/test-group-management.py

echo "Starting automated test suite..."
echo ""

# Run the Python test script
python3 scripts/test-group-management.py

# Capture exit code
TEST_EXIT_CODE=$?

echo ""
echo "======================================"

if [ $TEST_EXIT_CODE -eq 0 ]; then
    echo "✅ Test suite completed successfully!"
else
    echo "❌ Test suite encountered errors (exit code: $TEST_EXIT_CODE)"
fi

echo ""
echo "For detailed results, review the output above."
echo ""

# Optional: Use MCP to verify database state
echo "Would you like to verify the database state using MCP tools? (y/n)"
read -r response

if [[ "$response" =~ ^[Yy]$ ]]; then
    echo ""
    echo "Run these commands in your MCP-enabled environment:"
    echo ""
    echo "1. Check created groups:"
    echo "   mcp_supabase_execute_sql \"SELECT id, name, is_direct_message, created_by FROM groups ORDER BY created_at DESC LIMIT 10\""
    echo ""
    echo "2. Check group memberships:"
    echo "   mcp_supabase_execute_sql \"SELECT gm.*, p.display_name FROM group_members gm JOIN profiles p ON gm.user_id = p.id ORDER BY gm.joined_at DESC LIMIT 20\""
    echo ""
    echo "3. Check recent messages:"
    echo "   mcp_supabase_execute_sql \"SELECT m.*, p.display_name FROM messages m JOIN profiles p ON m.sender_id = p.id ORDER BY m.created_at DESC LIMIT 10\""
    echo ""
fi

exit $TEST_EXIT_CODE 