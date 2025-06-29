/**
 * Fix Document Storage Paths
 * 
 * This script fixes document URLs in the database by matching them
 * with the actual files in Supabase storage.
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

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function fixDocumentPaths() {
  console.log('🔧 Fixing Document Storage Paths\n');
  
  try {
    // 1. Get all documents
    console.log('📄 Fetching all documents...');
    const { data: documents, error: fetchError } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (fetchError) throw fetchError;
    console.log(`Found ${documents?.length || 0} documents\n`);
    
    let fixedCount = 0;
    let errorCount = 0;
    
    for (const doc of documents || []) {
      console.log(`📄 Checking: ${doc.filename}`);
      console.log(`   ID: ${doc.id}`);
      console.log(`   Current URL: ${doc.file_url}`);
      
      // Try different path patterns
      const possiblePaths = [];
      
      // Pattern 1: group_id/timestamp_filename
      const cleanName = doc.filename.replace(/[^a-zA-Z0-9.-]/g, '_');
      
      // Try to extract timestamp from existing URL if it has one
      const urlParts = doc.file_url.split('/');
      const lastPart = urlParts[urlParts.length - 1];
      
      if (lastPart.match(/^\d+_/)) {
        // URL already has timestamp
        possiblePaths.push(`${doc.group_id}/${lastPart}`);
      } else {
        // Try common timestamp patterns
        possiblePaths.push(`${doc.group_id}/${cleanName}`);
        possiblePaths.push(`${doc.group_id}/*_${cleanName}`);
      }
      
      // Pattern 2: Just the filename in the URL
      const simpleFilename = lastPart;
      if (simpleFilename !== cleanName) {
        possiblePaths.push(`${doc.group_id}/${simpleFilename}`);
      }
      
      console.log('   Checking paths:', possiblePaths);
      
      // List files in the group folder
      try {
        const { data: files, error: listError } = await supabase.storage
          .from('documents')
          .list(doc.group_id, {
            limit: 1000,
            offset: 0
          });
          
        if (listError) {
          console.error(`   ❌ Error listing files: ${listError.message}`);
          errorCount++;
          continue;
        }
        
        if (!files || files.length === 0) {
          console.log('   ❌ No files found in group folder');
          errorCount++;
          continue;
        }
        
        // Find matching file
        let matchingFile = null;
        
        // First try exact match with clean name
        matchingFile = files.find(f => f.name.endsWith(cleanName));
        
        // If not found, try matching by partial name
        if (!matchingFile) {
          const nameWithoutExt = doc.filename.replace('.txt', '');
          matchingFile = files.find(f => 
            f.name.includes(nameWithoutExt) && f.name.endsWith('.txt')
          );
        }
        
        if (matchingFile) {
          const correctPath = `${doc.group_id}/${matchingFile.name}`;
          const { data: { publicUrl } } = supabase.storage
            .from('documents')
            .getPublicUrl(correctPath);
            
          if (publicUrl !== doc.file_url) {
            console.log(`   ✅ Found correct file: ${matchingFile.name}`);
            console.log(`   📝 Updating URL to: ${publicUrl}`);
            
            // Update the database
            const { error: updateError } = await supabase
              .from('documents')
              .update({ file_url: publicUrl })
              .eq('id', doc.id);
              
            if (updateError) {
              console.error(`   ❌ Failed to update: ${updateError.message}`);
              errorCount++;
            } else {
              console.log('   ✅ URL updated successfully');
              fixedCount++;
            }
          } else {
            console.log('   ✅ URL is already correct');
          }
        } else {
          console.log('   ❌ No matching file found in storage');
          console.log('   Available files:', files.map(f => f.name).slice(0, 5));
          errorCount++;
        }
        
      } catch (error) {
        console.error(`   ❌ Error processing: ${error.message}`);
        errorCount++;
      }
      
      console.log();
    }
    
    console.log('📊 SUMMARY:');
    console.log('==========');
    console.log(`✅ Fixed: ${fixedCount} documents`);
    console.log(`❌ Errors: ${errorCount} documents`);
    console.log(`📄 Total: ${documents?.length || 0} documents`);
    
  } catch (error) {
    console.error('❌ Script failed:', error);
  }
  
  process.exit(0);
}

// Run the fix
fixDocumentPaths().catch(console.error); 