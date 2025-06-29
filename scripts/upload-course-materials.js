#!/usr/bin/env node

/**
 * Upload course material documents and assign them to users
 * These are the general course documents without specific user names
 */

console.log('=== Starting Course Materials Upload ===');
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
  Alice: {
    email: 'a@test.com',
    password: '123456',
    id: 'f83cbd99-d095-49d0-8648-4c7f94150256'
  },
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

// Document assignments with group mappings
const DOCUMENT_ASSIGNMENTS = [
  // Alice's course materials
  {
    filename: 'CS101_Variables_Complete.txt',
    user: 'Alice',
    groupId: 'cb9db482-e0eb-47d0-af4c-3ee9ee78c59e',
    groupName: 'CS 101 - Intro to Programming'
  },
  {
    filename: 'PHYS101_Newton_Laws.txt',
    user: 'Alice',
    groupId: '63fe125c-f4f7-4f04-abfe-76c87107c82f',
    groupName: 'PHYS 101 - Physics I'
  },
  {
    filename: 'STAT200_Probability_Distributions.txt',
    user: 'Alice',
    groupId: 'de1d76c9-e5a4-4527-8e96-b3bca2f00f5e',
    groupName: 'STAT 200 - Statistics'
  },
  
  // Bob's course materials
  {
    filename: 'CS102_Data_Structures.txt',
    user: 'Bob',
    groupId: 'd6884790-44c5-4718-bd3d-b24718a288a2',
    groupName: 'CS 102 - Data Structures'
  },
  {
    filename: 'HIST201_American_Revolution.txt',
    user: 'Bob',
    groupId: '41cbdecc-ba16-41bc-95d6-7c883b5a58b5',
    groupName: 'HIST 201 - American History'
  },
  
  // Charlie's course materials
  {
    filename: 'MATH220_Integration_Complete.txt',
    user: 'Charlie',
    groupId: '57398c6a-3274-4977-a9cf-aecf19f9378c',
    groupName: 'MATH 220 - Calculus III'
  },
  {
    filename: 'ENG102_Essay_Writing.txt',
    user: 'Charlie',
    groupId: '05c3189a-2484-45dd-afd6-ef869bdb1763',
    groupName: 'ENG 102 - English Composition'
  },
  
  // Diana's course materials
  {
    filename: 'BIO150_Cell_Division_Complete.txt',
    user: 'Diana',
    groupId: '515c5688-5838-498a-a157-90ca1bb82779',
    groupName: 'BIO 150 - Cell Biology'
  },
  {
    filename: 'PSYC100_Memory_Learning.txt',
    user: 'Diana',
    groupId: '1bef2834-410b-4148-ada2-2d33f20659fe',
    groupName: 'PSYC 100 - Intro to Psychology'
  },
  
  // Eve's course materials
  {
    filename: 'CHEM200_Chemical_Bonding.txt',
    user: 'Eve',
    groupId: 'bdcca5f7-7070-430b-92f9-d2f340ed8417',
    groupName: 'CHEM 200 - Chemistry II'
  },
  {
    filename: 'ECON101_Supply_Demand.txt',
    user: 'Eve',
    groupId: '1ae128f2-d2cf-499d-a942-e526926183a9',
    groupName: 'ECON 101 - Microeconomics'
  }
];

