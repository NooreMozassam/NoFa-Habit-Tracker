
-- Trader pre-trade checklists
CREATE TABLE public.trader_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  market_bias_defined boolean NOT NULL DEFAULT false,
  key_levels_marked boolean NOT NULL DEFAULT false,
  news_checked boolean NOT NULL DEFAULT false,
  risk_per_trade numeric,
  max_daily_loss numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, date)
);

ALTER TABLE public.trader_checklists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own checklists" ON public.trader_checklists FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checklists" ON public.trader_checklists FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own checklists" ON public.trader_checklists FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own checklists" ON public.trader_checklists FOR DELETE USING (auth.uid() = user_id);

-- Trades table (includes post-trade review fields)
CREATE TABLE public.trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  checklist_id uuid REFERENCES public.trader_checklists(id) ON DELETE SET NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  setup_followed boolean NOT NULL,
  entry_followed boolean NOT NULL,
  stop_loss_used boolean NOT NULL,
  risk_percent numeric NOT NULL,
  risk_reward_ratio numeric NOT NULL,
  emotion_before text NOT NULL,
  emotion_after text NOT NULL,
  result text NOT NULL CHECK (result IN ('win', 'loss', 'breakeven')),
  discipline_score numeric,
  review_completed boolean NOT NULL DEFAULT false,
  is_aplus_setup boolean,
  main_mistake text,
  improvement text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own trades" ON public.trades FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trades" ON public.trades FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trades" ON public.trades FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trades" ON public.trades FOR DELETE USING (auth.uid() = user_id);
