/**
 * Debug Study Guide Generation Issue
 * 
 * This script helps diagnose why study guide generation fails
 * even when documents contain text content.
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

async function debugStudyGuideIssue() {
  console.log('🔍 Debugging Study Guide Generation Issue\n');
  
  try {
    // 1. Authenticate
    console.log('🔐 Please enter test user credentials:');
    console.log('   Using Alice (a@test.com) by default...\n');
    
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'a@test.com',
      password: '123456'
    });
    
    if (authError) throw authError;
    console.log('✅ Authenticated successfully\n');
    
    // 2. Get user's groups
    console.log('📋 Fetching user groups...');
    const { data: memberships } = await supabase
      .from('group_members')
      .select('group_id, groups(*)')
      .eq('user_id', authData.user.id);
      
    if (!memberships || memberships.length === 0) {
      console.error('❌ No groups found for user');
      return;
    }
    
    console.log(`Found ${memberships.length} groups:`);
    memberships.forEach((m, i) => {
      console.log(`  ${i + 1}. ${m.groups.name}`);
    });
    console.log();
    
    // Use the first group or CS101
    const targetGroup = memberships.find(m => m.groups.name.includes('CS101')) || memberships[0];
    const group = targetGroup.groups;
    console.log(`🎯 Using group: ${group.name}\n`);
    
    // 3. Get documents in the group
    console.log('📄 Fetching documents...');
    const { data: documents, error: docError } = await supabase
      .from('documents')
      .select('*')
      .eq('group_id', group.id)
      .not('filename', 'like', '%Study Guide AI%')
      .order('created_at', { ascending: false });
      
    if (docError) throw docError;
    
    if (!documents || documents.length === 0) {
      console.error('❌ No documents found in group');
      return;
    }
    
    console.log(`Found ${documents.length} documents:\n`);
    
    // 4. Check each document
    for (const doc of documents.slice(0, 3)) { // Check first 3 documents
      console.log(`📄 Document: ${doc.filename}`);
      console.log(`   ID: ${doc.id}`);
      console.log(`   URL: ${doc.file_url}`);
      console.log(`   Size: ${doc.file_size} bytes`);
      
      // Try to fetch content
      console.log('   🔍 Attempting to fetch content...');
      
      try {
        // Extract file path from URL
        const urlParts = doc.file_url.split('/');
        const filePath = urlParts.slice(-2).join('/');
        console.log(`   📁 Storage path: ${filePath}`);
        
        // Try to download
        const { data: fileData, error: downloadError } = await supabase.storage
          .from('documents')
          .download(filePath);
          
        if (downloadError) {
          console.error(`   ❌ Download error: ${downloadError.message}`);
        } else if (!fileData) {
          console.error('   ❌ No file data returned');
        } else {
          const text = await fileData.text();
          console.log(`   ✅ Content retrieved! Length: ${text.length} characters`);
          console.log(`   📝 Preview: "${text.substring(0, 100)}..."`);
          
          // Check if it's actually text
          if (text.length === 0) {
            console.log('   ⚠️  File is empty!');
          } else if (text.includes('�')) {
            console.log('   ⚠️  File contains binary data (not plain text)');
          }
        }
      } catch (error) {
        console.error(`   ❌ Error fetching content: ${error.message}`);
      }
      
      console.log();
    }
    
    // 5. Test the actual functions
    console.log('🧪 Testing the actual generateStudyGuide function...\n');
    
    try {
      const { getDocumentContent } = await import('../src/services/documents.ts');
      const { generateStudyGuide } = await import('../src/services/rag-langchain.ts');
      
      // Test getDocumentContent with first document
      if (documents.length > 0) {
        const testDoc = documents[0];
        console.log(`📄 Testing getDocumentContent with: ${testDoc.filename}`);
        
        const content = await getDocumentContent(testDoc.file_url);
        if (content) {
          console.log(`✅ getDocumentContent worked! Retrieved ${content.length} characters`);
        } else {
          console.log('❌ getDocumentContent returned null');
        }
        console.log();
        
        // Test generateStudyGuide
        console.log('🤖 Testing generateStudyGuide...');
        const selectedIds = documents.slice(0, 2).map(d => d.id);
        console.log(`   Using document IDs: ${selectedIds.join(', ')}`);
        
        const studyGuide = await generateStudyGuide(group.id, selectedIds);
        
        if (studyGuide.includes('Study Guide Not Available')) {
          console.log('❌ Study guide generation failed');
          console.log('   Error type: "Study Guide Not Available"');
          
          // Show the specific error message
          const lines = studyGuide.split('\n').slice(0, 10);
          console.log('\n   Error details:');
          lines.forEach(line => console.log(`   ${line}`));
        } else if (studyGuide.includes('being processed')) {
          console.log('⏳ Documents are being processed');
        } else {
          console.log('✅ Study guide generated successfully!');
          console.log(`   Length: ${studyGuide.length} characters`);
        }
      }
      
    } catch (error) {
      console.error('❌ Error testing functions:', error.message);
    }
    
    console.log('\n🔍 DIAGNOSTIC SUMMARY:');
    console.log('====================');
    console.log('1. Check if files exist in Supabase storage');
    console.log('2. Verify file URLs are correct');
    console.log('3. Ensure files are plain text (not binary)');
    console.log('4. Check if embedding generation is failing');
    console.log('5. Verify Pinecone connectivity\n');
    
  } catch (error) {
    console.error('❌ Debug script failed:', error);
  }
  
  process.exit(0);
}

// Run the debug script
debugStudyGuideIssue().catch(console.error); 