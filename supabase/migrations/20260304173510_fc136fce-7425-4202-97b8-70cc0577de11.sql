-- Add priority and order_index to goals
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS priority text DEFAULT 'medium';
ALTER TABLE public.goals ADD COLUMN IF NOT EXISTS order_index integer DEFAULT 0;

-- Add order_index to notes
ALTER TABLE public.notes ADD COLUMN IF NOT EXISTS order_index integer DEFAULT 0;