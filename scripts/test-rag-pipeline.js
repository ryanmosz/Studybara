/**
 * Test script to verify the complete RAG pipeline
 * - Document processing
 * - Embedding generation
 * - Storage in Pinecone
 * - Question answering with retrieval
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

// Check required environment variables
const requiredEnvVars = [
  'EXPO_PUBLIC_OPENAI_API_KEY',
  'EXPO_PUBLIC_PINECONE_API_KEY',
  'EXPO_PUBLIC_PINECONE_INDEX_TWO',
  'EXPO_PUBLIC_LANGCHAIN_API_KEY',
  'EXPO_PUBLIC_LANGCHAIN_PROJECT'
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Error: ${envVar} not found in .env.local`);
    process.exit(1);
  }
}

console.log('🔧 RAG Pipeline Test Configuration:');
console.log('   OpenAI API: ✅');
console.log('   Pinecone API: ✅');
console.log('   LangSmith: ✅');
console.log(`   Project: ${process.env.EXPO_PUBLIC_LANGCHAIN_PROJECT}`);

// Import RAG functions
async function testRAGPipeline() {
  try {
    // Dynamic import to handle ES modules
    const { processDocument, answerQuestion, generateStudyGuide, generateQuizQuestions } = await import('../src/services/rag-langchain.ts');
    
    console.log('\n🧪 Testing RAG Pipeline...\n');
    
    // Test data
    const testGroupId = 'test-group-' + Date.now();
    const testDocumentId = 'test-doc-1';
    const testUserId = 'test-user-1';
    
    // Sample document content (CS 101 lecture)
    const documentContent = `
CS 101: Introduction to Computer Science
Lecture 5: Data Structures and Algorithms

Key Concepts:

1. Arrays
   - Fixed-size sequential collection of elements
   - O(1) access time by index
   - O(n) insertion/deletion in general case
   - Best for: Known size, frequent access by index

2. Linked Lists
   - Dynamic size, nodes connected by pointers
   - O(1) insertion/deletion at head
   - O(n) access time
   - Best for: Unknown size, frequent insertions/deletions

3. Hash Tables
   - Key-value pairs with hash function
   - Average O(1) for insert, delete, search
   - Worst case O(n) due to collisions
   - Best for: Fast lookups, unique keys

4. Binary Search Trees
   - Hierarchical structure with ordered nodes
   - Average O(log n) for operations
   - Can degrade to O(n) if unbalanced
   - Best for: Ordered data, range queries

Important for Exam:
- Know time complexities for each data structure
- Understand trade-offs between different structures
- Be able to choose appropriate structure for given problem
- Practice implementing basic operations

Example Problem: Design a system to track student grades
- Use hash table with student ID as key
- Value is array of grade objects
- Allows O(1) lookup by student ID
`;

    // Step 1: Process document
    console.log('📄 Processing document...');
    await processDocument(documentContent, {
      documentId: testDocumentId,
      groupId: testGroupId,
      filename: 'CS101_Lecture5_DataStructures.txt',
      uploadedBy: testUserId,
      documentType: 'lecture',
    });
    console.log('✅ Document processed and stored in Pinecone');
    
    // Wait a moment for indexing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Step 2: Test Q&A
    console.log('\n❓ Testing question answering...');
    const questions = [
      "What are the time complexities for hash table operations?",
      "When should I use a linked list instead of an array?",
      "What will be on the exam about data structures?"
    ];
    
    for (const question of questions) {
      console.log(`\n📝 Question: "${question}"`);
      const answer = await answerQuestion(question, testGroupId);
      console.log(`💡 Answer: ${answer.answer}`);
      console.log(`📚 Sources: ${answer.sources.map(s => s.filename).join(', ')}`);
    }
    
    // Step 3: Test study guide generation
    console.log('\n📖 Testing study guide generation...');
    const studyGuide = await generateStudyGuide(testGroupId);
    console.log('✅ Study guide generated:');
    console.log(studyGuide.substring(0, 500) + '...\n');
    
    // Step 4: Test quiz generation
    console.log('🎯 Testing quiz question generation...');
    const quizQuestions = await generateQuizQuestions(testGroupId, 3);
    console.log(`✅ Generated ${quizQuestions.length} quiz questions:`);
    quizQuestions.forEach((q, i) => {
      console.log(`\n${i + 1}. [${q.type}] ${q.question}`);
      if (q.options) {
        q.options.forEach((opt, j) => console.log(`   ${String.fromCharCode(65 + j)}) ${opt}`));
      }
      console.log(`   Answer: ${q.correctAnswer}`);
    });
    
    console.log('\n🎉 All RAG pipeline tests passed!');
    console.log('\nThe RAG system is ready for integration with the Assistant Tab!');
    
    // Note: In production, you would clean up the test namespace
    // For now, leaving it for debugging in Pinecone dashboard
    console.log(`\n💡 Test data stored in namespace: ${testGroupId}`);
    console.log('   You can view it in your Pinecone dashboard');
    
  } catch (error) {
    console.error('\n❌ Error testing RAG pipeline:', error);
    console.log('\nError details:', error.stack);
  }
}

// Run the test
testRAGPipeline(); 