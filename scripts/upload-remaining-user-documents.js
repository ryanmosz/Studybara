#!/usr/bin/env node

/**
 * Upload remaining user documents (Bob, Charlie, Diana, Eve) with debugging
 * Based on successful Alice script
 */

console.log('=== Starting Remaining User Documents Upload ===');
console.log('Time:', new Date().toISOString());

// Load environment variables
try {
  require('dotenv').config({ path: '.env.local' });
  console.log('✅ Environment variables loaded');
} catch (error) {
  console.error('❌ Failed to load .env.local:', error.message);
  process.exit(1);
}

// Check required environment variables
const requiredEnvVars = ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

// Import required modules
let supabase, fs, path;

try {
  const { createClient } = require('@supabase/supabase-js');
  fs = require('fs').promises;
  path = require('path');
  
  // Initialize Supabase client
  supabase = createClient(
    process.env.EXPO_PUBLIC_SUPABASE_URL,
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
  );
  
  console.log('✅ Supabase client initialized');
} catch (error) {
  console.error('❌ Failed to initialize:', error.message);
  process.exit(1);
}

// User configurations
const USERS = {
  Bob: {
    email: 'b@test.com',
    password: '123456',
    id: 'ac351e46-b2ba-4888-a656-a99f9896c49d'
  },
  Charlie: {
    email: 'c@test.com',
    password: '123456',
    id: 'e37f22db-e663-4289-89eb-94d1f3eabb80'
  },
  Diana: {
    email: 'd@test.com',
    password: '123456',
    id: 'd0a84b11-e16e-477d-a416-c4df9de14575'
  },
  Eve: {
    email: 'e@test.com',
    password: '123456',
    id: '5c23efe7-70bb-4920-a951-773c94d3a6c8'
  }
};

// Group mappings for all courses
const GROUP_MAPPINGS = {
  'CS101': {
    groupId: 'cb9db482-e0eb-47d0-af4c-3ee9ee78c59e',
    groupName: 'CS 101 - Intro to Programming'
  },
  'MATH201': {
    groupId: '39fabfbc-c8ef-4de0-bdc9-667251eafc0f',
    groupName: 'MATH 201 - Calculus II'
  },
  'BIO150': {
    groupId: '515c5688-5838-498a-a157-90ca1bb82779',
    groupName: 'BIO 150 - Cell Biology'
  },
  'WorldHistory201': {
    groupId: '41cbdecc-ba16-41bc-95d6-7c883b5a58b5',
    groupName: 'HIST 201 - American History'
  }
};

function getGroupMapping(filename) {
  // Extract course from filename (e.g., Bob_CS101_notes.txt -> CS101)
  for (const course of Object.keys(GROUP_MAPPINGS)) {
    if (filename.includes(course)) {
      return GROUP_MAPPINGS[course];
    }
  }
  return null;
}

async function uploadSingleDocument(filename, content, userInfo, userName) {
  console.log(`\n📄 Processing: ${filename}`);
  console.log(`   User: ${userName}`);
  console.log(`   Size: ${content.length} characters`);
  
  const mapping = getGroupMapping(filename);
  if (!mapping) {
    console.log(`   ⚠️  No group mapping found, skipping`);
    return false;
  }
  
  console.log(`   Group: ${mapping.groupName}`);
  
  try {
    // Step 1: Generate storage path
    const timestamp = Date.now();
    const storagePath = `${mapping.groupId}/${userInfo.id}/${timestamp}_${filename}`;
    console.log(`   Storage path: .../${mapping.groupId.substring(0, 8)}.../${timestamp}_${filename}`);
    
    // Step 2: Convert text to Uint8Array
    const encoder = new TextEncoder();
    const fileData = encoder.encode(content);
    console.log(`   Encoded size: ${fileData.byteLength} bytes`);
    
    // Step 3: Upload to storage
    console.log('   Uploading to storage...');
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(storagePath, fileData, {
        contentType: 'text/plain',
        upsert: false
      });
    
    if (uploadError) {
      console.error(`   ❌ Storage upload failed:`, uploadError);
      return false;
    }
    
    console.log('   ✅ Storage upload successful');
    
    // Step 4: Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('documents')
      .getPublicUrl(storagePath);
    
    // Step 5: Find existing document record
    console.log('   Checking for existing database record...');
    const { data: existingDoc, error: findError } = await supabase
      .from('documents')
      .select('id')
      .eq('filename', filename)
      .eq('group_id', mapping.groupId)
      .eq('uploaded_by', userInfo.id)
      .single();
    
    if (findError && findError.code !== 'PGRST116') {
      console.error('   ❌ Error finding document:', findError);
      return false;
    }
    
    if (existingDoc) {
      console.log(`   Found existing record, updating...`);
      
      // Update the file_url
      const { error: updateError } = await supabase
        .from('documents')
        .update({ 
          file_url: publicUrl,
          file_size: fileData.byteLength 
        })
        .eq('id', existingDoc.id);
      
      if (updateError) {
        console.error('   ❌ Failed to update document:', updateError);
        return false;
      }
      
      console.log('   ✅ Updated existing document record');
    } else {
      console.log('   Creating new document record...');
      
      // Create new document record
      const { data: newDoc, error: createError } = await supabase
        .from('documents')
        .insert({
          filename: filename,
          file_url: publicUrl,
          file_size: fileData.byteLength,
          group_id: mapping.groupId,
          uploaded_by: userInfo.id,
          description: `${filename} - ${userName}'s notes`
        })
        .select()
        .single();
      
      if (createError) {
        console.error('   ❌ Failed to create document:', createError);
        // Try to clean up storage
        await supabase.storage.from('documents').remove([storagePath]);
        return false;
      }
      
      console.log(`   ✅ Created document record`);
      
      // Create message about upload (optional)
      const { error: msgError } = await supabase
        .from('messages')
        .insert({
          text_content: `Uploaded: ${filename}`,
          content_type: 'document',
          group_id: mapping.groupId,
          sender_id: userInfo.id,
          document_id: newDoc.id
        });
      
      if (msgError) {
        console.log('   ⚠️  Message creation failed (non-critical)');
      }
    }
    
    return true;
    
  } catch (error) {
    console.error(`   ❌ Unexpected error:`, error.message);
    return false;
  }
}

