/**
 * Setup Demo User via Supabase Auth
 * This uses the regular Supabase client auth.signUp method
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createDemoUser() {
  console.log('Creating demo user via Supabase Auth...\n');

  try {
    // Step 1: Sign up the demo user
    console.log('1️⃣ Signing up demo user...');
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'demo@university.edu',
      password: 'DemoUser123!',
      options: {
        data: {
          username: 'demo_student',
          display_name: 'Demo Student'
        }
      }
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log('   ℹ️  Demo user already exists');
        
        // Try to sign in to get the user ID
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: 'demo@university.edu',
          password: 'DemoUser123!'
        });
        
        if (signInError) {
          throw new Error(`User exists but cannot sign in: ${signInError.message}`);
        }
        
        authData.user = signInData.user;
      } else {
        throw authError;
      }
    } else {
      console.log('   ✅ Demo user created successfully');
    }

    const userId = authData.user.id;
    console.log(`   User ID: ${userId}\n`);

    // Step 2: Create or update profile
    console.log('2️⃣ Creating user profile...');
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        username: 'demo_student',
        display_name: 'Demo Student',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DemoStudent'
      });

    if (profileError) {
      console.error('Profile error:', profileError);
    } else {
      console.log('   ✅ Profile created/updated\n');
    }

    // Step 3: Create demo group
    console.log('3️⃣ Creating demo class group...');
    const { data: groupData, error: groupError } = await supabase
      .from('class_groups')
      .insert({
        name: 'Calculus II Demo',
        course_code: 'MATH 220',
        university: 'Demo University',
        semester: 'Spring 2025',
        invite_code: 'DEMO2025',
        creator_id: userId
      })
      .select()
      .single();

    if (groupError) {
      if (groupError.message.includes('duplicate key')) {
        console.log('   ℹ️  Demo group already exists');
      } else {
        console.error('Group error:', groupError);
      }
    } else {
      console.log('   ✅ Demo group created');
      
      // Step 4: Add user to group
      console.log('4️⃣ Adding user to group...');
      const { error: memberError } = await supabase
        .from('group_members')
        .insert({
          group_id: groupData.id,
          user_id: userId,
          role: 'admin'
        });

      if (memberError) {
        console.error('Member error:', memberError);
      } else {
        console.log('   ✅ User added to group\n');
      }
    }

    console.log('🎉 Demo user setup complete!\n');
    console.log('Demo Login Credentials:');
    console.log('   Email: demo@university.edu');
    console.log('   Password: DemoUser123!');
    
    // Sign out so the demo user isn't logged in
    await supabase.auth.signOut();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createDemoUser(); 