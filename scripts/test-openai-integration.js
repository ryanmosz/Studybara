/**
 * Test script for OpenAI integration (T401.5)
 * Tests basic API connectivity and all major functions
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

// Check if API key is available
if (!process.env.EXPO_PUBLIC_OPENAI_API_KEY) {
  console.error('❌ Error: EXPO_PUBLIC_OPENAI_API_KEY not found in .env.local');
  process.exit(1);
}

console.log('✅ OpenAI API key found in environment');

// Import OpenAI SDK
const OpenAI = require('openai');

// Initialize client
const openai = new OpenAI({
  apiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
});

// Test functions
async function testEmbedding() {
  console.log('\n🧪 Testing embedding generation...');
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-ada-002',
      input: 'This is a test document about machine learning.',
    });
    
    const embedding = response.data[0].embedding;
    console.log(`✅ Embedding generated successfully (${embedding.length} dimensions)`);
    console.log(`   First 5 values: [${embedding.slice(0, 5).join(', ')}...]`);
    return true;
  } catch (error) {
    console.error('❌ Embedding test failed:', error.message);
    return false;
  }
}

async function testChatCompletion() {
  console.log('\n🧪 Testing chat completion...');
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful study assistant.'
        },
        {
          role: 'user',
          content: 'What is the capital of France?'
        }
      ],
      max_tokens: 100,
    });
    
    const content = response.choices[0]?.message?.content;
    console.log('✅ Chat completion successful');
    console.log(`   Response: "${content}"`);
    return true;
  } catch (error) {
    console.error('❌ Chat completion test failed:', error.message);
    return false;
  }
}

async function testStudyGuideGeneration() {
  console.log('\n🧪 Testing study guide generation...');
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert educator creating study guides.'
        },
        {
          role: 'user',
          content: 'Create a brief study guide outline for: Photosynthesis is the process by which plants convert light energy into chemical energy.'
        }
      ],
      max_tokens: 200,
    });
    
    const content = response.choices[0]?.message?.content;
    console.log('✅ Study guide generation successful');
    console.log(`   Preview: "${content.substring(0, 100)}..."`);
    return true;
  } catch (error) {
    console.error('❌ Study guide test failed:', error.message);
    return false;
  }
}

async function testQuizGeneration() {
  console.log('\n🧪 Testing quiz question generation...');
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Generate a multiple choice question. Return only JSON.'
        },
        {
          role: 'user',
          content: 'Create one multiple choice question about photosynthesis. Format: {"question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": "A"}'
        }
      ],
      max_tokens: 200,
      response_format: { type: 'json_object' }
    });
    
    const content = response.choices[0]?.message?.content;
    const quiz = JSON.parse(content || '{}');
    console.log('✅ Quiz generation successful');
    console.log(`   Question: "${quiz.question || 'Generated'}"`);
    return true;
  } catch (error) {
    console.error('❌ Quiz generation test failed:', error.message);
    return false;
  }
}

async function checkRateLimits() {
  console.log('\n🧪 Checking rate limits...');
  try {
    // Make a simple request to check headers
    const response = await openai.models.list();
    console.log('✅ API connection verified');
    console.log(`   Available models: ${response.data.length}`);
    return true;
  } catch (error) {
    console.error('❌ Rate limit check failed:', error.message);
    return false;
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting OpenAI Integration Tests\n');
  console.log('================================');
  
  const tests = [
    { name: 'Rate Limits', fn: checkRateLimits },
    { name: 'Embeddings', fn: testEmbedding },
    { name: 'Chat Completion', fn: testChatCompletion },
    { name: 'Study Guide', fn: testStudyGuideGeneration },
    { name: 'Quiz Generation', fn: testQuizGeneration },
  ];
  
  const results = [];
  
  for (const test of tests) {
    const passed = await test.fn();
    results.push({ name: test.name, passed });
  }
  
  console.log('\n================================');
  console.log('📊 Test Summary:\n');
  
  results.forEach(result => {
    console.log(`   ${result.passed ? '✅' : '❌'} ${result.name}`);
  });
  
  const allPassed = results.every(r => r.passed);
  console.log(`\n${allPassed ? '✅ All tests passed!' : '❌ Some tests failed'}`);
  
  process.exit(allPassed ? 0 : 1);
}

// Run tests
runAllTests().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
}); 