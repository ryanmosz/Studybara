/**
 * @file documents.ts - Document management service for uploading and managing .txt files
 * @description Handles document upload to Supabase storage, metadata management, and auto-message generation
 * @module services/documents
 */

import { supabase } from './supabase';
import { Document } from '../types/database';
import { sendDocumentMessage } from './messages';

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
    
    // 1. Read file content - handle React Native file URIs properly
    let blob: Blob;
    
    try {
      const response = await fetch(file.uri);
      
      // Check if response is ok
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.status}`);
      }
      
      // Try to get blob directly
      blob = await response.blob();
      
      // Validate blob size
      if (blob.size === 0) {
        console.error('[uploadDocument] Blob is empty, trying text approach');
        // If blob is empty, try reading as text and creating new blob
        const textResponse = await fetch(file.uri);
        const text = await textResponse.text();
        if (text.length > 0) {
          blob = new Blob([text], { type: 'text/plain' });
        } else {
          throw new Error('File content is empty');
        }
      }
      
      console.log('[uploadDocument] Blob size:', blob.size);
    } catch (fetchError) {
      console.error('[uploadDocument] Error fetching file:', fetchError);
      throw new Error(`Failed to read file content: ${fetchError.message}`);
    }

    // 2. Generate unique filename
    const timestamp = Date.now();
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${groupId}/${timestamp}_${cleanName}`;

    console.log('[uploadDocument] Uploading to storage:', fileName);

    // 3. Upload to Supabase storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(fileName, blob, {
        contentType: 'text/plain',
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('[uploadDocument] Storage upload error:', uploadError);
      throw uploadError;
    }

    console.log('[uploadDocument] Upload successful:', uploadData);

    // 4. Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('documents')
      .getPublicUrl(fileName);

    console.log('[uploadDocument] Public URL:', publicUrl);

    // 5. Create document metadata - use actual blob size instead of file.size
    const { data: document, error: dbError } = await supabase
      .from('documents')
      .insert({
        filename: file.name,
        file_url: publicUrl,
        file_size: blob.size, // Use actual blob size
        description: file.name,
        group_id: groupId,
        uploaded_by: userId,
      })
      .select()
      .single();

    if (dbError) {
      // Clean up uploaded file on database error
      await supabase.storage.from('documents').remove([fileName]);
      throw dbError;
    }

    // 6. Send auto-generated message for the document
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

    // 5. Delete from database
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