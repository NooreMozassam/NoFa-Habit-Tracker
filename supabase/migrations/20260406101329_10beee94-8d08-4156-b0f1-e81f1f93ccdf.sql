
-- Performance indexes for scalability (100K-1M users)

-- habits: index on user_id for fast lookups
CREATE INDEX IF NOT EXISTS idx_habits_user_id ON public.habits (user_id);

-- habit_completions: composite index for date-range queries
CREATE INDEX IF NOT EXISTS idx_habit_completions_user_date ON public.habit_completions (user_id, completed_date DESC);
CREATE INDEX IF NOT EXISTS idx_habit_completions_habit_id ON public.habit_completions (habit_id);

-- goals: index on user_id
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON public.goals (user_id);
CREATE INDEX IF NOT EXISTS idx_goals_user_status ON public.goals (user_id, status);

-- journal_entries: index on user_id + date
CREATE INDEX IF NOT EXISTS idx_journal_entries_user_date ON public.journal_entries (user_id, date DESC);

-- notes: index on user_id
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON public.notes (user_id);

-- trades: indexes for user lookups and date filtering
CREATE INDEX IF NOT EXISTS idx_trades_user_id ON public.trades (user_id);
CREATE INDEX IF NOT EXISTS idx_trades_user_date ON public.trades (user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_trades_checklist_id ON public.trades (checklist_id);

-- trader_checklists: composite index for daily lookup
CREATE INDEX IF NOT EXISTS idx_trader_checklists_user_date ON public.trader_checklists (user_id, date);

-- trader_journal: index on user_id + trade_date
CREATE INDEX IF NOT EXISTS idx_trader_journal_user_date ON public.trader_journal (user_id, trade_date DESC);

-- trader_goals: index on user_id
CREATE INDEX IF NOT EXISTS idx_trader_goals_user_id ON public.trader_goals (user_id);

-- trader_notes: index on user_id
CREATE INDEX IF NOT EXISTS idx_trader_notes_user_id ON public.trader_notes (user_id);

-- trader_profiles: index on user_id
CREATE INDEX IF NOT EXISTS idx_trader_profiles_user_id ON public.trader_profiles (user_id);

-- profiles: already has primary key on id, no extra index needed

-- user_interface_settings: index on user_id  
CREATE INDEX IF NOT EXISTS idx_user_interface_settings_user_id ON public.user_interface_settings (user_id);
