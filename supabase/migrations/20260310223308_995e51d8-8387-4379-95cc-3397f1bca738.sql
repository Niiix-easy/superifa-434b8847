
-- Create storage bucket for campaign media
INSERT INTO storage.buckets (id, name, public)
VALUES ('campaign-media', 'campaign-media', true)
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to view campaign media
CREATE POLICY "Public can view campaign media"
ON storage.objects FOR SELECT
USING (bucket_id = 'campaign-media');

-- Allow admins to upload campaign media
CREATE POLICY "Admins can upload campaign media"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'campaign-media'
  AND public.has_role(auth.uid(), 'admin')
);

-- Allow admins to delete campaign media
CREATE POLICY "Admins can delete campaign media"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'campaign-media'
  AND public.has_role(auth.uid(), 'admin')
);
