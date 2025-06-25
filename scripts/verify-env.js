/**
 * Verify StudySnap Environment Configuration
 * This script confirms that .env.local is properly configured
 */

require('dotenv').config({ path: '.env.local' });

console.log('🔍 Verifying StudySnap Environment Configuration\n');

// Check required environment variables
const requiredVars = {
  'EXPO_PUBLIC_SUPABASE_URL': process.env.EXPO_PUBLIC_SUPABASE_URL,
  'EXPO_PUBLIC_SUPABASE_ANON_KEY': process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
};

// Check optional/admin variables
const adminVars = {
  'SUPABASE_SERVICE_ROLE_KEY': process.env.SUPABASE_SERVICE_ROLE_KEY
};

console.log('📋 Required for App Operation:');
console.log('─'.repeat(40));
let allRequiredPresent = true;

for (const [name, value] of Object.entries(requiredVars)) {
  const status = value ? '✅' : '❌';
  const display = value ? `${value.substring(0, 20)}...` : 'NOT SET';
  console.log(`${status} ${name}: ${display}`);
  if (!value) allRequiredPresent = false;
}

console.log('\n📋 Optional Admin Keys:');
console.log('─'.repeat(40));
for (const [name, value] of Object.entries(adminVars)) {
  const status = value ? '⚠️ ' : '✓';
  const message = value 
    ? 'Present (be careful not to commit!)' 
    : 'Not set (this is normal and safe)';
  console.log(`${status} ${name}: ${message}`);
}

console.log('\n📊 Summary:');
console.log('─'.repeat(40));
if (allRequiredPresent) {
  console.log('✅ Your .env.local is properly configured for StudySnap!');
  console.log('   The app has everything it needs to run.\n');
  
  if (!adminVars.SUPABASE_SERVICE_ROLE_KEY) {
    console.log('ℹ️  Note: Service role key is not set.');
    console.log('   This is normal - it\'s only needed for admin operations like:');
    console.log('   - Modifying RLS policies');
    console.log('   - Database migrations');
    console.log('   - Admin scripts\n');
  }
} else {
  console.log('❌ Missing required environment variables!');
  console.log('   Please ensure both URL and ANON_KEY are set in .env.local\n');
}

// Test actual connection
const { createClient } = require('@supabase/supabase-js');
if (requiredVars.EXPO_PUBLIC_SUPABASE_URL && requiredVars.EXPO_PUBLIC_SUPABASE_ANON_KEY) {
  console.log('🧪 Testing Supabase Connection...');
  const supabase = createClient(
    requiredVars.EXPO_PUBLIC_SUPABASE_URL,
    requiredVars.EXPO_PUBLIC_SUPABASE_ANON_KEY
  );
  
  // Try a simple query
  supabase
    .from('profiles')
    .select('count', { count: 'exact', head: true })
    .then(({ count, error }) => {
      if (error) {
        console.log('⚠️  Connection works but query failed:', error.message);
      } else {
        console.log('✅ Supabase connection successful!');
      }
    })
    .catch(err => {
      console.log('❌ Connection failed:', err.message);
    });
} 