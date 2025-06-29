/**
 * Detailed Pinecone retrieval diagnostic test
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

async function testPineconeRetrieval() {
  try {
    const { Pinecone } = require('@pinecone-database/pinecone');
    const { PineconeStore } = require('@langchain/pinecone');
    const { OpenAIEmbeddings } = require('@langchain/openai');
    const { Document } = require('@langchain/core/documents');
    
    console.log('🔍 Testing Pinecone Retrieval in Detail...\n');
    
    // Initialize
    const pinecone = new Pinecone({
      apiKey: process.env.EXPO_PUBLIC_PINECONE_API_KEY,
    });
    
    const pineconeIndex = pinecone.Index(process.env.EXPO_PUBLIC_PINECONE_INDEX_TWO);
    
    const embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
      modelName: 'text-embedding-ada-002',
    });
    
    // Test namespace
    const testNamespace = 'test-retrieval-' + Date.now();
    console.log(`📦 Using namespace: ${testNamespace}\n`);
    
    // Step 1: Store a simple document
    console.log('1️⃣ Storing test document...');
    const testDoc = new Document({
      pageContent: 'Python lists are ordered collections that can contain mixed data types. Lists support operations like append, remove, and pop.',
      metadata: {
        source: 'test',
        filename: 'test.txt',
        groupId: testNamespace,
      },
    });
    
    await PineconeStore.fromDocuments(
      [testDoc],
      embeddings,
      {
        pineconeIndex,
        namespace: testNamespace,
      }
    );
    console.log('✅ Document stored\n');
    
    // Wait for indexing
    console.log('⏳ Waiting 20 seconds for Pinecone indexing...');
    await new Promise(resolve => setTimeout(resolve, 20000));
    
    // Step 2: Check namespace stats
    console.log('\n2️⃣ Checking namespace stats...');
    const stats = await pineconeIndex.describeIndexStats();
    console.log('Namespace details:', stats.namespaces?.[testNamespace] || 'Not found yet');
    
    // Step 3: Try different retrieval methods
    console.log('\n3️⃣ Testing retrieval methods...');
    
    // Create vector store
    const vectorStore = new PineconeStore(embeddings, {
      pineconeIndex,
      namespace: testNamespace,
    });
    
    // Test 1: Basic similarity search
    console.log('\n📍 Test 1: Basic similarity search');
    const query1 = 'What are Python lists?';
    const results1 = await vectorStore.similaritySearch(query1, 3);
    console.log(`Query: "${query1}"`);
    console.log(`Results: ${results1.length} documents found`);
    results1.forEach((doc, i) => {
      console.log(`\n${i + 1}. Content: ${doc.pageContent.substring(0, 100)}...`);
      console.log(`   Metadata:`, doc.metadata);
    });
    
    // Test 2: Direct vector query
    console.log('\n📍 Test 2: Direct Pinecone query');
    const queryEmbedding = await embeddings.embedQuery(query1);
    const directResults = await pineconeIndex.namespace(testNamespace).query({
      vector: queryEmbedding,
      topK: 3,
      includeMetadata: true,
      includeValues: false,
    });
    console.log(`Direct query matches: ${directResults.matches?.length || 0}`);
    directResults.matches?.forEach((match, i) => {
      console.log(`\n${i + 1}. ID: ${match.id}`);
      console.log(`   Score: ${match.score}`);
      console.log(`   Metadata:`, match.metadata);
    });
    
    // Clean up
    console.log('\n🧹 Cleaning up...');
    await pineconeIndex.namespace(testNamespace).deleteAll();
    console.log('✅ Cleanup complete');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error.stack);
  }
}

// Run test
testPineconeRetrieval(); 