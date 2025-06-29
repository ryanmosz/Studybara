#!/usr/bin/env node

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function cleanupInvalidMessages() {
  console.log('Cleaning up messages with invalid asset URLs...\n');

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
    
    console.log('Authenticated successfully');

    // Find messages with invalid /assets/ URLs
    console.log('\nFinding messages with /assets/ URLs...');
    const { data: messages, error: queryError } = await supabase
      .from('messages')
      .select('id, media_url, created_at')
      .like('media_url', '/assets/%');
    
    if (queryError) {
      console.error('Error querying messages:', queryError);
      return;
    }

    if (!messages || messages.length === 0) {
      console.log('No messages with /assets/ URLs found');
      return;
    }

    console.log(`Found ${messages.length} messages with invalid asset URLs:`);
    messages.forEach(msg => {
      console.log(`  - ID: ${msg.id}, URL: ${msg.media_url}`);
    });

    // Delete these messages
    console.log('\nDeleting invalid messages...');
    const messageIds = messages.map(m => m.id);
    
    const { error: deleteError } = await supabase
      .from('messages')
      .delete()
      .in('id', messageIds);
    
    if (deleteError) {
      console.error('Error deleting messages:', deleteError);
    } else {
      console.log(`✓ Deleted ${messages.length} messages with invalid URLs`);
    }

    console.log('\nCleanup complete!');

  } catch (error) {
    console.error('Cleanup failed:', error);
  }
}

cleanupInvalidMessages(); 