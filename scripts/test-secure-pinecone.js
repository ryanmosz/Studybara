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
      email: 'a@test.com',  // Using Alice test user
      password: '123456',   // Test password
    });
    
    if (authError) {
      throw new Error(`Authentication failed: ${authError.message}`);
    }
    
    console.log('✅ Authenticated successfully as Alice\n');
    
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
    console.log('1. The app will now use the secure client automatically');
    console.log('2. You can safely remove EXPO_PUBLIC_PINECONE_* from .env.local');
    console.log('3. All Pinecone operations are now secure!');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('\n💡 Common issues:');
    console.error('1. Make sure PINECONE_API_KEY and PINECONE_HOST are set in Supabase');
    console.error('2. Check that the values match your .env.local values exactly');
    console.error('3. View edge function logs: https://app.supabase.com/project/hordiavathuwzaggjuwy/functions/pinecone-api/logs');
  } finally {
    await supabase.auth.signOut();
  }
}

// Run the test
testSecurePinecone(); 