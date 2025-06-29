import { supabase } from '../src/services/supabase.js';
import { processDocument } from '../src/services/rag-langchain.js';
import fetch from 'node-fetch';

async function fixExistingDocumentEmbeddings() {
  console.log('🔧 Quick fix for existing document embeddings\n');
  
  // Get documents without embeddings in Pinecone
  const { data: documents, error } = await supabase
    .from('documents')
    .select('id, filename, file_url, group_id, uploaded_by')
    .order('created_at', { ascending: false })
    .limit(20); // Process up to 20 documents

  if (error) {
    console.error('Error fetching documents:', error);
    return;
  }

  console.log(`Found ${documents.length} recent documents to check\n`);

  let processedCount = 0;

  for (const doc of documents) {
    console.log(`\nChecking: ${doc.filename}`);
    
    try {
      // Download the document content
      const response = await fetch(doc.file_url);
      if (!response.ok) {
        console.error(`❌ Failed to download: ${response.statusText}`);
        continue;
      }
      
      const content = await response.text();
      console.log(`📄 Downloaded ${content.length} characters`);
      
      // Process document for RAG (this will check if embeddings already exist in Pinecone)
      console.log('🔄 Processing embeddings...');
      await processDocument(content, {
        documentId: doc.id,
        groupId: doc.group_id,
        filename: doc.filename,
        uploadedBy: doc.uploaded_by || 'system',
        documentType: 'educational'
      });
      
      processedCount++;
      console.log('✅ Embeddings processed successfully');
      
    } catch (error) {
      console.error(`❌ Error processing ${doc.filename}:`, error.message);
    }
    
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log(`\n✅ Processing complete! Processed ${processedCount}/${documents.length} documents.`);
  console.log('\nThe RAG system should now work properly for these documents.');
}

// Run the script
fixExistingDocumentEmbeddings().catch(console.error); 