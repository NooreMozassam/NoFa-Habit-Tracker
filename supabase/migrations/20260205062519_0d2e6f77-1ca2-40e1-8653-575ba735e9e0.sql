-- Create storage bucket for journal attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('journal-attachments', 'journal-attachments', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for journal attachments
CREATE POLICY "Users can view their own journal attachments"
ON storage.objects FOR SELECT
USING (bucket_id = 'journal-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own journal attachments"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'journal-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own journal attachments"
ON storage.objects FOR DELETE
USING (bucket_id = 'journal-attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Add attachments column to journal_entries table
ALTER TABLE public.journal_entries
ADD COLUMN IF NOT EXISTS attachments jsonb DEFAULT '[]'::jsonb;

-- Add updateGoal function to goals hook
ALTER TABLE public.goals
ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT now();