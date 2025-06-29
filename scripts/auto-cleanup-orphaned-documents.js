/**
 * Auto-Cleanup Orphaned Documents
 * 
 * Automatically removes all orphaned document records
 * without requiring user confirmation.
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

async function autoCleanupOrphanedDocuments() {
  console.log('🧹 Auto-Cleanup Orphaned Documents\n');
  
  try {
    // Get all documents
    console.log('📄 Fetching all documents...');
    const { data: documents, error: fetchError } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (fetchError) throw fetchError;
    console.log(`Found ${documents?.length || 0} documents\n`);
    
    const orphanedDocs = [];
    let checked = 0;
    
    // Check each document
    console.log('🔍 Checking for orphaned documents...');
    
    for (const doc of documents || []) {
      checked++;
      if (checked % 10 === 0) {
        process.stdout.write(`\r   Checked ${checked}/${documents.length} documents...`);
      }
      
      const urlParts = doc.file_url.split('/');
      const groupId = doc.group_id;
      const filename = urlParts[urlParts.length - 1];
      
      // Skip obviously invalid URLs
      if (doc.file_url.includes('example.com')) {
        orphanedDocs.push(doc);
        continue;
      }
      
      // Check if file exists in storage
      const filePath = `${groupId}/${filename}`;
      const { data, error } = await supabase.storage
        .from('documents')
        .download(filePath);
        
      if (error || !data) {
        orphanedDocs.push(doc);
      }
    }
    
    console.log(`\r   Checked ${documents.length}/${documents.length} documents... Done!\n`);
    
    if (orphanedDocs.length === 0) {
      console.log('✅ No orphaned documents found! Database is clean.');
      return;
    }
    
    console.log(`\n❌ Found ${orphanedDocs.length} orphaned documents\n`);
    
    // Delete all orphaned documents
    console.log(`🗑️  Deleting ${orphanedDocs.length} orphaned documents...\n`);
    
    let deleted = 0;
    let failed = 0;
    
    for (const doc of orphanedDocs) {
      // First, update any messages that reference this document
      const { error: msgError } = await supabase
        .from('messages')
        .update({ 
          document_id: null,
          text_content: `[Deleted Document] ${doc.filename}`
        })
        .eq('document_id', doc.id);
        
      if (msgError) {
        console.error(`   ⚠️  Failed to update messages for ${doc.filename}: ${msgError.message}`);
      }
      
      // Now delete the document
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', doc.id);
        
      if (error) {
        console.error(`   ❌ Failed: ${doc.filename} - ${error.message}`);
        failed++;
      } else {
        console.log(`   ✅ Deleted: ${doc.filename}`);
        deleted++;
      }
    }
    
    console.log('\n📊 CLEANUP SUMMARY:');
    console.log('=================');
    console.log(`✅ Deleted: ${deleted} documents`);
    console.log(`❌ Failed: ${failed} documents`);
    console.log(`📄 Database now has: ${documents.length - deleted} documents`);
    
    console.log('\n✅ Database cleanup complete!');
    
  } catch (error) {
    console.error('❌ Script failed:', error);
  }
  
  process.exit(0);
}

// Run the auto-cleanup
autoCleanupOrphanedDocuments().catch(console.error); 