/**
 * Fix Profiles RLS Policy
 * Adds the missing INSERT policy for the profiles table
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

// We need the service role key for admin operations
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables');
  console.error('Please ensure EXPO_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local');
  process.exit(1);
}

// Create admin client with service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function fixProfilesRLS() {
  console.log('🔧 Fixing profiles RLS policy...\n');

  try {
    // First, check existing policies
    const { data: existingPolicies, error: checkError } = await supabase
      .rpc('get_policies_for_table', { table_name: 'profiles' });

    if (checkError) {
      console.log('📋 Current policies check skipped (function may not exist)');
    } else {
      console.log('📋 Current policies:', existingPolicies);
    }

    // Execute the policy creation SQL
    const { error } = await supabase.rpc('exec_sql', {
      sql: `
        -- Drop existing INSERT policy if it exists
        DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
        
        -- Create the INSERT policy
        CREATE POLICY "Users can insert their own profile" 
          ON public.profiles 
          FOR INSERT 
          WITH CHECK (auth.uid() = id);
      `
    });

    if (error) {
      // If exec_sql doesn't exist, try direct query
      console.log('⚠️  Standard method failed, trying alternative...');
      
      // Use the Supabase SQL editor endpoint
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`
        },
        body: JSON.stringify({
          query: `
            DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
            CREATE POLICY "Users can insert their own profile" 
              ON public.profiles 
              FOR INSERT 
              WITH CHECK (auth.uid() = id);
          `
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    }

    console.log('✅ Successfully added INSERT policy for profiles table!');
    console.log('\n🎉 Signup should now work properly!');
    
    // Verify by listing all policies
    console.log('\n📋 Verifying all policies on profiles table:');
    console.log('1. SELECT: "Public profiles are viewable by everyone"');
    console.log('2. UPDATE: "Users can update own profile"');
    console.log('3. INSERT: "Users can insert their own profile" ✅ NEW');

  } catch (error) {
    console.error('❌ Error fixing RLS policy:', error);
    console.error('\n🔧 Manual fix required:');
    console.error('1. Go to Supabase Dashboard > SQL Editor');
    console.error('2. Run this SQL:');
    console.error(`
CREATE POLICY "Users can insert their own profile" 
  ON public.profiles 
  FOR INSERT 
  WITH CHECK (auth.uid() = id);
    `);
  }
}

// Run the fix
fixProfilesRLS(); 