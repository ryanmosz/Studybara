import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function cleanupEmptyDocuments() {
  try {
    // Find the empty abraham_lincoln.txt document
    const { data: document, error } = await supabase
      .from('documents')
      .select('*')
      .eq('filename', 'abraham_lincoln.txt')
      .single();

    if (error || !document) {
      console.log('No abraham_lincoln.txt document found');
      return;
    }

    console.log('Found document:', document.id);
    console.log('File size in DB:', document.file_size);
    console.log('URL:', document.file_url);

    // Check if the file is actually empty
    const response = await fetch(document.file_url);
    const text = await response.text();
    console.log('Actual content length:', text.length);

    if (text.length === 0) {
      console.log('File is empty, cleaning up...');

      // Delete associated messages
      const { error: msgError } = await supabase
        .from('messages')
        .delete()
        .eq('document_id', document.id);

      if (msgError) {
        console.error('Error deleting messages:', msgError);
      }

      // Delete the document
      const { error: docError } = await supabase
        .from('documents')
        .delete()
        .eq('id', document.id);

      if (docError) {
        console.error('Error deleting document:', docError);
      } else {
        console.log('Document and messages cleaned up successfully');
      }
    } else {
      console.log('File has content, not deleting');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

cleanupEmptyDocuments(); 