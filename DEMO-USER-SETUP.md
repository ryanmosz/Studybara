# Demo User Setup Instructions

## Overview
The StudySnap app includes a "Demo Login" button that allows users to quickly test the app without creating an account. This uses a real Supabase user with pre-configured data.

## Demo User Credentials
- **Email**: `demo@studysnap.app`
- **Password**: `DemoUser123!`

## Setup Steps

### 1. Create Auth User in Supabase Dashboard

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to **Authentication** → **Users**
3. Click **Add user** → **Create new user**
4. Enter the following:
   - Email: `demo@studysnap.app`
   - Password: `DemoUser123!`
   - Auto Confirm User: ✅ (checked)
5. Click **Create user**
6. **Copy the User ID** (you'll need this for the next step)

### 2. Create User Profile and Demo Data

1. In Supabase Dashboard, go to **SQL Editor**
2. Open the file `scripts/create-demo-user.sql`
3. Replace all instances of `YOUR_DEMO_USER_ID` with the actual User ID you copied
4. Run the SQL script

This will create:
- A user profile with username `demo_student`
- A demo class group "Calculus II Demo" 
- The demo user as admin of this group

### 3. Verify Setup

1. In the StudySnap app, click **Demo Login**
2. The app should log in successfully and navigate to the main screen
3. Check the console logs for "Demo login successful"

## Troubleshooting

### "Demo user not set up" Error
- Ensure the auth user was created with the exact email `demo@studysnap.app`
- Verify the password is exactly `DemoUser123!`
- Check that the user is confirmed/verified in Supabase

### Login Fails Silently
- Check Supabase logs for authentication errors
- Ensure your Supabase URL and anon key are correctly set in `.env.local`
- Verify network connectivity to Supabase

### Profile Not Found
- Make sure you ran the SQL script after creating the auth user
- Verify the User ID was correctly replaced in the SQL script
- Check the `profiles` table in Supabase to ensure the record exists

## Security Note
The demo user is intended for testing and demonstration purposes only. In a production environment, you may want to:
- Restrict the demo user's permissions
- Regularly reset the demo user's data
- Monitor usage for abuse 