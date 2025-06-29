import { supabase } from '../src/services/supabase.js';
import { generateEmbeddings, chunkText } from '../src/services/rag.js';
import fetch from 'node-fetch';

// Process embeddings for documents that don't have them
async function processDocumentEmbeddings() {
  console.log('Fetching documents without embeddings...');
  
  // Get all documents without embeddings
  const { data: documents, error } = await supabase
    .from('documents')
    .select('id, filename, file_url, description, group_id')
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
      
      // Use the same logic as the app's RAG service
      const fullText = `${doc.filename}\n\n${content}`;
      
      // Generate main embedding
      console.log('Generating document embedding...');
      const [docEmbedding] = await generateEmbeddings([fullText.substring(0, 8000)]);
      
      // Chunk the content
      const chunks = chunkText(content);
      console.log(`Created ${chunks.length} chunks`);
      
      // Generate chunk embeddings (limit to 20 chunks to avoid rate limits)
      const chunksToProcess = chunks.slice(0, 20);
      const chunkEmbeddings = [];
      
      for (let i = 0; i < chunksToProcess.length; i++) {
        console.log(`Processing chunk ${i + 1}/${chunksToProcess.length}...`);
        const [embedding] = await generateEmbeddings([chunksToProcess[i]]);
        chunkEmbeddings.push({
          chunk_index: i,
          text: chunksToProcess[i],
          embedding: embedding
        });
        
        // Small delay to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      // Update the document
      const { error: updateError } = await supabase
        .from('documents')
        .update({
          embeddings: JSON.stringify(docEmbedding),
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
    
    // Rate limiting between documents
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n✅ All documents processed!');
}

// Run the script
console.log('Starting embedding fix process...\n');
processDocumentEmbeddings().catch(console.error); 