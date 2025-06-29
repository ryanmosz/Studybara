/**
 * Basic RAG pipeline test - Node.js compatible
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

async function testBasicRAG() {
  try {
    const { Pinecone } = require('@pinecone-database/pinecone');
    const { PineconeStore } = require('@langchain/pinecone');
    const { OpenAIEmbeddings, ChatOpenAI } = require('@langchain/openai');
    const { RecursiveCharacterTextSplitter } = require('@langchain/textsplitters');
    const { Document } = require('@langchain/core/documents');
    
    console.log('🧪 Testing Basic RAG Pipeline...\n');
    
    // Initialize services
    const pinecone = new Pinecone({
      apiKey: process.env.EXPO_PUBLIC_PINECONE_API_KEY,
    });
    
    const pineconeIndex = pinecone.Index(process.env.EXPO_PUBLIC_PINECONE_INDEX_TWO);
    
    const embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
      modelName: 'text-embedding-ada-002',
    });
    
    const chatModel = new ChatOpenAI({
      openAIApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
      modelName: 'o3-mini',
      // temperature not supported with o3-mini
    });
    
    // Test namespace
    const testNamespace = 'test-rag-' + Date.now();
    console.log(`📦 Using test namespace: ${testNamespace}`);
    
    // Sample document
    const documentContent = `
    Introduction to Machine Learning
    
    Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience without being explicitly programmed. There are three main types:
    
    1. Supervised Learning: The algorithm learns from labeled training data. Examples include classification (spam detection) and regression (price prediction).
    
    2. Unsupervised Learning: The algorithm finds patterns in unlabeled data. Examples include clustering (customer segmentation) and dimensionality reduction.
    
    3. Reinforcement Learning: The algorithm learns through trial and error by receiving rewards or penalties. Used in game playing and robotics.
    
    Key concepts to remember:
    - Training data vs test data
    - Overfitting and underfitting
    - Feature engineering
    - Model evaluation metrics
    `;
    
    // Create document and split
    console.log('\n📄 Processing document...');
    const doc = new Document({
      pageContent: documentContent,
      metadata: {
        source: 'ML Introduction',
        type: 'lecture',
      },
    });
    
    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 200,
      chunkOverlap: 50,
    });
    
    const chunks = await textSplitter.splitDocuments([doc]);
    console.log(`✅ Split into ${chunks.length} chunks`);
    
    // Store in Pinecone
    console.log('\n🔄 Storing in Pinecone...');
    await PineconeStore.fromDocuments(
      chunks,
      embeddings,
      {
        pineconeIndex,
        namespace: testNamespace,
      }
    );
    console.log('✅ Documents stored');
    
    // Wait for indexing
    console.log('\n⏳ Waiting 20 seconds for Pinecone indexing...');
    await new Promise(resolve => setTimeout(resolve, 20000));
    
    // Create vector store for retrieval
    const vectorStore = new PineconeStore(embeddings, {
      pineconeIndex,
      namespace: testNamespace,
    });
    
    // Test retrieval
    console.log('\n🔍 Testing retrieval...');
    const query = "What are the types of machine learning?";
    const results = await vectorStore.similaritySearch(query, 3);
    
    console.log(`Query: "${query}"`);
    console.log(`Found ${results.length} relevant chunks:`);
    results.forEach((result, i) => {
      console.log(`\n${i + 1}. ${result.pageContent.substring(0, 100)}...`);
    });
    
    // Test Q&A with context
    console.log('\n💬 Testing Q&A...');
    const context = results.map(r => r.pageContent).join('\n\n');
    
    const prompt = `Based on the following context, answer the question.
    
Context:
${context}

Question: ${query}

Answer:`;
    
    const response = await chatModel.invoke(prompt);
    console.log('\nAnswer:', response.content);
    
    // Clean up
    console.log('\n🧹 Cleaning up test namespace...');
    await pineconeIndex.namespace(testNamespace).deleteAll();
    console.log('✅ Cleanup complete');
    
    console.log('\n🎉 Basic RAG test successful!');
    console.log('\nYou can view the trace in LangSmith:');
    console.log(`https://smith.langchain.com/o/${process.env.EXPO_PUBLIC_LANGCHAIN_PROJECT}`);
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error.stack);
  }
}

// Run test
testBasicRAG(); 