#!/usr/bin/env node

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function cleanupEmptyPhotos() {
  console.log('Cleaning up empty photo files...\n');

  try {
    // Sign in with test user
    const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
      email: 'b@test.com',
      password: '123456'
    });
    
    if (signInError) {
      console.error('Sign in failed:', signInError);
      return;
    }
    
    const user = authData.user;
    console.log(`Authenticated as: ${user.email}`);

    // List all files for the user
    console.log('\nChecking for empty files...');
    const { data: files, error: listError } = await supabase.storage
      .from('media')
      .list(user.id);
    
    if (listError) {
      console.error('Error listing files:', listError);
      return;
    }

    if (!files || files.length === 0) {
      console.log('No files found');
      return;
    }

    console.log(`Found ${files.length} files to check`);
    
    const emptyFiles = [];
    for (const file of files) {
      const filePath = `${user.id}/${file.name}`;
      const { data: fileData } = await supabase.storage
        .from('media')
        .download(filePath);
      
      if (fileData && fileData.size === 0) {
        emptyFiles.push({ name: file.name, path: filePath });
      }
    }
    
    if (emptyFiles.length === 0) {
      console.log('No empty files found');
      return;
    }

    console.log(`\nFound ${emptyFiles.length} empty files to delete:`);
    emptyFiles.forEach(f => console.log(`  - ${f.name}`));

    // Delete empty files
    console.log('\nDeleting empty files...');
    for (const file of emptyFiles) {
      const { error: deleteError } = await supabase.storage
        .from('media')
        .remove([file.path]);
      
      if (deleteError) {
        console.error(`Failed to delete ${file.name}:`, deleteError);
      } else {
        console.log(`✓ Deleted ${file.name}`);
      }
    }

    console.log('\nCleanup complete!');

  } catch (error) {
    console.error('Cleanup failed:', error);
  }
}

cleanupEmptyPhotos(); 