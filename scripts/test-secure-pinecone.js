/**
 * Test secure Pinecone integration via Supabase Edge Functions
 */

const dotenv = require('dotenv');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

// Initialize Supabase client
const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function testSecurePinecone() {
  try {
    console.log('🔐 Testing Secure Pinecone Integration...\n');
    
    // Step 1: Authenticate
    console.log('1️⃣ Authenticating...');
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'test@example.com', // Use your test account
      password: 'password123', // Use your test password
    });
    
    if (authError) {
      throw new Error(`Authentication failed: ${authError.message}`);
    }
    
    console.log('✅ Authenticated successfully\n');
    
    // Step 2: Get user's groups
    console.log('2️⃣ Getting user groups...');
    const { data: groups, error: groupsError } = await supabase
      .from('group_members')
      .select('group_id, groups(name)')
      .eq('user_id', authData.user.id);
    
    if (groupsError) {
      throw new Error(`Failed to get groups: ${groupsError.message}`);
    }
    
    if (!groups || groups.length === 0) {
      throw new Error('User is not a member of any groups');
    }
    
    const testGroupId = groups[0].group_id;
    console.log(`✅ Using group: ${groups[0].groups.name} (${testGroupId})\n`);
    
    // Step 3: Test query operation
    console.log('3️⃣ Testing edge function query...');
    
    // Create a test vector (normally this would come from OpenAI embeddings)
    const testVector = new Array(1536).fill(0).map(() => Math.random());
    
    const edgeFunctionUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/pinecone-api`;
    
    const response = await fetch(edgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authData.session.access_token}`,
      },
      body: JSON.stringify({
        operation: 'query',
        vector: testVector,
        topK: 5,
        namespace: testGroupId,
      }),
    });
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(`Edge function error: ${result.error}`);
    }
    
    console.log('✅ Edge function query successful');
    console.log(`   Found ${result.data.matches?.length || 0} matches\n`);
    
    // Step 4: Test upsert operation
    console.log('4️⃣ Testing edge function upsert...');
    
    const upsertResponse = await fetch(edgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authData.session.access_token}`,
      },
      body: JSON.stringify({
        operation: 'upsert',
        vectors: [{
          id: `test_vector_${Date.now()}`,
          values: testVector,
          metadata: {
            test: true,
            timestamp: new Date().toISOString(),
          },
        }],
        namespace: testGroupId,
      }),
    });
    
    const upsertResult = await upsertResponse.json();
    
    if (!upsertResult.success) {
      throw new Error(`Edge function upsert error: ${upsertResult.error}`);
    }
    
    console.log('✅ Edge function upsert successful\n');
    
    console.log('🎉 All tests passed! Secure Pinecone integration is working.');
    console.log('\n📝 Next steps:');
    console.log('1. Add PINECONE_API_KEY and PINECONE_HOST to Supabase Dashboard');
    console.log('2. Remove EXPO_PUBLIC_PINECONE_* from .env.local');
    console.log('3. The app will automatically use the secure client');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('\n💡 Make sure to:');
    console.error('1. Set up the edge function environment variables in Supabase');
    console.error('2. Use valid test credentials');
    console.error('3. Ensure the user is a member of at least one group');
  } finally {
    await supabase.auth.signOut();
  }
}

// Run the test
testSecurePinecone(); 