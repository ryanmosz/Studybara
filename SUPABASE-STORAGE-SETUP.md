# Supabase Storage Bucket Setup Instructions

## Overview
You need to create two storage buckets in your Supabase project for Studybara:
- **media** - For photos and videos
- **documents** - For text files (.txt)

## Step-by-Step Instructions

### 1. Access Supabase Dashboard
- Go to [https://supabase.com](https://supabase.com)
- Click "Sign In" and log in with your credentials
- You'll see your projects list

### 2. Open Your Project
- Click on your Studybara project (should show the project URL)
- This opens the project dashboard

### 3. Navigate to Storage
- In the left sidebar, find and click **"Storage"**
- You'll see the storage overview page

### 4. Create Media Bucket
- Click the green **"New bucket"** button
- In the dialog that appears:
  - **Bucket name**: Enter `media` (all lowercase)
  - **Public bucket**: Leave UNCHECKED (this keeps it private)
  - **File size limit**: Leave default (50MB)
  - **Allowed MIME types**: Leave empty (allows all types)
- Click **"Create bucket"**

### 5. Create Documents Bucket
- Click **"New bucket"** again
- In the dialog:
  - **Bucket name**: Enter `documents` (all lowercase)
  - **Public bucket**: Leave UNCHECKED (private)
  - **File size limit**: Can reduce to 10MB if desired (text files are small)
  - **Allowed MIME types**: Optionally enter `text/plain` to restrict to .txt files only
- Click **"Create bucket"**

### 6. Verify Setup
You should now see both buckets listed:
- ✅ media (private)
- ✅ documents (private)

### 7. RLS Policies (Already Applied)
The Row Level Security policies for these buckets were already set up in the migrations:
- Users can upload to their own folders
- Users can view files in groups they belong to

## Bucket URLs
Once created, your buckets will be accessible at:
- `https://[your-project-ref].supabase.co/storage/v1/object/media/[path]`
- `https://[your-project-ref].supabase.co/storage/v1/object/documents/[path]`

## Testing Upload (Optional)
You can test by uploading a file directly in the dashboard:
1. Click on either bucket
2. Click "Upload files"
3. Select a test file
4. The file should appear in the bucket

## Important Notes
- Both buckets must be **private** for security
- The app handles all authentication for file access
- Files are organized by user ID and group ID in the code
- Maximum file sizes can be adjusted later if needed

## Troubleshooting
If you can't create buckets:
- Ensure you have admin access to the project
- Check if you've reached storage limits on free tier
- Try refreshing the page and logging in again

That's it! Your storage buckets are now ready for the Studybara app. 