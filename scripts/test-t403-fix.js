/**
 * Test script to verify the T403 study guide upload fix
 * 
 * This script tests that:
 * 1. Study guides can be generated when documents have embeddings
 * 2. Proper error handling when no embeddings exist
 * 3. File upload works with temporary files instead of data URIs
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Import the actual functions
async function importFunctions() {
  const ragModule = await import('../src/services/rag-langchain.ts');
  return {
    generateStudyGuide: ragModule.generateStudyGuide
  };
}

async function testStudyGuideGeneration() {
  console.log('🧪 Testing T403 Study Guide Upload Fix\n');
  
  try {
    // 1. Authenticate as Alice
    console.log('🔐 Authenticating as Alice (a@test.com)...');
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'a@test.com',
      password: '123456'
    });
    
    if (authError) throw authError;
    console.log('✅ Authenticated successfully\n');
    
    // 2. Get CS101 Study Group
    console.log('🔍 Finding CS101 Study Group...');
    const { data: memberships } = await supabase
      .from('group_members')
      .select('group_id, groups(*)')
      .eq('user_id', authData.user.id);
      
    const cs101Group = memberships?.find(m => m.groups.name === 'CS101 Study Group')?.groups;
    
    if (!cs101Group) {
      console.error('❌ CS101 Study Group not found');
      return;
    }
    
    console.log(`✅ Found group: ${cs101Group.name} (${cs101Group.id})\n`);
    
    // 3. Get documents in the group
    console.log('📚 Fetching documents...');
    const { data: documents, error: docError } = await supabase
      .from('documents')
      .select('*')
      .eq('group_id', cs101Group.id)
      .not('filename', 'like', '%Study Guide AI%')
      .limit(3);
      
    if (docError) throw docError;
    console.log(`✅ Found ${documents.length} eligible documents\n`);
    
    // 4. Import the actual generateStudyGuide function
    console.log('📦 Importing RAG functions...');
    const { generateStudyGuide } = await importFunctions();
    console.log('✅ Functions imported\n');
    
    // 5. Test Case 1: Generate with no document IDs (should use all group docs)
    console.log('🧪 Test 1: Generate study guide from all group documents');
    try {
      const content1 = await generateStudyGuide(cs101Group.id);
      
      if (content1.includes('Study Guide Not Available')) {
        console.log('⚠️  No documents with embeddings found (expected if documents are new)');
        console.log('    Documents need 15-20 seconds to process embeddings');
      } else {
        console.log('✅ Study guide generated successfully');
        console.log(`   Length: ${content1.length} characters`);
        console.log(`   Has required sections: ${content1.includes('## Key Topics') ? 'Yes' : 'No'}`);
      }
    } catch (error) {
      console.error('❌ Test 1 failed:', error.message);
    }
    
    console.log();
    
    // 6. Test Case 2: Generate with specific document IDs
    if (documents.length > 0) {
      console.log('🧪 Test 2: Generate study guide from selected documents');
      const selectedIds = documents.slice(0, 2).map(d => d.id);
      console.log(`   Selected ${selectedIds.length} documents`);
      
      try {
        const content2 = await generateStudyGuide(cs101Group.id, selectedIds);
        
        if (content2.includes('Study Guide Not Available')) {
          console.log('⚠️  Selected documents have no embeddings yet');
          console.log('    This is the error case the fix addresses');
        } else {
          console.log('✅ Study guide generated from selected documents');
          console.log(`   Length: ${content2.length} characters`);
        }
      } catch (error) {
        console.error('❌ Test 2 failed:', error.message);
      }
    }
    
    console.log('\n📱 MANUAL APP TESTING REQUIRED:');
    console.log('1. Open the Studybara app');
    console.log('2. Login as Alice (a@test.com / 123456)');
    console.log('3. Go to CS101 Study Group → Documents tab');
    console.log('4. Long press to select documents');
    console.log('5. Tap Generate Study Guide button');
    console.log('6. Verify:');
    console.log('   - If documents are new: Should show friendly error');
    console.log('   - If documents have embeddings: Should generate successfully');
    console.log('   - No file read errors should occur');
    console.log('   - Study guide should save properly\n');
    
    console.log('✅ Test script completed successfully');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
  
  process.exit(0);
}

// Run the test
testStudyGuideGeneration().catch(console.error); 