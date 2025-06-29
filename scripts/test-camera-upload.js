#!/usr/bin/env node

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function testCameraUpload() {
  console.log('Testing camera upload functionality...\n');

  try {
    // Sign in with test user
    console.log('Signing in as b@test.com...');
    const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
      email: 'b@test.com',
      password: '123456'
    });
    
    if (signInError) {
      console.error('Sign in failed:', signInError);
      return;
    }
    
    const user = authData.user;
    console.log(`Authenticated as: ${user.email} (${user.id})`);

    // Test 1: Check media bucket exists
    console.log('\n1. Checking media bucket...');
    const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
    if (bucketsError) {
      console.error('Error listing buckets:', bucketsError);
      // Continue anyway, bucket might exist even if we can't list
    } else {
      const mediaBucket = buckets?.find(b => b.name === 'media');
      if (mediaBucket) {
        console.log('✓ Media bucket found:', mediaBucket.name, mediaBucket.public ? '(public)' : '(private)');
      } else {
        console.log('Media bucket not found in list, but might still exist');
      }
    }

    // Test 2: List recent uploads
    console.log('\n2. Listing recent uploads...');
    const { data: files, error: listError } = await supabase.storage
      .from('media')
      .list(user.id, {
        limit: 5,
        sortBy: { column: 'name', order: 'desc' }
      });

    if (listError) {
      console.error('Error listing files:', listError);
    } else {
      console.log(`Found ${files?.length || 0} recent files:`);
      files?.forEach(file => {
        console.log(`  - ${file.name} (${file.metadata?.size || 0} bytes)`);
      });
    }

    // Test 3: Check a specific file if any exist
    if (files && files.length > 0) {
      const testFile = files[0];
      const filePath = `${user.id}/${testFile.name}`;
      
      console.log(`\n3. Checking file: ${filePath}`);
      
      // Get public URL
      const { data: urlData } = supabase.storage
        .from('media')
        .getPublicUrl(filePath);
      
      console.log('Public URL:', urlData.publicUrl);
      
      // Try to download to verify it's not empty
      const { data: downloadData, error: downloadError } = await supabase.storage
        .from('media')
        .download(filePath);
      
      if (downloadError) {
        console.error('Error downloading file:', downloadError);
      } else {
        console.log(`File size: ${downloadData.size} bytes`);
        console.log(`File type: ${downloadData.type}`);
        
        if (downloadData.size === 0) {
          console.warn('⚠️  WARNING: File is 0 bytes!');
        } else {
          console.log('✓ File has content');
        }
      }
    }

    // Test 4: Find 0-byte files
    console.log('\n4. Checking for 0-byte files...');
    const { data: allFiles, error: allError } = await supabase.storage
      .from('media')
      .list(user.id);
    
    if (!allError && allFiles) {
      const emptyFiles = [];
      for (const file of allFiles) {
        const { data: fileData } = await supabase.storage
          .from('media')
          .download(`${user.id}/${file.name}`);
        
        if (fileData && fileData.size === 0) {
          emptyFiles.push(file.name);
        }
      }
      
      if (emptyFiles.length > 0) {
        console.log(`Found ${emptyFiles.length} empty files:`);
        emptyFiles.forEach(f => console.log(`  - ${f}`));
      } else {
        console.log('No empty files found');
      }
    }

  } catch (error) {
    console.error('Test failed:', error);
  }
}

testCameraUpload(); 