async function uploadDocument(assignment, content, userInfo) {
  const { filename, user, groupId, groupName } = assignment;
  
  console.log(`\n📄 Processing: ${filename}`);
  console.log(`   Assigned to: ${user}`);
  console.log(`   Group: ${groupName}`);
  console.log(`   Size: ${content.length} characters`);
  
  try {
    // Step 1: Generate storage path
    const timestamp = Date.now();
    const storagePath = `${groupId}/${userInfo.id}/${timestamp}_${filename}`;
    console.log(`   Storage path: .../${groupId.substring(0, 8)}.../${timestamp}_${filename}`);
    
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
    
    // Step 5: Check for existing document
    console.log('   Checking for existing database record...');
    const { data: existingDoc, error: findError } = await supabase
      .from('documents')
      .select('id')
      .eq('filename', filename)
      .eq('group_id', groupId)
      .single();
    
    if (findError && findError.code !== 'PGRST116') {
      console.error('   ❌ Error finding document:', findError);
      return false;
    }
    
    if (existingDoc) {
      console.log(`   Found existing record, updating...`);
      
      // Update the existing record
      const { error: updateError } = await supabase
        .from('documents')
        .update({ 
          file_url: publicUrl,
          file_size: fileData.byteLength,
          uploaded_by: userInfo.id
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
          group_id: groupId,
          uploaded_by: userInfo.id,
          description: `${filename} - Course material uploaded by ${user}`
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
      
      // Create message about upload
      const { error: msgError } = await supabase
        .from('messages')
        .insert({
          text_content: `Shared course material: ${filename}`,
          content_type: 'document',
          group_id: groupId,
          sender_id: userInfo.id,
          document_id: newDoc.id
        });
      
      if (msgError) {
        console.log('   ⚠️  Message creation failed (non-critical)');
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
  console.log('\n🚀 Starting course materials upload\n');
  
  const results = {
    total: 0,
    success: 0,
    byUser: {}
  };
  
  // Group documents by user
  const documentsByUser = {};
  for (const assignment of DOCUMENT_ASSIGNMENTS) {
    if (!documentsByUser[assignment.user]) {
      documentsByUser[assignment.user] = [];
    }
    documentsByUser[assignment.user].push(assignment);
  }
  
  // Process each user's documents
  for (const [userName, assignments] of Object.entries(documentsByUser)) {
    console.log(`\n${'='.repeat(50)}`);
    console.log(`👤 Processing ${userName}'s course materials`);
    console.log('='.repeat(50));
    
    const userInfo = USERS[userName];
    
    // Sign in as the user
    console.log(`🔐 Authenticating as ${userName}...`);
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: userInfo.email,
      password: userInfo.password
    });
    
    if (authError) {
      console.error(`❌ Authentication failed for ${userName}:`, authError.message);
      results.byUser[userName] = { success: 0, total: assignments.length };
      results.total += assignments.length;
      continue;
    }
    
    console.log('✅ Authenticated successfully');
    console.log(`📦 ${assignments.length} documents to upload`);
    
    // Process each document
    let userSuccess = 0;
    for (const assignment of assignments) {
      try {
        const filePath = path.join(process.cwd(), 'documents', assignment.filename);
        
        // Check if file exists
        try {
          await fs.access(filePath);
        } catch {
          console.error(`\n❌ File not found: ${assignment.filename}`);
          continue;
        }
        
        const content = await fs.readFile(filePath, 'utf-8');
        const success = await uploadDocument(assignment, content, userInfo);
        
        if (success) userSuccess++;
        results.total++;
        
        // Small delay between uploads
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.error(`❌ Failed to process ${assignment.filename}:`, error.message);
        results.total++;
      }
    }
    
    results.success += userSuccess;
    results.byUser[userName] = { success: userSuccess, total: assignments.length };
    
    console.log(`\n📊 ${userName}'s Summary: ${userSuccess}/${assignments.length} successful`);
    
    // Sign out before next user
    await supabase.auth.signOut();
    
    // Delay between users
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Final summary
  console.log('\n' + '='.repeat(60));
  console.log('🎯 FINAL SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total documents processed: ${results.total}`);
  console.log(`✅ Successful uploads: ${results.success}`);
  console.log(`❌ Failed uploads: ${results.total - results.success}`);
  console.log(`Success rate: ${results.total > 0 ? Math.round((results.success / results.total) * 100) : 0}%`);
  
  console.log('\n📊 By User:');
  for (const [user, stats] of Object.entries(results.byUser)) {
    console.log(`   ${user}: ${stats.success}/${stats.total}`);
  }
  
  console.log('='.repeat(60));
  console.log('\n✨ Course materials upload complete!');
  console.log('\n🎓 All test documents should now be available in the app!');
}

// Run with error handling
main().catch(error => {
  console.error('\n💥 Fatal error:', error);
  process.exit(1);
}); 