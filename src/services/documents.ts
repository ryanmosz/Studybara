/**
 * @file documents.ts - Document management service for uploading and managing .txt files
 * @description Handles document upload to Supabase storage, metadata management, and auto-message generation
 * @module services/documents
 */

import { supabase } from './supabase';
import { Document } from '../types/database';
import { sendDocumentMessage } from './messages';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';
import { processDocument, deleteDocumentEmbeddings } from './rag-langchain';

/**
 * Upload a document to Supabase storage and create metadata
 * @param file - File object with uri, name, and size
 * @param groupId - ID of the group to upload to
 * @param userId - ID of the user uploading
 * @returns Document metadata or throws error
 */
export async function uploadDocument(
  file: { uri: string; name: string; size: number },
  groupId: string,
  userId: string
): Promise<Document> {
  try {
    console.log('[uploadDocument] Starting upload:', file.name, 'size:', file.size);
    console.log('[uploadDocument] File URI:', file.uri);
    
    // 1. Read file content using Expo FileSystem as base64
    let base64Data: string;
    let textContent: string = '';
    
    try {
      // Read file as base64 (required for React Native)
      base64Data = await FileSystem.readAsStringAsync(file.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      console.log('[uploadDocument] Base64 data length:', base64Data.length);
      
      if (base64Data.length === 0) {
        throw new Error('File content is empty');
      }
      
      // Also read as text for RAG processing
      textContent = await FileSystem.readAsStringAsync(file.uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      
      console.log('[uploadDocument] Text content length:', textContent.length);
    } catch (fileError) {
      console.error('[uploadDocument] Error reading file:', fileError);
      throw new Error(`Failed to read file content: ${fileError.message}`);
    }

    // 2. Generate unique filename
    const timestamp = Date.now();
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${groupId}/${timestamp}_${cleanName}`;

    console.log('[uploadDocument] Uploading to storage:', fileName);

    // 3. Convert base64 to ArrayBuffer and upload
    const arrayBuffer = decode(base64Data);
    console.log('[uploadDocument] ArrayBuffer size:', arrayBuffer.byteLength);

    const { data: storageData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(fileName, arrayBuffer, {
        contentType: 'text/plain',
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('[uploadDocument] Storage upload error:', uploadError);
      throw uploadError;
    }

    console.log('[uploadDocument] Upload successful:', storageData);

    // 4. Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('documents')
      .getPublicUrl(fileName);

    console.log('[uploadDocument] Public URL:', publicUrl);

    // 5. Create document metadata in database (without embeddings)
    const documentData = {
      filename: file.name,
      file_url: publicUrl,
      file_size: arrayBuffer.byteLength,
      description: file.name,
      group_id: groupId,
      uploaded_by: userId,
    };

    const { data: document, error: dbError } = await supabase
      .from('documents')
      .insert(documentData)
      .select()
      .single();

    if (dbError) {
      // Clean up uploaded file on database error
      await supabase.storage.from('documents').remove([fileName]);
      throw dbError;
    }

    // 6. Process document with Pinecone RAG service
    try {
      console.log('[uploadDocument] Processing document with RAG service...');
      
      await processDocument(textContent, {
        documentId: document.id,
        groupId: groupId,
        filename: file.name,
        uploadedBy: userId,
        documentType: 'text', // You can make this dynamic based on file extension
      });
      
      console.log('[uploadDocument] RAG processing complete');
      console.log('[uploadDocument] Note: It may take 15-20 seconds before AI can answer questions about this document');
    } catch (ragError) {
      console.error('[uploadDocument] RAG processing error:', ragError);
      // Don't fail the upload if RAG processing fails - the document is still usable
      // Could implement a retry mechanism here
    }

    // 7. Send auto-generated message for the document
    await sendDocumentMessage(groupId, document.id, document.filename);

    return document;
  } catch (error) {
    console.error('Error uploading document:', error);
    throw error;
  }
}

/**
 * Fetch all documents for a group
 * @param groupId - ID of the group
 * @returns Array of documents with uploader profiles
 */
export async function getGroupDocuments(groupId: string) {
  try {
    // First get documents
    const { data: documents, error: docError } = await supabase
      .from('documents')
      .select('*')
      .eq('group_id', groupId)
      .order('created_at', { ascending: false });

    if (docError) throw docError;
    if (!documents || documents.length === 0) return [];

    // Get unique uploader IDs
    const uploaderIds = [...new Set(documents.map(doc => doc.uploaded_by).filter(Boolean))];

    // Fetch profiles for uploaders
    const { data: profiles, error: profileError } = await supabase
      .from('profiles')
      .select('id, display_name, email')
      .in('id', uploaderIds);

    if (profileError) {
      console.error('Error fetching uploader profiles:', profileError);
      // Return documents without uploader info if profiles fail
      return documents;
    }

    // Map profiles by ID for quick lookup
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

    // Combine documents with uploader info
    return documents.map(doc => ({
      ...doc,
      uploader: doc.uploaded_by ? profileMap.get(doc.uploaded_by) : undefined,
    }));
  } catch (error) {
    console.error('Error fetching documents:', error);
    throw error;
  }
}

/**
 * Fetch a single document by ID
 * @param documentId - ID of the document
 * @returns Document or null if not found
 */
export async function getDocumentById(documentId: string): Promise<Document | null> {
  try {
    const { data: document, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .single();

    if (error) {
      console.error('Error fetching document:', error);
      return null;
    }

    return document;
  } catch (error) {
    console.error('Error fetching document by ID:', error);
    return null;
  }
}

/**
 * Delete a document from storage and database
 * @param documentId - ID of the document to delete
 * @param userId - ID of the user deleting (for permission check)
 * @returns true if deleted, false if not authorized
 */
export async function deleteDocument(
  documentId: string,
  userId: string
): Promise<boolean> {
  try {
    // 1. Get document details
    const { data: document, error: fetchError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .single();

    if (fetchError) throw fetchError;

    // 2. Check if user has permission (uploader or group admin)
    if (document.uploaded_by !== userId) {
      console.log('User does not have permission to delete this document');
      return false;
    }

    // 3. Update any messages that reference this document
    const { error: updateError } = await supabase
      .from('messages')
      .update({ 
        document_id: null,
        text_content: `[Deleted] ${document.filename}`
      })
      .eq('document_id', documentId);

    if (updateError) {
      console.error('Error updating messages:', updateError);
      throw updateError;
    }

    // 4. Delete from storage
    const fileName = document.file_url.split('/').slice(-2).join('/');
    const { error: storageError } = await supabase.storage
      .from('documents')
      .remove([fileName]);

    if (storageError) {
      console.error('Error deleting from storage:', storageError);
      // Continue anyway - the file might already be gone
    }

    // 5. Delete embeddings from Pinecone
    try {
      await deleteDocumentEmbeddings(documentId, document.group_id);
      console.log('Document embeddings deleted from Pinecone');
    } catch (pineconeError) {
      console.error('Error deleting from Pinecone:', pineconeError);
      // Continue anyway - the document can still be deleted
    }

    // 6. Delete from database
    const { error: deleteError } = await supabase
      .from('documents')
      .delete()
      .eq('id', documentId);

    if (deleteError) throw deleteError;

    console.log('Document deleted successfully:', documentId);
    return true;
  } catch (error) {
    console.error('Error deleting document:', error);
    throw error;
  }
}

/**
 * Subscribe to real-time document updates for a group
 * @param groupId - ID of the group
 * @param onDocumentAdded - Callback when document is added
 * @param onDocumentDeleted - Callback when document is deleted
 * @returns Unsubscribe function
 */
export function subscribeToDocuments(
  groupId: string,
  onDocumentAdded: (document: Document) => void,
  onDocumentDeleted: (documentId: string) => void
) {
  const channel = supabase
    .channel(`documents:${groupId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'documents',
        filter: `group_id=eq.${groupId}`,
      },
      (payload) => {
        onDocumentAdded(payload.new as Document);
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: 'documents',
        filter: `group_id=eq.${groupId}`,
      },
      (payload) => {
        onDocumentDeleted(payload.old.id);
      }
    )
    .subscribe();

  // Return unsubscribe function
  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Fetch document content from storage
 * @param fileUrl - The file URL from document metadata
 * @returns Document text content or null if not found
 */
export async function getDocumentContent(fileUrl: string): Promise<string | null> {
  try {
    console.log('[getDocumentContent] Fetching content from:', fileUrl);
    
    // For React Native, it's simpler to fetch directly from the public URL
    // This avoids blob handling issues
    try {
      console.log('[getDocumentContent] Using direct fetch from public URL');
      const response = await fetch(fileUrl);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();
      console.log('[getDocumentContent] Content retrieved via fetch! Length:', text.length);
      return text;
      
    } catch (fetchError) {
      console.log('[getDocumentContent] Direct fetch failed, trying Supabase storage API:', fetchError);
      
      // Fallback to storage API if direct fetch fails
      const urlParts = fileUrl.split('/');
      const bucketName = 'documents';
      let filePath = urlParts.slice(-2).join('/'); // group_id/filename
      
      console.log('[getDocumentContent] Trying storage API with path:', filePath);
      let { data, error } = await supabase.storage
        .from(bucketName)
        .download(filePath);
      
      // If direct path fails, try to find the file
      if (error || !data) {
        console.log('[getDocumentContent] Direct path failed, searching for file...');
        
        // Extract group ID and filename
        const groupId = urlParts[urlParts.length - 2];
        const filename = urlParts[urlParts.length - 1];
        
        // List files in the group folder
        const { data: files, error: listError } = await supabase.storage
          .from(bucketName)
          .list(groupId, { limit: 1000 });
          
        if (!listError && files && files.length > 0) {
          // Try to find a matching file
          const cleanFilename = decodeURIComponent(filename);
          const baseFilename = cleanFilename.replace(/^\d+_/, ''); // Remove timestamp prefix
          
          // Look for exact match first
          let matchingFile = files.find(f => f.name === cleanFilename);
          
          // If not found, look for file ending with the base filename
          if (!matchingFile) {
            matchingFile = files.find(f => f.name.endsWith(baseFilename));
          }
          
          // If still not found, look for partial match
          if (!matchingFile) {
            const nameWithoutExt = baseFilename.replace('.txt', '');
            matchingFile = files.find(f => 
              f.name.includes(nameWithoutExt) && f.name.endsWith('.txt')
            );
          }
          
          if (matchingFile) {
            console.log('[getDocumentContent] Found matching file:', matchingFile.name);
            filePath = `${groupId}/${matchingFile.name}`;
            
            // Try downloading with the corrected path
            const result = await supabase.storage
              .from(bucketName)
              .download(filePath);
              
            data = result.data;
            error = result.error;
          }
        }
      }
      
      if (error || !data) {
        console.error('[getDocumentContent] Storage API download failed:', error);
        return null;
      }
      
      // In React Native, the download response might be different
      // Try multiple approaches to read the content
      console.log('[getDocumentContent] Download successful, data type:', typeof data);
      
      // Approach 1: If it's already a string
      if (typeof data === 'string') {
        console.log('[getDocumentContent] Data is already a string');
        return data;
      }
      
      // Approach 2: If it has a text() method
      if (data && typeof data.text === 'function') {
        console.log('[getDocumentContent] Using text() method');
        const text = await data.text();
        return text;
      }
      
      // Approach 3: Try to read as JSON which might contain the text
      if (data && typeof data === 'object') {
        console.log('[getDocumentContent] Data is object, checking for text property');
        // Sometimes Supabase returns the content directly in an object
        if ('text' in data) {
          return (data as any).text;
        }
        if ('data' in data) {
          return (data as any).data;
        }
      }
      
      console.error('[getDocumentContent] Unable to extract text from download response');
      console.log('[getDocumentContent] Response object keys:', data ? Object.keys(data) : 'null');
      return null;
    }
  } catch (error) {
    console.error('[getDocumentContent] Error fetching document content:', error);
    return null;
  }
} 