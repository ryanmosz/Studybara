import { supabase } from '../src/services/supabase.js';
import { processDocument } from '../src/services/rag-langchain.js';
import * as fs from 'fs/promises';
import * as path from 'path';

// Target group ID - change this to the group you want to upload to
const TARGET_GROUP_ID = 'cb9db482-e0eb-47d0-af4c-3ee9ee78c59e'; // CS 101 Group

async function uploadEducationalContent() {
  console.log('Starting educational content upload...\n');
  
  // Get the user for uploading
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  
  if (userError || !user) {
    console.error('No authenticated user found. Please login first.');
    return;
  }
  
  console.log(`Uploading as user: ${user.email}`);
  console.log(`Target group: ${TARGET_GROUP_ID}\n`);
  
  // Read all files from documents directory
  const documentsDir = path.join(process.cwd(), 'documents');
  const files = await fs.readdir(documentsDir);
  const txtFiles = files.filter(f => f.endsWith('.txt'));
  
  console.log(`Found ${txtFiles.length} educational files to upload\n`);
  
  let successCount = 0;
  
  for (const filename of txtFiles) {
    console.log(`\nProcessing ${filename}...`);
    
    try {
      // Read file content
      const filePath = path.join(documentsDir, filename);
      const content = await fs.readFile(filePath, 'utf-8');
      const stats = await fs.stat(filePath);
      
      // Create a descriptive summary
      const lines = content.split('\n').filter(line => line.trim());
      const description = `${filename}\n\n${lines.slice(0, 10).join('\n')}...`;
      
      // Upload to Supabase storage
      const timestamp = Date.now();
      const storageFileName = `${TARGET_GROUP_ID}/${timestamp}_${filename}`;
      
      console.log('Uploading to storage...');
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(storageFileName, content, {
          contentType: 'text/plain',
          upsert: false
        });
      
      if (uploadError) {
        console.error(`Failed to upload ${filename} to storage:`, uploadError);
        continue;
      }
      
      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(storageFileName);
      
      console.log('Creating database record...');
      
      // Create document record
      const { data: doc, error: docError } = await supabase
        .from('documents')
        .insert({
          group_id: TARGET_GROUP_ID,
          uploaded_by: user.id,
          filename: filename,
          description: description,
          file_url: publicUrl,
          file_size: stats.size
        })
        .select()
        .single();
      
      if (docError) {
        console.error(`Failed to create document record for ${filename}:`, docError);
        continue;
      }
      
      console.log(`✅ Document created with ID: ${doc.id}`);
      
      // Process document for RAG (generate embeddings)
      console.log('Generating embeddings for RAG...');
      try {
        await processDocument(content, {
          documentId: doc.id,
          groupId: TARGET_GROUP_ID,
          filename: filename,
          uploadedBy: user.id,
          documentType: 'educational'
        });
        console.log('✅ Embeddings generated successfully');
      } catch (ragError) {
        console.error('Failed to generate embeddings:', ragError);
        // Continue even if embeddings fail
      }
      
      // Create a message for the document
      console.log('Creating message...');
      const { error: msgError } = await supabase
        .from('messages')
        .insert({
          group_id: TARGET_GROUP_ID,
          sender_id: user.id,
          content_type: 'document',
          text_content: `📚 Uploaded: ${filename}`,
          document_id: doc.id
        });
      
      if (msgError) {
        console.error('Failed to create message:', msgError);
      } else {
        console.log('✅ Message created');
      }
      
      successCount++;
      console.log(`✅ Successfully uploaded ${filename}`);
      
    } catch (error) {
      console.error(`Error processing ${filename}:`, error);
    }
    
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log(`\n✅ Upload complete! Successfully uploaded ${successCount}/${txtFiles.length} files.`);
  console.log('\nNext steps:');
  console.log('1. Open the app and go to the target group');
  console.log('2. Check the Documents tab to see uploaded files');
  console.log('3. Try the Study Guide Generator or Practice Questions');
}

// Run the script
uploadEducationalContent().catch(console.error); 