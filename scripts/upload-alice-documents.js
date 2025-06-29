#!/usr/bin/env node

/**
 * Upload only Alice's documents with extensive debugging
 * This script focuses on reliability and debugging
 */

console.log('=== Starting Alice Document Upload Script ===');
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
  console.log(`✅ Found ${envVar}: ${process.env[envVar].substring(0, 20)}...`);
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

// Alice's info
const ALICE_EMAIL = 'a@test.com';
const ALICE_PASSWORD = '123456';
const ALICE_ID = 'f83cbd99-d095-49d0-8648-4c7f94150256';

// Group mappings for Alice's documents
const GROUP_MAPPINGS = {
  'Alice_CS101_notes.txt': {
    groupId: 'cb9db482-e0eb-47d0-af4c-3ee9ee78c59e',
    groupName: 'CS 101 - Intro to Programming'
  },
  'Alice_MATH201_notes.txt': {
    groupId: '39fabfbc-c8ef-4de0-bdc9-667251eafc0f',
    groupName: 'MATH 201 - Calculus II'
  },
  'Alice_BIO150_notes.txt': {
    groupId: '515c5688-5838-498a-a157-90ca1bb82779',
    groupName: 'BIO 150 - Cell Biology'
  },
  'Alice_WorldHistory201_notes.txt': {
    groupId: '41cbdecc-ba16-41bc-95d6-7c883b5a58b5',
    groupName: 'HIST 201 - American History'
  }
};

async function uploadSingleDocument(filename, content) {
  console.log(`\n📄 Processing: ${filename}`);
  console.log(`   Size: ${content.length} characters`);
  
  const mapping = GROUP_MAPPINGS[filename];
  if (!mapping) {
    console.log(`   ⚠️  No group mapping found, skipping`);
    return false;
  }
  
  console.log(`   Group: ${mapping.groupName}`);
  
  try {
    // Step 1: Generate storage path
    const timestamp = Date.now();
    const storagePath = `${mapping.groupId}/${ALICE_ID}/${timestamp}_${filename}`;
    console.log(`   Storage path: ${storagePath}`);
    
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
    
    console.log(`   Public URL: ${publicUrl.substring(0, 80)}...`);
    
    // Step 5: Find existing document record
    console.log('   Looking for existing database record...');
    const { data: existingDoc, error: findError } = await supabase
      .from('documents')
      .select('id')
      .eq('filename', filename)
      .eq('group_id', mapping.groupId)
      .eq('uploaded_by', ALICE_ID)
      .single();
    
    if (findError && findError.code !== 'PGRST116') {
      console.error('   ❌ Error finding document:', findError);
      return false;
    }
    
    if (existingDoc) {
      console.log(`   Found existing record: ${existingDoc.id}`);
      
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
          uploaded_by: ALICE_ID,
          description: `${filename} - Alice's notes`
        })
        .select()
        .single();
      
      if (createError) {
        console.error('   ❌ Failed to create document:', createError);
        // Try to clean up storage
        await supabase.storage.from('documents').remove([storagePath]);
        return false;
      }
      
      console.log(`   ✅ Created document record: ${newDoc.id}`);
      
      // Create message about upload
      const { error: msgError } = await supabase
        .from('messages')
        .insert({
          text_content: `Uploaded: ${filename}`,
          content_type: 'document',
          group_id: mapping.groupId,
          sender_id: ALICE_ID,
          document_id: newDoc.id
        });
      
      if (msgError) {
        console.log('   ⚠️  Message creation failed:', msgError.message);
      } else {
        console.log('   ✅ Created upload message');
      }
    }
    
    return true;
    
  } catch (error) {
    console.error(`   ❌ Unexpected error:`, error.message);
    return false;
  }
}

async function main() {
  console.log('\n🔐 Authenticating as Alice...');
  
  // Sign in as Alice
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: ALICE_EMAIL,
    password: ALICE_PASSWORD
  });
  
  if (authError) {
    console.error('❌ Authentication failed:', authError.message);
    console.log('\nMake sure Alice exists with email a@test.com and password 123456');
    return;
  }
  
  console.log('✅ Authenticated successfully');
  console.log(`   User ID: ${authData.user.id}`);
  
  // Verify it matches expected ID
  if (authData.user.id !== ALICE_ID) {
    console.warn(`⚠️  Warning: User ID mismatch!`);
    console.warn(`   Expected: ${ALICE_ID}`);
    console.warn(`   Actual: ${authData.user.id}`);
  }
  
  // Read documents directory
  const documentsDir = path.join(process.cwd(), 'documents');
  console.log(`\n📁 Documents directory: ${documentsDir}`);
  
  try {
    const files = await fs.readdir(documentsDir);
    console.log(`   Found ${files.length} total files`);
    
    // Filter for Alice's files
    const aliceFiles = files.filter(f => f.startsWith('Alice_') && f.endsWith('.txt'));
    console.log(`   Found ${aliceFiles.length} Alice files:`, aliceFiles);
    
    if (aliceFiles.length === 0) {
      console.log('❌ No Alice files found!');
      return;
    }
    
    // Process each file
    let successCount = 0;
    for (const filename of aliceFiles) {
      try {
        const filePath = path.join(documentsDir, filename);
        console.log(`\n📖 Reading: ${filePath}`);
        
        const content = await fs.readFile(filePath, 'utf-8');
        console.log(`   Read ${content.length} characters`);
        
        const success = await uploadSingleDocument(filename, content);
        if (success) successCount++;
        
        // Small delay between uploads
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.error(`❌ Failed to process ${filename}:`, error.message);
      }
    }
    
    console.log('\n' + '='.repeat(50));
    console.log(`📊 Upload Summary:`);
    console.log(`   ✅ Successful: ${successCount}/${aliceFiles.length} files`);
    console.log(`   ❌ Failed: ${aliceFiles.length - successCount} files`);
    console.log('='.repeat(50));
    
  } catch (error) {
    console.error('❌ Failed to read documents directory:', error.message);
  } finally {
    // Sign out
    console.log('\n👋 Signing out...');
    await supabase.auth.signOut();
    console.log('✅ Done!');
  }
}

// Run with error handling
main().catch(error => {
  console.error('\n💥 Fatal error:', error);
  process.exit(1);
}); 