-- Migration: 006_create_storage_buckets.sql
-- Description: Create storage buckets for media files
-- Date: 2024-12-19

-- Create media storage bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media', 
  true, -- Public bucket for photos/videos
  52428800, -- 50MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/quicktime']
) ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage policies for media bucket
-- Allow authenticated users to upload to their own folder
CREATE POLICY "Users can upload their own media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'media' AND
    (auth.uid()::text = (string_to_array(name, '/'))[1] OR
     (string_to_array(name, '/'))[1] = 'test-photos')
  );

-- Allow anyone to view media (public bucket)
CREATE POLICY "Media files are publicly accessible" ON storage.objects
  FOR SELECT USING (bucket_id = 'media');

-- Allow users to update their own media
CREATE POLICY "Users can update their own media" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'media' AND
    auth.uid()::text = (string_to_array(name, '/'))[1]
  ) WITH CHECK (
    bucket_id = 'media' AND
    auth.uid()::text = (string_to_array(name, '/'))[1]
  );

-- Allow users to delete their own media
CREATE POLICY "Users can delete their own media" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'media' AND
    auth.uid()::text = (string_to_array(name, '/'))[1]
  ); 