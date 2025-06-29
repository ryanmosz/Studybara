import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function checkUserGroups() {
  console.log('🔍 Checking Test User Groups\n');
  
  const testUsers = ['a@test.com', 'b@test.com', 'c@test.com', 'd@test.com', 'e@test.com'];
  
  for (const email of testUsers) {
    // Sign in
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password: '123456'
    });
    
    if (authError) {
      console.error(`❌ Failed to auth ${email}:`, authError.message);
      continue;
    }
    
    // Get groups
    const { data: memberships, error } = await supabase
      .from('group_members')
      .select('group_id, groups(id, name, description)')
      .eq('user_id', authData.user.id);
      
    console.log(`\n👤 ${email} (${authData.user.user_metadata.display_name || 'Unknown'}):`);
    
    if (error) {
      console.error('❌ Error fetching groups:', error.message);
    } else if (!memberships || memberships.length === 0) {
      console.log('  No groups found');
    } else {
      memberships.forEach(m => {
        console.log(`  - ${m.groups.name} (${m.groups.id})`);
        
        // Check for documents
        checkGroupDocuments(m.groups.id, m.groups.name);
      });
    }
  }
  
  await supabase.auth.signOut();
  console.log('\n✅ Done');
}

async function checkGroupDocuments(groupId, groupName) {
  const { data: docs, error } = await supabase
    .from('documents')
    .select('id, filename')
    .eq('group_id', groupId)
    .limit(5);
    
  if (docs && docs.length > 0) {
    console.log(`    📄 ${docs.length} documents`);
  }
}

checkUserGroups().catch(console.error); 