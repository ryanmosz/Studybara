/**
 * Comprehensive Document URL Fix
 * 
 * This script fixes ALL document URLs in the database by:
 * 1. Finding the actual files in storage
 * 2. Updating database records with correct URLs
 * 3. Handling all edge cases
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

// Cache for group files to avoid repeated API calls
const groupFilesCache = new Map();

async function getGroupFiles(groupId) {
  if (groupFilesCache.has(groupId)) {
    return groupFilesCache.get(groupId);
  }
  
  const { data: files, error } = await supabase.storage
    .from('documents')
    .list(groupId, { limit: 1000 });
    
  if (error || !files) {
    console.error(`Error listing files for group ${groupId}:`, error);
    return [];
  }
  
  groupFilesCache.set(groupId, files);
  return files;
}

function findBestMatch(filename, files) {
  // Clean the filename
  const cleanName = decodeURIComponent(filename).replace(/[^a-zA-Z0-9.-]/g, '_');
  
  // Strategy 1: Exact match
  let match = files.find(f => f.name === filename);
  if (match) return match;
  
  // Strategy 2: Match without timestamp
  const baseFilename = filename.replace(/^\d+_/, '');
  match = files.find(f => f.name.endsWith(baseFilename));
  if (match) return match;
  
  // Strategy 3: Match clean name
  match = files.find(f => f.name.endsWith(cleanName));
  if (match) return match;
  
  // Strategy 4: Fuzzy match - look for key parts
  const nameParts = baseFilename.replace('.txt', '').split(/[_\s-]+/);
  const significantParts = nameParts.filter(p => p.length > 3);
  
  if (significantParts.length > 0) {
    match = files.find(f => {
      const fname = f.name.toLowerCase();
      return significantParts.every(part => 
        fname.includes(part.toLowerCase())
      ) && fname.endsWith('.txt');
    });
    if (match) return match;
  }
  
  // Strategy 5: User-specific files
  const userMatch = filename.match(/(Alice|Bob|Charlie|Diana|Eve)_(\w+)_notes\.txt/);
  if (userMatch) {
    const [, userName, subject] = userMatch;
    match = files.find(f => 
      f.name.includes(userName) && 
      f.name.includes(subject) && 
      f.name.includes('notes') &&
      f.name.endsWith('.txt')
    );
    if (match) return match;
  }
  
  return null;
}

async function fixAllDocumentUrls() {
  console.log('🔧 Comprehensive Document URL Fix\n');
  
  try {
    // Get all documents
    console.log('📄 Fetching all documents...');
    const { data: documents, error: fetchError } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (fetchError) throw fetchError;
    console.log(`Found ${documents?.length || 0} documents\n`);
    
    let fixedCount = 0;
    let alreadyCorrect = 0;
    let notFound = 0;
    const notFoundDocs = [];
    
    // Group documents by group_id for efficient processing
    const docsByGroup = {};
    for (const doc of documents || []) {
      if (!docsByGroup[doc.group_id]) {
        docsByGroup[doc.group_id] = [];
      }
      docsByGroup[doc.group_id].push(doc);
    }
    
    // Process each group
    for (const [groupId, groupDocs] of Object.entries(docsByGroup)) {
      console.log(`\n📁 Processing group: ${groupId}`);
      console.log(`   Documents in group: ${groupDocs.length}`);
      
      // Get all files in this group
      const files = await getGroupFiles(groupId);
      console.log(`   Files in storage: ${files.length}`);
      
      if (files.length === 0) {
        console.log('   ⚠️  No files in storage for this group');
        notFound += groupDocs.length;
        groupDocs.forEach(doc => notFoundDocs.push(doc));
        continue;
      }
      
      // Process each document
      for (const doc of groupDocs) {
        const currentUrl = doc.file_url;
        const currentFilename = currentUrl.split('/').pop();
        
        // Check if current URL is valid
        const currentPath = `${groupId}/${currentFilename}`;
        const { data: testData, error: testError } = await supabase.storage
          .from('documents')
          .download(currentPath);
          
        if (testData && !testError) {
          // URL is already correct
          alreadyCorrect++;
          continue;
        }
        
        // Find the matching file
        const matchingFile = findBestMatch(doc.filename, files);
        
        if (matchingFile) {
          // Build correct URL
          const correctPath = `${groupId}/${matchingFile.name}`;
          const { data: { publicUrl } } = supabase.storage
            .from('documents')
            .getPublicUrl(correctPath);
            
          // Update database
          const { error: updateError } = await supabase
            .from('documents')
            .update({ file_url: publicUrl })
            .eq('id', doc.id);
            
          if (updateError) {
            console.error(`   ❌ Failed to update ${doc.filename}:`, updateError.message);
          } else {
            console.log(`   ✅ Fixed: ${doc.filename} → ${matchingFile.name}`);
            fixedCount++;
          }
        } else {
          console.log(`   ❌ No match found for: ${doc.filename}`);
          notFound++;
          notFoundDocs.push(doc);
        }
      }
    }
    
    console.log('\n📊 FINAL SUMMARY:');
    console.log('================');
    console.log(`✅ Fixed: ${fixedCount} documents`);
    console.log(`✅ Already correct: ${alreadyCorrect} documents`);
    console.log(`❌ Not found: ${notFound} documents`);
    console.log(`📄 Total: ${documents?.length || 0} documents`);
    
    if (notFoundDocs.length > 0) {
      console.log('\n❌ Documents without matching files:');
      notFoundDocs.forEach(doc => {
        console.log(`   - ${doc.filename} (ID: ${doc.id})`);
      });
      
      console.log('\n💡 Options for missing files:');
      console.log('   1. These may be test documents that should be deleted');
      console.log('   2. Files may have been manually deleted from storage');
      console.log('   3. Consider running a cleanup script to remove orphaned records');
    }
    
  } catch (error) {
    console.error('❌ Script failed:', error);
  }
  
  process.exit(0);
}

// Run the comprehensive fix
fixAllDocumentUrls().catch(console.error); 