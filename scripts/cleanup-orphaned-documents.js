/**
 * Cleanup Orphaned Documents
 * 
 * This script removes document records from the database
 * that don't have corresponding files in storage.
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import path from 'path';
import readline from 'readline';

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

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.toLowerCase());
    });
  });
}

async function cleanupOrphanedDocuments() {
  console.log('🧹 Cleanup Orphaned Documents\n');
  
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
    
    // Check each document
    console.log('🔍 Checking for orphaned documents...\n');
    
    for (const doc of documents || []) {
      const urlParts = doc.file_url.split('/');
      const groupId = doc.group_id;
      const filename = urlParts[urlParts.length - 1];
      
      // Check if file exists in storage
      const filePath = `${groupId}/${filename}`;
      const { data, error } = await supabase.storage
        .from('documents')
        .download(filePath);
        
      if (error || !data) {
        // File doesn't exist - this is an orphaned document
        orphanedDocs.push(doc);
      }
    }
    
    if (orphanedDocs.length === 0) {
      console.log('✅ No orphaned documents found! Database is clean.');
      rl.close();
      return;
    }
    
    console.log(`\n❌ Found ${orphanedDocs.length} orphaned documents:\n`);
    
    // Group by type for better visibility
    const testDocs = orphanedDocs.filter(d => 
      d.filename.includes('Test') || 
      d.file_url.includes('example.com') ||
      d.filename.includes('Realtime_Test')
    );
    
    const userNotes = orphanedDocs.filter(d => 
      d.filename.match(/(Alice|Bob|Charlie|Diana|Eve)_\w+_notes\.txt/)
    );
    
    const courseDocs = orphanedDocs.filter(d => 
      !testDocs.includes(d) && !userNotes.includes(d)
    );
    
    if (testDocs.length > 0) {
      console.log(`📋 Test Documents (${testDocs.length}):`);
      testDocs.forEach(d => console.log(`   - ${d.filename}`));
    }
    
    if (userNotes.length > 0) {
      console.log(`\n📝 User Notes (${userNotes.length}):`);
      userNotes.forEach(d => console.log(`   - ${d.filename}`));
    }
    
    if (courseDocs.length > 0) {
      console.log(`\n📚 Course Documents (${courseDocs.length}):`);
      courseDocs.forEach(d => console.log(`   - ${d.filename}`));
    }
    
    console.log('\n⚠️  These documents have no files in storage!');
    console.log('They are likely test data or files that were manually deleted.\n');
    
    // Ask user what to do
    const answer = await askQuestion(
      'Do you want to delete these orphaned documents? (yes/no/test-only): '
    );
    
    let docsToDelete = [];
    
    if (answer === 'yes' || answer === 'y') {
      docsToDelete = orphanedDocs;
    } else if (answer === 'test-only' || answer === 'test') {
      docsToDelete = testDocs;
      console.log(`\n🗑️  Will delete ${testDocs.length} test documents only`);
    } else {
      console.log('\n❌ Cleanup cancelled');
      rl.close();
      return;
    }
    
    if (docsToDelete.length === 0) {
      console.log('\n✅ No documents to delete');
      rl.close();
      return;
    }
    
    // Delete the documents
    console.log(`\n🗑️  Deleting ${docsToDelete.length} documents...`);
    
    let deleted = 0;
    let failed = 0;
    
    for (const doc of docsToDelete) {
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', doc.id);
        
      if (error) {
        console.error(`   ❌ Failed to delete ${doc.filename}:`, error.message);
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
    console.log(`📄 Remaining orphaned: ${orphanedDocs.length - deleted} documents`);
    
  } catch (error) {
    console.error('❌ Script failed:', error);
  }
  
  rl.close();
}

// Run the cleanup
cleanupOrphanedDocuments().catch(console.error); 