/**
 * Setup Demo User Script
 * Run this script to create the demo user in Supabase
 * Usage: node scripts/setup-demo-user.js
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

// Create Supabase admin client with service role key
// Note: You'll need to add SUPABASE_SERVICE_ROLE_KEY to your .env.local
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:');
  console.error('   EXPO_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✓' : '✗');
  console.error('   SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '✓' : '✗');
  console.error('\nPlease add SUPABASE_SERVICE_ROLE_KEY to your .env.local file');
  console.error('You can find it in Supabase Dashboard > Settings > API > service_role');
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function setupDemoUser() {
  console.log('🚀 Setting up demo user...\n');

  try {
    // Step 1: Create auth user
    console.log('1️⃣ Creating auth user...');
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: 'demo@studybara.app',
      password: 'DemoUser123!',
      email_confirm: true
    });

    if (authError) {
      if (authError.message.includes('already exists')) {
        console.log('   ℹ️  Auth user already exists, fetching existing user...');
        
        // Get existing user
        const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers({
          filter: `email.eq.demo@studybara.app`
        });
        
        if (listError || !users || users.length === 0) {
          throw new Error('Could not find existing demo user');
        }
        
        authData.user = users[0];
      } else {
        throw authError;
      }
    } else {
      console.log('   ✅ Auth user created successfully');
    }

    const userId = authData.user.id;
    console.log(`   User ID: ${userId}\n`);

    // Step 2: Create or update user profile
    console.log('2️⃣ Creating user profile...');
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id: userId,
        username: 'demo_student',
        display_name: 'Demo Student',
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DemoStudent'
      }, {
        onConflict: 'id'
      });

    if (profileError) {
      throw profileError;
    }
    console.log('   ✅ Profile created/updated successfully\n');

    // Step 3: Create demo class group
    console.log('3️⃣ Creating demo class group...');
    
    // First check if group exists
    const { data: existingGroup } = await supabaseAdmin
      .from('class_groups')
      .select('id')
      .eq('invite_code', 'DEMO2025')
      .single();

    let groupId;
    
    if (existingGroup) {
      groupId = existingGroup.id;
      console.log('   ℹ️  Demo group already exists');
    } else {
      const { data: groupData, error: groupError } = await supabaseAdmin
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
        throw groupError;
      }
      
      groupId = groupData.id;
      console.log('   ✅ Demo group created successfully');
    }
    console.log(`   Group ID: ${groupId}\n`);

    // Step 4: Add user to group as admin
    console.log('4️⃣ Adding user to group...');
    const { error: memberError } = await supabaseAdmin
      .from('group_members')
      .upsert({
        group_id: groupId,
        user_id: userId,
        role: 'admin'
      }, {
        onConflict: 'group_id,user_id'
      });

    if (memberError) {
      throw memberError;
    }
    console.log('   ✅ User added to group as admin\n');

    // Success!
    console.log('🎉 Demo user setup complete!\n');
    console.log('Demo User Credentials:');
    console.log('   Email: demo@studybara.app');
    console.log('   Password: DemoUser123!');
    console.log('\nDemo Data:');
    console.log('   Username: demo_student');
    console.log('   Display Name: Demo Student');
    console.log('   Group: Calculus II Demo (MATH 220)');
    console.log('   Invite Code: DEMO2025');
    console.log('\n✅ You can now use the "Demo Login" button in the app!');

  } catch (error) {
    console.error('\n❌ Error setting up demo user:', error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  }
}

// Run the setup
setupDemoUser(); 