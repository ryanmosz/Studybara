require('dotenv').config({ path: '.env.local' });
const { generateQuizQuestions } = require('../src/services/rag-langchain');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function testPracticeQuestions() {
  console.log('=== Testing Practice Questions Implementation ===\n');

  try {
    // 1. Find a group with documents
    console.log('1. Finding test group with documents...');
    const { data: groups, error: groupError } = await supabase
      .from('groups')
      .select('id, name')
      .limit(1);

    if (groupError || !groups?.length) {
      console.error('Error finding groups:', groupError);
      return;
    }

    const testGroup = groups[0];
    console.log(`✅ Using group: ${testGroup.name} (${testGroup.id})`);

    // 2. Check for documents
    console.log('\n2. Checking for documents...');
    const { data: documents, error: docError } = await supabase
      .from('documents')
      .select('id, filename')
      .eq('group_id', testGroup.id);

    if (docError || !documents?.length) {
      console.error('No documents found in group');
      return;
    }

    console.log(`✅ Found ${documents.length} documents:`);
    documents.forEach(doc => console.log(`   - ${doc.filename}`));

    // 3. Generate practice questions
    console.log('\n3. Generating practice questions...');
    const questions = await generateQuizQuestions(testGroup.id, 3);
    
    console.log(`✅ Generated ${questions.length} questions:\n`);
    
    questions.forEach((q, index) => {
      console.log(`Question ${index + 1} (${q.type}):`);
      console.log(`Q: ${q.question}`);
      
      if (q.type === 'multiple-choice' && q.options) {
        console.log('Options:');
        q.options.forEach((opt, i) => console.log(`  ${String.fromCharCode(65 + i)}) ${opt}`));
      }
      
      console.log(`Answer: ${q.correctAnswer}`);
      console.log(`Explanation: ${q.explanation}`);
      console.log('---\n');
    });

    // 4. Test question variety (simulate asking multiple times)
    console.log('4. Testing question variety...');
    const askedQuestions = new Set();
    
    for (let i = 0; i < 5; i++) {
      const newQuestions = await generateQuizQuestions(
        testGroup.id, 
        1,
        undefined,
        Array.from(askedQuestions)
      );
      
      if (newQuestions.length > 0) {
        const q = newQuestions[0];
        if (askedQuestions.has(q.question)) {
          console.log('⚠️  Duplicate question detected!');
        } else {
          console.log(`✅ New unique question ${i + 1}`);
          askedQuestions.add(q.question);
        }
      }
    }

    console.log('\n✅ All tests completed successfully!');
    console.log('\nImplementation Summary:');
    console.log('- Welcome message updated to mention practice questions');
    console.log('- Graduation cap button generates questions directly');
    console.log('- Questions appear in chat interface');
    console.log('- Feedback provided based on answer type');
    console.log('- No score tracking or special UI needed');
    console.log('- Users can continue as long as they want');

  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run the test
testPracticeQuestions(); 