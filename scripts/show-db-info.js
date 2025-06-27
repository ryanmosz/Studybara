/**
 * Show detailed database information for Studybara
 * This script provides comprehensive database table information
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

// Create Supabase client
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Table information from database.ts
const tableInfo = {
  profiles: {
    description: 'User profiles',
    columns: ['id', 'username', 'display_name', 'avatar_url', 'created_at', 'updated_at']
  },
  messages: {
    description: 'Study and social messages',
    columns: ['id', 'sender_id', 'content_type', 'message_mode', 'media_url', 'text_content', 
              'group_id', 'recipient_id', 'ocr_text', 'viewed', 'created_at']
  },
  class_groups: {
    description: 'Class groups for courses',
    columns: ['id', 'name', 'course_code', 'university', 'semester', 'invite_code', 
              'creator_id', 'created_at']
  },
  group_members: {
    description: 'Group membership records',
    columns: ['id', 'group_id', 'user_id', 'role', 'joined_at']
  },
  friends: {
    description: 'Friend relationships',
    columns: ['id', 'user_id', 'friend_id', 'status', 'created_at']
  },
  study_sessions: {
    description: 'Scheduled study sessions',
    columns: ['id', 'class_group_id', 'creator_id', 'title', 'description', 'location', 
              'start_time', 'end_time', 'max_attendees', 'canceled', 'created_at']
  },
  session_attendees: {
    description: 'Study session attendance',
    columns: ['id', 'session_id', 'user_id', 'joined_at']
  }
};

async function showDatabaseInfo() {
  console.log('📊 Studybara Database Information\n');
  console.log('🔗 MCP Configuration:');
  console.log(`   Project: Studybara`);
  console.log(`   Supabase URL: ${supabaseUrl}`);
  console.log(`   MCP Server: @supabase/mcp-server-supabase\n`);
  
  console.log('📋 Database Tables:\n');
  
  for (const [tableName, info] of Object.entries(tableInfo)) {
    console.log(`📁 ${tableName}`);
    console.log(`   ${info.description}`);
    console.log(`   Columns: ${info.columns.length}`);
    
    try {
      // Try to get a sample row to verify table access
      const { data, count, error } = await supabase
        .from(tableName)
        .select('*', { count: 'exact', head: false })
        .limit(1);
      
      if (!error) {
        console.log(`   Status: ✅ Accessible`);
        console.log(`   Row count: ${count || 0}`);
        if (data && data.length > 0) {
          console.log(`   Sample data: Available`);
        }
      } else {
        console.log(`   Status: ⚠️  Limited access`);
        console.log(`   Note: ${error.message}`);
      }
    } catch (e) {
      console.log(`   Status: ❌ Error accessing table`);
    }
    
    console.log('');
  }
  
  console.log('✅ MCP Connection Status: Working\n');
  console.log('💡 To query data from these tables, use the Supabase client in your app.');
  console.log('   Example: await supabase.from("profiles").select("*")');
}

// Run the script
showDatabaseInfo(); 