/**
 * Fix document URLs to use full public URLs from Supabase storage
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

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function fixDocumentUrls() {
  console.log('🔧 Fixing document URLs...\n');
  
  try {
    // Get all documents
    const { data: documents, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (error) throw error;
    
    console.log(`Found ${documents?.length || 0} documents to check\n`);
    
    let fixedCount = 0;
    
    for (const doc of documents || []) {
      // Check if URL is already a full URL
      if (doc.file_url.startsWith('http')) {
        console.log(`✅ ${doc.filename} - URL already correct`);
        continue;
      }
      
      // Generate public URL from storage path
      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(doc.file_url);
        
      console.log(`📄 ${doc.filename}`);
      console.log(`   Old URL: ${doc.file_url}`);
      console.log(`   New URL: ${publicUrl}`);
      
      // Update document with correct URL
      const { error: updateError } = await supabase
        .from('documents')
        .update({ file_url: publicUrl })
        .eq('id', doc.id);
        
      if (updateError) {
        console.error(`   ❌ Failed to update:`, updateError.message);
      } else {
        console.log(`   ✅ Updated successfully!`);
        fixedCount++;
      }
      console.log();
    }
    
    console.log(`✅ Fixed ${fixedCount} document URLs`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the fix
fixDocumentUrls(); 