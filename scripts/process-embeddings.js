import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import * as fs from 'fs/promises';
import * as path from 'path';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const openaiApiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

if (!supabaseUrl || !supabaseServiceKey || !openaiApiKey) {
  console.error('Missing required environment variables');
  console.error('EXPO_PUBLIC_SUPABASE_URL:', !!supabaseUrl);
  console.error('SUPABASE_SERVICE_ROLE_KEY:', !!supabaseServiceKey);
  console.error('EXPO_PUBLIC_OPENAI_API_KEY:', !!openaiApiKey);
  process.exit(1);
}

// Initialize clients
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const openai = new OpenAI({
  apiKey: openaiApiKey,
});

// Chunk text into smaller pieces for better RAG performance
function chunkText(text, maxChunkSize = 1000) {
  const chunks = [];
  const sentences = text.split(/[.!?]+/);
  let currentChunk = '';

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxChunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += (currentChunk ? '. ' : '') + sentence;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

// Generate embeddings for a text
async function generateEmbedding(text) {
  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-ada-002',
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.error('Error generating embedding:', error);
    throw error;
  }
}

// Process embeddings for existing documents
async function processExistingDocuments() {
  console.log('Processing existing documents without embeddings...');
  
  // Get documents without embeddings
  const { data: documents, error } = await supabase
    .from('documents')
    .select('id, filename, file_url, description')
    .is('embeddings', null);

  if (error) {
    console.error('Error fetching documents:', error);
    return;
  }

  console.log(`Found ${documents.length} documents without embeddings`);

  for (const doc of documents) {
    console.log(`\nProcessing: ${doc.filename}`);
    
    try {
      // Download the document content
      const response = await fetch(doc.file_url);
      if (!response.ok) {
        console.error(`Failed to download ${doc.filename}: ${response.statusText}`);
        continue;
      }
      
      const content = await response.text();
      console.log(`Downloaded ${content.length} characters`);
      
      // Use description + content for better context
      const fullText = `${doc.filename}\n\n${doc.description}\n\n${content}`;
      
      // Generate embedding for the full document
      console.log('Generating document embedding...');
      const docEmbedding = await generateEmbedding(fullText.substring(0, 8000)); // Limit size
      
      // Chunk the content
      const chunks = chunkText(content);
      console.log(`Created ${chunks.length} chunks`);
      
      // Generate embeddings for each chunk
      const chunkEmbeddings = [];
      for (let i = 0; i < chunks.length; i++) {
        console.log(`Generating embedding for chunk ${i + 1}/${chunks.length}...`);
        const embedding = await generateEmbedding(chunks[i]);
        chunkEmbeddings.push({
          chunk_index: i,
          text: chunks[i],
          embedding: embedding
        });
      }
      
      // Update the document with embeddings
      const { error: updateError } = await supabase
        .from('documents')
        .update({
          embeddings: docEmbedding,
          embedding_chunks: chunkEmbeddings
        })
        .eq('id', doc.id);
      
      if (updateError) {
        console.error(`Error updating document ${doc.filename}:`, updateError);
      } else {
        console.log(`✅ Successfully processed ${doc.filename}`);
      }
      
    } catch (error) {
      console.error(`Error processing ${doc.filename}:`, error);
    }
    
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

// Upload new educational content
async function uploadEducationalContent() {
  console.log('\nUploading educational content files...');
  
  // Get a test group to upload to
  const { data: groups, error: groupError } = await supabase
    .from('groups')
    .select('id, name')
    .limit(1);
  
  if (groupError || !groups.length) {
    console.error('No groups found to upload documents to');
    return;
  }
  
  const targetGroup = groups[0];
  console.log(`Uploading to group: ${targetGroup.name} (${targetGroup.id})`);
  
  // Get a user to be the uploader
  const { data: { users }, error: userError } = await supabase.auth.admin.listUsers();
  if (userError || !users.length) {
    console.error('No users found');
    return;
  }
  
  const uploader = users[0];
  console.log(`Uploading as user: ${uploader.email}`);
  
  // Read all files from documents directory
  const documentsDir = path.join(process.cwd(), 'documents');
  const files = await fs.readdir(documentsDir);
  const txtFiles = files.filter(f => f.endsWith('.txt'));
  
  console.log(`Found ${txtFiles.length} educational files to upload`);
  
  for (const filename of txtFiles) {
    console.log(`\nUploading ${filename}...`);
    
    try {
      // Read file content
      const filePath = path.join(documentsDir, filename);
      const content = await fs.readFile(filePath, 'utf-8');
      const stats = await fs.stat(filePath);
      
      // Create a descriptive summary
      const firstParagraph = content.split('\n\n')[0];
      const description = `${filename}\n\n${firstParagraph.substring(0, 500)}...`;
      
      // Upload to Supabase storage
      const storageFileName = `${targetGroup.id}/${Date.now()}_${filename}`;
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
      
      // Generate embeddings
      console.log('Generating embeddings...');
      const fullText = `${filename}\n\n${content}`;
      const docEmbedding = await generateEmbedding(fullText.substring(0, 8000));
      
      // Chunk the content
      const chunks = chunkText(content);
      console.log(`Created ${chunks.length} chunks`);
      
      // Generate chunk embeddings
      const chunkEmbeddings = [];
      for (let i = 0; i < Math.min(chunks.length, 10); i++) { // Limit to 10 chunks for demo
        const embedding = await generateEmbedding(chunks[i]);
        chunkEmbeddings.push({
          chunk_index: i,
          text: chunks[i],
          embedding: embedding
        });
      }
      
      // Create document record
      const { data: doc, error: docError } = await supabase
        .from('documents')
        .insert({
          group_id: targetGroup.id,
          uploaded_by: uploader.id,
          filename: filename,
          description: description,
          file_url: publicUrl,
          file_size: stats.size,
          embeddings: docEmbedding,
          embedding_chunks: chunkEmbeddings
        })
        .select()
        .single();
      
      if (docError) {
        console.error(`Failed to create document record for ${filename}:`, docError);
      } else {
        console.log(`✅ Successfully uploaded ${filename}`);
        
        // Create a message for the document
        const { error: msgError } = await supabase
          .from('messages')
          .insert({
            group_id: targetGroup.id,
            sender_id: uploader.id,
            content_type: 'document',
            text_content: `Uploaded: ${filename}`,
            document_id: doc.id
          });
        
        if (msgError) {
          console.error('Failed to create message:', msgError);
        }
      }
      
    } catch (error) {
      console.error(`Error processing ${filename}:`, error);
    }
    
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

// Main function
async function main() {
  console.log('Starting document embedding process...\n');
  
  // First process existing documents
  await processExistingDocuments();
  
  // Then upload new educational content
  await uploadEducationalContent();
  
  console.log('\n✅ Document processing complete!');
}

// Run the script
main().catch(console.error); 