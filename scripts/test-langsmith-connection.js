/**
 * Test script to verify LangSmith connection and tracing
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

// Set up LangSmith environment for LangChain
process.env.LANGCHAIN_TRACING_V2 = process.env.EXPO_PUBLIC_LANGCHAIN_TRACING_V2;
process.env.LANGCHAIN_API_KEY = process.env.EXPO_PUBLIC_LANGCHAIN_API_KEY;
process.env.LANGCHAIN_PROJECT = process.env.EXPO_PUBLIC_LANGCHAIN_PROJECT;
process.env.LANGCHAIN_ENDPOINT = "https://api.smith.langchain.com";

console.log('🔧 LangSmith Configuration:');
console.log(`   Project: ${process.env.LANGCHAIN_PROJECT}`);
console.log(`   Tracing: ${process.env.LANGCHAIN_TRACING_V2}`);
console.log(`   API Key: ${process.env.LANGCHAIN_API_KEY ? '✅ Found' : '❌ Missing'}`);

async function testLangSmithConnection() {
  try {
    const { ChatOpenAI } = require('@langchain/openai');
    const { StringOutputParser } = require('@langchain/core/output_parsers');
    const { RunnableSequence } = require('@langchain/core/runnables');
    
    console.log('\n🧪 Testing LangSmith connection with a simple chain...\n');
    
    // Create a simple chain
    const model = new ChatOpenAI({
      modelName: 'gpt-4o-mini',
      temperature: 0,
      openAIApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
    });
    
    const outputParser = new StringOutputParser();
    
    // Create a chain with explicit naming for LangSmith
    const chain = RunnableSequence.from([
      model,
      outputParser,
    ]).withConfig({
      runName: "Test LangSmith Connection",
      tags: ["test", "langsmith-verification"],
    });
    
    // Run the chain
    const result = await chain.invoke([
      {
        role: "system",
        content: "You are a helpful assistant. Keep responses very brief."
      },
      {
        role: "user", 
        content: "Say 'LangSmith tracing is working!' if you can respond."
      }
    ]);
    
    console.log('✅ Chain executed successfully!');
    console.log(`📝 Response: "${result}"`);
    console.log('\n🎉 LangSmith tracing should now be visible at:');
    console.log(`   https://smith.langchain.com/public/[your-workspace]/projects/p/studybara\n`);
    console.log('Check your LangSmith dashboard to see the trace!');
    
  } catch (error) {
    console.error('\n❌ Error testing LangSmith:', error.message);
    console.log('\nTroubleshooting tips:');
    console.log('1. Verify your LANGCHAIN_API_KEY is correct');
    console.log('2. Check that LANGCHAIN_PROJECT matches your LangSmith project name');
    console.log('3. Ensure you have internet connectivity');
  }
}

// Run the test
testLangSmithConnection(); 