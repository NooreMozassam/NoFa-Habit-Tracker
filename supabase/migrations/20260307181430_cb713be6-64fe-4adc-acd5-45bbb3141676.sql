
-- Create trader_profiles table
CREATE TABLE public.trader_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  trading_style text DEFAULT 'day_trading',
  experience_level text DEFAULT 'beginner',
  preferred_market text DEFAULT 'forex',
  risk_per_trade numeric DEFAULT 1,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.trader_profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view own trader profile" ON public.trader_profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trader profile" ON public.trader_profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trader profile" ON public.trader_profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Auto-update updated_at
CREATE TRIGGER update_trader_profiles_updated_at
  BEFORE UPDATE ON public.trader_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
