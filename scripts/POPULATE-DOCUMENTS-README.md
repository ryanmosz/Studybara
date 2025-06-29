# Populating Missing Documents in Studybara

When testing the app, you may encounter documents that exist in the database but don't have corresponding files in storage. This causes 400 errors when trying to view them.

## Solutions

### 1. Automatic Placeholder Content (Already Implemented)
The DocumentViewer now automatically shows placeholder content when a file is missing in storage. No action needed - users will see helpful sample content instead of errors.

### 2. Browser Console Script (For Web Testing)
If testing in a web browser:

1. Log into the app as any user
2. Open browser developer console (F12)
3. Copy the entire contents of `scripts/populate-missing-documents.js`
4. Paste into console and press Enter
5. Run: `populateMissingDocuments()`

This will create actual files in storage for all missing documents.

### 3. In-App Admin Tool (Temporary)
For easier population while testing:

1. Import the PopulateDocuments component in any screen:
   ```tsx
   import { PopulateDocuments } from '../components/documents/PopulateDocuments';
   ```

2. Add it temporarily to the screen (e.g., at bottom of Documents tab):
   ```tsx
   <PopulateDocuments />
   ```

3. Tap the "Populate Missing Documents" button
4. Remove the component when done testing

### 4. Manual Upload
Simply upload new .txt files through the app's normal upload feature. These will work immediately.

## Why This Happens
The mock data created document records in the database but didn't upload actual files to Supabase storage due to authentication requirements. This is only an issue with the pre-populated test data.

## Best Practice
For production, always ensure documents are uploaded through the app's normal upload flow, which creates both the database record AND the storage file properly. 