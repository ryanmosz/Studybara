/**
 * Test script to verify document content fetching works correctly
 * Tests the fix for the 'data.text is not a function' error
 */

import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
config({ path: join(__dirname, '..', '.env.local') });

// Initialize Supabase client
const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function testDocumentContentFetch() {
  console.log('\n=== Testing Document Content Fetch ===\n');
  
  try {
    // 1. Find a test document
    console.log('1. Finding a test document...');
    const { data: documents, error: fetchError } = await supabase
      .from('documents')
      .select('*')
      .limit(1);
    
    if (fetchError || !documents || documents.length === 0) {
      console.error('❌ No documents found to test with');
      return;
    }
    
    const testDoc = documents[0];
    console.log('✅ Found document:', testDoc.filename);
    console.log('   URL:', testDoc.file_url);
    
    // 2. Test direct fetch from public URL
    console.log('\n2. Testing direct fetch from public URL...');
    try {
      const response = await fetch(testDoc.file_url);
      console.log('   Response status:', response.status);
      console.log('   Response ok:', response.ok);
      
      if (response.ok) {
        const text = await response.text();
        console.log('✅ Direct fetch successful!');
        console.log('   Content length:', text.length);
        console.log('   First 100 chars:', text.substring(0, 100) + '...');
      } else {
        console.log('❌ Direct fetch failed with status:', response.status);
      }
    } catch (fetchError) {
      console.error('❌ Direct fetch error:', fetchError.message);
    }
    
    // 3. Test Supabase storage download
    console.log('\n3. Testing Supabase storage download...');
    const urlParts = testDoc.file_url.split('/');
    const filePath = urlParts.slice(-2).join('/');
    console.log('   File path:', filePath);
    
    const { data, error } = await supabase.storage
      .from('documents')
      .download(filePath);
    
    if (error) {
      console.error('❌ Storage download error:', error);
    } else {
      console.log('✅ Storage download successful!');
      console.log('   Data type:', typeof data);
      console.log('   Data constructor:', data?.constructor?.name);
      
      // Test different ways to read the data
      if (typeof data.text === 'function') {
        console.log('   ✅ Has text() method');
        const text = await data.text();
        console.log('   Content length:', text.length);
      } else {
        console.log('   ❌ No text() method available');
        console.log('   Available methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(data)));
      }
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error);
  }
}

// Run the test
testDocumentContentFetch(); 