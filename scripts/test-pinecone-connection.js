/**
 * Test script to verify Pinecone connection and configuration
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

// Check if Pinecone API key is available
if (!process.env.EXPO_PUBLIC_PINECONE_API_KEY) {
  console.error('❌ Error: EXPO_PUBLIC_PINECONE_API_KEY not found in .env.local');
  process.exit(1);
}

if (!process.env.EXPO_PUBLIC_PINECONE_INDEX_TWO) {
  console.error('❌ Error: EXPO_PUBLIC_PINECONE_INDEX_TWO not found in .env.local');
  console.log('Note: We need the 1536-dimension index for OpenAI embeddings');
  process.exit(1);
}

console.log('🔧 Pinecone Configuration:');
console.log(`   API Key: ${process.env.EXPO_PUBLIC_PINECONE_API_KEY ? '✅ Found' : '❌ Missing'}`);
console.log(`   Index (3072d): ${process.env.EXPO_PUBLIC_PINECONE_INDEX || 'Not set'}`);
console.log(`   Index (1536d): ${process.env.EXPO_PUBLIC_PINECONE_INDEX_TWO} ← Using this one`);

async function testPineconeConnection() {
  try {
    const { Pinecone } = require('@pinecone-database/pinecone');
    const { OpenAIEmbeddings } = require('@langchain/openai');
    
    console.log('\n🧪 Testing Pinecone connection...\n');
    
    // Initialize Pinecone
    const pinecone = new Pinecone({
      apiKey: process.env.EXPO_PUBLIC_PINECONE_API_KEY,
    });
    
    // Get index - using the 1536 dimension index for OpenAI
    const indexName = process.env.EXPO_PUBLIC_PINECONE_INDEX_TWO;
    const index = pinecone.Index(indexName);
    
    // Check index stats
    console.log('📊 Checking index stats...');
    const stats = await index.describeIndexStats();
    console.log('✅ Connected to Pinecone!');
    console.log(`   Index: ${indexName}`);
    console.log(`   Dimension: ${stats.dimension}`);
    console.log(`   Total vectors: ${stats.totalRecordCount || 0}`);
    console.log(`   Namespaces:`, Object.keys(stats.namespaces || {}).length > 0 
      ? Object.keys(stats.namespaces).join(', ') 
      : 'No namespaces yet');
    
    // Test embedding generation
    console.log('\n🧪 Testing embedding generation...');
    const embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
      modelName: 'text-embedding-ada-002',
    });
    
    const testText = 'This is a test document for Pinecone integration.';
    const embedding = await embeddings.embedQuery(testText);
    console.log(`✅ Embedding generated (${embedding.length} dimensions)`);
    
    // Test namespace operations (using a test namespace)
    const testNamespace = 'test-namespace-' + Date.now();
    console.log(`\n🧪 Testing namespace operations with: ${testNamespace}`);
    
    // Upsert a test vector
    const testVector = {
      id: 'test-vector-1',
      values: embedding,
      metadata: {
        text: testText,
        source: 'test-script',
        timestamp: new Date().toISOString(),
      },
    };
    
    await index.namespace(testNamespace).upsert([testVector]);
    console.log('✅ Successfully upserted test vector');
    
    // Query the vector
    console.log('\n🧪 Testing similarity search...');
    const queryResponse = await index.namespace(testNamespace).query({
      vector: embedding,
      topK: 1,
      includeMetadata: true,
    });
    
    if (queryResponse.matches && queryResponse.matches.length > 0) {
      console.log('✅ Query successful!');
      console.log(`   Found ${queryResponse.matches.length} match(es)`);
      console.log(`   Best match score: ${queryResponse.matches[0].score}`);
      console.log(`   Metadata:`, queryResponse.matches[0].metadata);
    }
    
    // Clean up test namespace
    console.log('\n🧹 Cleaning up test namespace...');
    await index.namespace(testNamespace).deleteAll();
    console.log('✅ Test namespace cleaned up');
    
    console.log('\n🎉 All Pinecone tests passed!');
    console.log('\nYour Pinecone setup is ready for RAG implementation!');
    
  } catch (error) {
    console.error('\n❌ Error testing Pinecone:', error.message);
    console.log('\nTroubleshooting tips:');
    console.log('1. Verify your PINECONE_API_KEY is correct');
    console.log('2. Check that the index name matches your Pinecone dashboard');
    console.log('3. Ensure the index dimension is 1536 for OpenAI embeddings');
    console.log('4. Check your Pinecone dashboard for any issues');
  }
}

// Run the test
testPineconeConnection(); 