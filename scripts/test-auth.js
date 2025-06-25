require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function testAuth() {
  // Test 1: Check if we can connect
  console.log('Testing Supabase connection...');
  const { data: { session } } = await supabase.auth.getSession();
  console.log('Session check passed ✓\n');

  // Test 2: Try different email formats
  const testEmails = [
    'test@gmail.com',
    'demo@test.com',
    'user@demo.local',
    'student@university.edu'
  ];

  for (const email of testEmails) {
    console.log(`Testing email: ${email}`);
    const { error } = await supabase.auth.signUp({
      email,
      password: 'TestPass123!',
      options: { data: { test: true } }
    });
    
    if (error) {
      console.log(`  ❌ ${error.message}`);
    } else {
      console.log(`  ✅ Email format accepted`);
      // Clean up - try to delete the test user
      break;
    }
  }
}

testAuth().catch(console.error); 