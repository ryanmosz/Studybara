# Demo User Setup Instructions

## Overview
The StudySnap app includes a "Demo Login" button that allows users to quickly test the app without creating an account. This uses a real Supabase user with pre-configured data.

## Demo User Credentials
- **Email**: `demo@studysnap.app`
- **Password**: `DemoUser123!`

## Setup Methods

### Method 1: Automated Setup (Recommended)

1. **Get your Service Role Key**:
   - Go to your [Supabase Dashboard](https://supabase.com/dashboard)
   - Navigate to **Settings** → **API**
   - Copy the `service_role` key (keep this secret!)

2. **Add to Environment Variables**:
   - Open `.env.local`
   - Add: `SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here`

3. **Run the Setup Script**:
   ```bash
   node scripts/setup-demo-user.js
   ```

The script will automatically:
- Create the auth user
- Set up the user profile
- Create a demo class group
- Add the user as admin

### Method 2: Manual Setup

1. **Create Auth User in Supabase Dashboard**:
   - Go to **Authentication** → **Users**
   - Click **Add user** → **Create new user**
   - Email: `demo@studysnap.app`
   - Password: `DemoUser123!`
   - Auto Confirm User: ✅
   - Copy the User ID

2. **Run SQL Script**:
   - Go to **SQL Editor**
   - Open `scripts/create-demo-user.sql`
   - Replace `YOUR_DEMO_USER_ID` with the copied ID
   - Run the script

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