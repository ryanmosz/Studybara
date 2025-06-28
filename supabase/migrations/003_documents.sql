-- Migration: 003_documents.sql
-- Description: Create documents table for file metadata storage
-- Date: 2024-12-19

-- Create documents table
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES auth.users(id),
  filename TEXT NOT NULL,
  description TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for document queries
CREATE INDEX IF NOT EXISTS idx_documents_group_id ON documents(group_id);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_by ON documents(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at DESC);

-- Enable RLS on documents
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users see group documents" ON documents;
DROP POLICY IF EXISTS "Users can upload documents" ON documents;
DROP POLICY IF EXISTS "Users can update own documents" ON documents;
DROP POLICY IF EXISTS "Users can delete own documents" ON documents;
DROP POLICY IF EXISTS "Admins can delete group documents" ON documents;

-- RLS Policies for documents
-- Users can see documents in their groups
CREATE POLICY "Users see group documents" ON documents
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = documents.group_id
      AND group_members.user_id = auth.uid()
    )
  );

-- Users can upload documents to their groups
CREATE POLICY "Users can upload documents" ON documents
  FOR INSERT WITH CHECK (
    uploaded_by = auth.uid() AND
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = documents.group_id
      AND group_members.user_id = auth.uid()
    )
  );

-- Document uploaders can update their own documents (e.g., description)
CREATE POLICY "Users can update own documents" ON documents
  FOR UPDATE USING (uploaded_by = auth.uid());

-- Document uploaders can delete their own documents
CREATE POLICY "Users can delete own documents" ON documents
  FOR DELETE USING (uploaded_by = auth.uid());

-- Group admins can delete any document in their group
CREATE POLICY "Admins can delete group documents" ON documents
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = documents.group_id
      AND group_members.user_id = auth.uid()
      AND group_members.is_admin = true
    )
  );

-- Storage bucket policies (reference only - create buckets via Dashboard)
-- Note: These policies would be applied to the storage.objects table
-- CREATE POLICY "Users can upload to documents bucket" ON storage.objects
--   FOR INSERT WITH CHECK (
--     bucket_id = 'documents' AND
--     auth.uid()::text = (storage.foldername(name))[1]
--   );

-- CREATE POLICY "Users can view documents in their groups" ON storage.objects
--   FOR SELECT USING (
--     bucket_id = 'documents' AND
--     EXISTS (
--       SELECT 1 FROM documents d
--       JOIN group_members gm ON gm.group_id = d.group_id
--       WHERE d.file_url LIKE '%' || storage.objects.name || '%'
--       AND gm.user_id = auth.uid()
--     )
--   );

-- Helper function to get document count for a group
CREATE OR REPLACE FUNCTION get_group_document_count(p_group_id UUID)
RETURNS INTEGER AS $$
DECLARE
  doc_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO doc_count
  FROM documents
  WHERE group_id = p_group_id;
  
  RETURN doc_count;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Helper function to get total storage used by a group (in bytes)
CREATE OR REPLACE FUNCTION get_group_storage_used(p_group_id UUID)
RETURNS BIGINT AS $$
DECLARE
  total_size BIGINT;
BEGIN
  SELECT COALESCE(SUM(file_size), 0) INTO total_size
  FROM documents
  WHERE group_id = p_group_id;
  
  RETURN total_size;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER; 