#!/usr/bin/env node

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function testManualUpload() {
  console.log('Testing manual photo upload...\n');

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

    // Test with a local image file
    const testImagePath = path.join(__dirname, '../assets/icon.png');
    
    if (!fs.existsSync(testImagePath)) {
      console.error('Test image not found at:', testImagePath);
      return;
    }

    console.log('\nReading test image...');
    const imageBuffer = fs.readFileSync(testImagePath);
    console.log('Image size:', imageBuffer.length, 'bytes');

    // Convert to blob
    const blob = new Blob([imageBuffer], { type: 'image/png' });
    console.log('Blob created, size:', blob.size);

    // Upload to Supabase
    const fileName = `${user.id}/${Date.now()}-test-photo.png`;
    console.log('\nUploading to:', fileName);

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('media')
      .upload(fileName, blob, {
        contentType: 'image/png',
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Upload failed:', uploadError);
      return;
    }

    console.log('✓ Upload successful!');

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('media')
      .getPublicUrl(fileName);
    
    console.log('Public URL:', urlData.publicUrl);

    // Verify the file
    console.log('\nVerifying upload...');
    const { data: downloadData, error: downloadError } = await supabase.storage
      .from('media')
      .download(fileName);
    
    if (downloadError) {
      console.error('Download failed:', downloadError);
    } else {
      console.log('Downloaded file size:', downloadData.size, 'bytes');
      if (downloadData.size === imageBuffer.length) {
        console.log('✓ File integrity verified!');
      } else {
        console.warn('⚠️  File size mismatch!');
      }
    }

  } catch (error) {
    console.error('Test failed:', error);
  }
}

testManualUpload(); 