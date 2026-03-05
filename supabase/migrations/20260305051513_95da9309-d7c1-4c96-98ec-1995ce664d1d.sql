
-- Create trader_journal table
CREATE TABLE public.trader_journal (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  pair TEXT NOT NULL,
  direction TEXT NOT NULL,
  entry_price NUMERIC NOT NULL,
  stop_loss NUMERIC NOT NULL,
  take_profit NUMERIC NOT NULL,
  result TEXT NOT NULL,
  mistake_tag TEXT,
  mistake_notes TEXT,
  emotion_before TEXT NOT NULL,
  emotion_after TEXT NOT NULL,
  chart_image_url TEXT,
  trade_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.trader_journal ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own trader journal" ON public.trader_journal FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trader journal" ON public.trader_journal FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trader journal" ON public.trader_journal FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trader journal" ON public.trader_journal FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Create trader_notes table
CREATE TABLE public.trader_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.trader_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own trader notes" ON public.trader_notes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trader notes" ON public.trader_notes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trader notes" ON public.trader_notes FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trader notes" ON public.trader_notes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Create trader_goals table
CREATE TABLE public.trader_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  target_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.trader_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own trader goals" ON public.trader_goals FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trader goals" ON public.trader_goals FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trader goals" ON public.trader_goals FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trader goals" ON public.trader_goals FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Create storage bucket for trader chart screenshots
INSERT INTO storage.buckets (id, name, public) VALUES ('trader-charts', 'trader-charts', true);

-- Storage policies for trader-charts bucket
CREATE POLICY "Users can upload trader charts" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'trader-charts' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users can view trader charts" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'trader-charts');
CREATE POLICY "Public can view trader charts" ON storage.objects FOR SELECT TO anon USING (bucket_id = 'trader-charts');
CREATE POLICY "Users can delete own trader charts" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'trader-charts' AND (storage.foldername(name))[1] = auth.uid()::text);
