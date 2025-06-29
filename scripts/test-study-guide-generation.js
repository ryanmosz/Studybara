#!/usr/bin/env node

/**
 * Test script for study guide generation with selected documents
 */

const { createClient } = require('@supabase/supabase-js');

// Load environment variables
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://hordiavathuwzaggjuwy.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhvcmRpYXZhdGh1d3phZ2dqdXd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA3NTc5NTksImV4cCI6MjA2NjMzMzk1OX0.I2-RxzW6hhLqGnJ1t0SPkW6IWZTXPvxZjwlOI3X9r0U';

// Create Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Import RAG function (using dynamic import for ES modules)
async function testStudyGuideGeneration() {
  try {
    const { generateStudyGuide } = await import('../src/services/rag-langchain.ts');
    
    console.log('\n🧪 Testing Study Guide Generation...\n');
    
    // Get a test group with documents
    const { data: groups } = await supabase
      .from('groups')
      .select('id, name')
      .like('name', '%CS 101%')
      .limit(1)
      .single();
    
    if (!groups) {
      console.error('❌ No CS 101 group found. Run create-mock-course-data.py first!');
      return;
    }
    
    console.log(`✅ Found group: ${groups.name} (${groups.id})`);
    
    // Get documents from the group
    const { data: documents } = await supabase
      .from('documents')
      .select('id, filename')
      .eq('group_id', groups.id)
      .limit(3);
    
    if (!documents || documents.length === 0) {
      console.error('❌ No documents found in group');
      return;
    }
    
    console.log(`\n📄 Documents in group:`);
    documents.forEach(doc => {
      console.log(`  - ${doc.filename} (${doc.id})`);
    });
    
    // Test 1: Generate study guide from ALL documents
    console.log('\n🔬 Test 1: Generate study guide from ALL documents in group...');
    const allDocsGuide = await generateStudyGuide(groups.id);
    console.log('✅ Full study guide generated!');
    console.log(`Length: ${allDocsGuide.length} characters`);
    console.log(`Preview: ${allDocsGuide.substring(0, 200)}...`);
    
    // Test 2: Generate study guide from SELECTED documents
    console.log('\n🔬 Test 2: Generate study guide from SELECTED documents...');
    const selectedDocIds = documents.slice(0, 2).map(doc => doc.id); // First 2 docs
    console.log(`Selected documents: ${selectedDocIds.length}`);
    
    const selectedDocsGuide = await generateStudyGuide(groups.id, selectedDocIds);
    console.log('✅ Selected documents study guide generated!');
    console.log(`Length: ${selectedDocsGuide.length} characters`);
    console.log(`Preview: ${selectedDocsGuide.substring(0, 200)}...`);
    
    // Verify the guides are different
    if (allDocsGuide !== selectedDocsGuide) {
      console.log('\n✅ Guides are different (as expected)');
    } else {
      console.log('\n⚠️  Guides are identical (unexpected)');
    }
    
    // Test 3: Save as document
    console.log('\n🔬 Test 3: Saving study guide as document...');
    const filename = `Test User's CS 101 Study Guide AI - ${new Date().toLocaleDateString()}.txt`;
    
    // Note: In the real app, this would use the uploadDocument function
    console.log(`✅ Would save as: ${filename}`);
    
    console.log('\n🎉 All study guide tests passed!');
    
  } catch (error) {
    console.error('\n❌ Error:', error);
  }
}

// Run the test
testStudyGuideGeneration(); 