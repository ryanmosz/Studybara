#!/usr/bin/env node

/**
 * Quick upload script for all documents in /documents folder
 * Maps documents to appropriate users and groups based on filenames
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

// User mapping
const userMap = {
  'Alice': 'f83cbd99-d095-49d0-8648-4c7f94150256',
  'Bob': 'ac351e46-b2ba-4888-a656-a99f9896c49d',
  'Charlie': 'e37f22db-e663-4289-89eb-94d1f3eabb80',
  'Diana': 'd0a84b11-e16e-477d-a416-c4df9de14575',
  'Eve': '5c23efe7-70bb-4920-a951-773c94d3a6c8'
};

// Group mapping based on course codes
const groupMap = {
  'CS101': 'cb9db482-e0eb-47d0-af4c-3ee9ee78c59e',
  'CS102': 'd6884790-44c5-4718-bd3d-b24718a288a2',
  'MATH201': '39fabfbc-c8ef-4de0-bdc9-667251eafc0f',
  'MATH220': '57398c6a-3274-4977-a9cf-aecf19f9378c',
  'BIO150': '515c5688-5838-498a-a157-90ca1bb82779',
  'HIST201': '41cbdecc-ba16-41bc-95d6-7c883b5a58b5',
  'WorldHistory201': '41cbdecc-ba16-41bc-95d6-7c883b5a58b5', // Maps to HIST 201
  'STAT200': 'de1d76c9-e5a4-4527-8e96-b3bca2f00f5e',
  'ENG102': '05c3189a-2484-45dd-afd6-ef869bdb1763',
  'PSYC100': '1bef2834-410b-4148-ada2-2d33f20659fe',
  'ECON101': '1ae128f2-d2cf-499d-a942-e526926183a9',
  'PHYS101': '63fe125c-f4f7-4f04-abfe-76c87107c82f',
  'CHEM200': 'bdcca5f7-7070-430b-92f9-d2f340ed8417'
};

async function determineUserAndGroup(filename) {
  // Extract user from filename
  let userId = null;
  let userName = null;
  for (const [name, id] of Object.entries(userMap)) {
    if (filename.includes(name)) {
      userId = id;
      userName = name;
      break;
    }
  }

  // If no user found in filename, use Alice as default
  if (!userId) {
    userId = userMap['Alice'];
    userName = 'Alice';
  }

  // Extract group from filename
  let groupId = null;
  let courseName = null;
  for (const [course, id] of Object.entries(groupMap)) {
    if (filename.includes(course)) {
      groupId = id;
      courseName = course;
      break;
    }
  }

  return { userId, userName, groupId, courseName };
}

async function uploadDocument(filePath, filename) {
  try {
    // Read file content
    const content = await fs.readFile(filePath, 'utf8');
    
    // Determine user and group
    const { userId, userName, groupId, courseName } = await determineUserAndGroup(filename);
    
    if (!groupId) {
      console.log(`⚠️  Skipping ${filename} - no matching group found`);
      return false;
    }

    // Sign in as the uploading user
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: userName.toLowerCase() + '@test.com',
      password: '123456'
    });

    if (authError) {
      console.error(`❌ Auth error for ${userName}:`, authError.message);
      return false;
    }

    // Generate storage path
    const timestamp = Date.now();
    const storagePath = `${groupId}/${userId}/${timestamp}_${filename}`;

    // Upload to storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(storagePath, content, {
        contentType: 'text/plain',
        upsert: false
      });

    if (uploadError) {
      console.error(`❌ Upload error for ${filename}:`, uploadError.message);
      await supabase.auth.signOut();
      return false;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('documents')
      .getPublicUrl(storagePath);

    // Create document record
    const { data: docData, error: docError } = await supabase
      .from('documents')
      .insert({
        filename: filename,
        file_url: publicUrl,
        file_type: 'text/plain',
        file_size: Buffer.byteLength(content, 'utf8'),
        group_id: groupId,
        uploaded_by: userId
      })
      .select()
      .single();

    if (docError) {
      console.error(`❌ Database error for ${filename}:`, docError.message);
      await supabase.auth.signOut();
      return false;
    }

    // Create a message about the upload
    const { error: msgError } = await supabase
      .from('messages')
      .insert({
        content: `Uploaded document: ${filename}`,
        message_type: 'document',
        group_id: groupId,
        sender_id: userId,
        document_id: docData.id
      });

    if (msgError) {
      console.error(`⚠️  Message creation failed for ${filename}:`, msgError.message);
    }

    // Sign out
    await supabase.auth.signOut();

    console.log(`✅ ${filename} -> ${userName} in ${courseName}`);
    return true;

  } catch (error) {
    console.error(`❌ Error processing ${filename}:`, error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Starting document upload...\n');

  try {
    // Read all files from documents directory
    const documentsDir = path.join(process.cwd(), 'documents');
    const files = await fs.readdir(documentsDir);
    const textFiles = files.filter(f => f.endsWith('.txt'));

    console.log(`📄 Found ${textFiles.length} documents to upload\n`);

    let successful = 0;
    let failed = 0;

    // Process files sequentially to avoid auth conflicts
    for (const file of textFiles) {
      const filePath = path.join(documentsDir, file);
      const success = await uploadDocument(filePath, file);
      
      if (success) {
        successful++;
      } else {
        failed++;
      }

      // Small delay between uploads
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 Upload Summary:');
    console.log(`✅ Successful: ${successful} documents`);
    console.log(`❌ Failed: ${failed} documents`);
    console.log('='.repeat(50));

    // Also ensure users are members of their groups
    console.log('\n🔗 Ensuring group memberships...');
    
    // Sign in as admin (Alice)
    await supabase.auth.signInWithPassword({
      email: 'a@test.com',
      password: '123456'
    });

    // Get unique user-group pairs from documents
    const memberships = new Set();
    for (const file of textFiles) {
      const { userId, groupId } = await determineUserAndGroup(file);
      if (userId && groupId) {
        memberships.add(`${userId},${groupId}`);
      }
    }

    // Add memberships
    for (const membership of memberships) {
      const [userId, groupId] = membership.split(',');
      await supabase
        .from('group_members')
        .upsert({ user_id: userId, group_id: groupId })
        .select();
    }

    await supabase.auth.signOut();
    console.log('✅ Group memberships updated');
    
    console.log('\n🎉 Document upload complete!');

  } catch (error) {
    console.error('Fatal error:', error);
  }
}

// Run the script
main(); 