async function processUserDocuments(userName, userInfo) {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`👤 Processing ${userName}'s documents`);
  console.log('='.repeat(50));
  
  // Sign in as the user
  console.log(`🔐 Authenticating as ${userName}...`);
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: userInfo.email,
    password: userInfo.password
  });
  
  if (authError) {
    console.error(`❌ Authentication failed for ${userName}:`, authError.message);
    return { success: 0, total: 0 };
  }
  
  console.log('✅ Authenticated successfully');
  
  // Read documents directory
  const documentsDir = path.join(process.cwd(), 'documents');
  
  try {
    const files = await fs.readdir(documentsDir);
    
    // Filter for this user's files
    const userFiles = files.filter(f => f.startsWith(`${userName}_`) && f.endsWith('.txt'));
    console.log(`📁 Found ${userFiles.length} files for ${userName}:`, userFiles);
    
    if (userFiles.length === 0) {
      console.log(`⚠️  No files found for ${userName}`);
      return { success: 0, total: 0 };
    }
    
    // Process each file
    let successCount = 0;
    for (const filename of userFiles) {
      try {
        const filePath = path.join(documentsDir, filename);
        const content = await fs.readFile(filePath, 'utf-8');
        
        const success = await uploadSingleDocument(filename, content, userInfo, userName);
        if (success) successCount++;
        
        // Small delay between uploads
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.error(`❌ Failed to process ${filename}:`, error.message);
      }
    }
    
    console.log(`\n📊 ${userName}'s Summary: ${successCount}/${userFiles.length} successful`);
    
    return { success: successCount, total: userFiles.length };
    
  } catch (error) {
    console.error(`❌ Failed to read documents for ${userName}:`, error.message);
    return { success: 0, total: 0 };
  } finally {
    // Sign out
    await supabase.auth.signOut();
  }
}

async function main() {
  console.log('\n🚀 Starting upload for Bob, Charlie, Diana, and Eve\n');
  
  const results = {
    total: 0,
    success: 0
  };
  
  // Process each user sequentially
  for (const [userName, userInfo] of Object.entries(USERS)) {
    const userResult = await processUserDocuments(userName, userInfo);
    results.total += userResult.total;
    results.success += userResult.success;
    
    // Delay between users
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Final summary
  console.log('\n' + '='.repeat(60));
  console.log('🎯 FINAL SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total files processed: ${results.total}`);
  console.log(`✅ Successful uploads: ${results.success}`);
  console.log(`❌ Failed uploads: ${results.total - results.success}`);
  console.log(`Success rate: ${results.total > 0 ? Math.round((results.success / results.total) * 100) : 0}%`);
  console.log('='.repeat(60));
  
  console.log('\n✨ Upload process complete!');
}

// Run with error handling
main().catch(error => {
  console.error('\n💥 Fatal error:', error);
  process.exit(1);
}); 