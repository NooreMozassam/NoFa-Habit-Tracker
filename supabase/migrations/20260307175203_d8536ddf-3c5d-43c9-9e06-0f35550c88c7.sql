-- Fix all RESTRICTIVE RLS policies to PERMISSIVE across all tables

-- ===== goals =====
DROP POLICY IF EXISTS "Users can view own goals" ON public.goals;
DROP POLICY IF EXISTS "Users can insert own goals" ON public.goals;
DROP POLICY IF EXISTS "Users can update own goals" ON public.goals;
DROP POLICY IF EXISTS "Users can delete own goals" ON public.goals;
CREATE POLICY "Users can view own goals" ON public.goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own goals" ON public.goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own goals" ON public.goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own goals" ON public.goals FOR DELETE USING (auth.uid() = user_id);

-- ===== habits =====
DROP POLICY IF EXISTS "Users can view own habits" ON public.habits;
DROP POLICY IF EXISTS "Users can insert own habits" ON public.habits;
DROP POLICY IF EXISTS "Users can update own habits" ON public.habits;
DROP POLICY IF EXISTS "Users can delete own habits" ON public.habits;
CREATE POLICY "Users can view own habits" ON public.habits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own habits" ON public.habits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own habits" ON public.habits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own habits" ON public.habits FOR DELETE USING (auth.uid() = user_id);

-- ===== habit_completions =====
DROP POLICY IF EXISTS "Users can view own completions" ON public.habit_completions;
DROP POLICY IF EXISTS "Users can insert own completions" ON public.habit_completions;
DROP POLICY IF EXISTS "Users can delete own completions" ON public.habit_completions;
CREATE POLICY "Users can view own completions" ON public.habit_completions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own completions" ON public.habit_completions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own completions" ON public.habit_completions FOR DELETE USING (auth.uid() = user_id);

-- ===== journal_entries =====
DROP POLICY IF EXISTS "Users can view own entries" ON public.journal_entries;
DROP POLICY IF EXISTS "Users can insert own entries" ON public.journal_entries;
DROP POLICY IF EXISTS "Users can update own entries" ON public.journal_entries;
DROP POLICY IF EXISTS "Users can delete own entries" ON public.journal_entries;
CREATE POLICY "Users can view own entries" ON public.journal_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own entries" ON public.journal_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own entries" ON public.journal_entries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own entries" ON public.journal_entries FOR DELETE USING (auth.uid() = user_id);

-- ===== notes =====
DROP POLICY IF EXISTS "Users can view own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can insert own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can update own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can delete own notes" ON public.notes;
CREATE POLICY "Users can view own notes" ON public.notes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own notes" ON public.notes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own notes" ON public.notes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own notes" ON public.notes FOR DELETE USING (auth.uid() = user_id);

-- ===== profiles =====
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- ===== trader_checklists =====
DROP POLICY IF EXISTS "Users can view own checklists" ON public.trader_checklists;
DROP POLICY IF EXISTS "Users can insert own checklists" ON public.trader_checklists;
DROP POLICY IF EXISTS "Users can update own checklists" ON public.trader_checklists;
DROP POLICY IF EXISTS "Users can delete own checklists" ON public.trader_checklists;
CREATE POLICY "Users can view own checklists" ON public.trader_checklists FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checklists" ON public.trader_checklists FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own checklists" ON public.trader_checklists FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own checklists" ON public.trader_checklists FOR DELETE USING (auth.uid() = user_id);

-- ===== trader_goals =====
DROP POLICY IF EXISTS "Users can view own trader goals" ON public.trader_goals;
DROP POLICY IF EXISTS "Users can insert own trader goals" ON public.trader_goals;
DROP POLICY IF EXISTS "Users can update own trader goals" ON public.trader_goals;
DROP POLICY IF EXISTS "Users can delete own trader goals" ON public.trader_goals;
CREATE POLICY "Users can view own trader goals" ON public.trader_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trader goals" ON public.trader_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trader goals" ON public.trader_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trader goals" ON public.trader_goals FOR DELETE USING (auth.uid() = user_id);

-- ===== trader_journal =====
DROP POLICY IF EXISTS "Users can view own trader journal" ON public.trader_journal;
DROP POLICY IF EXISTS "Users can insert own trader journal" ON public.trader_journal;
DROP POLICY IF EXISTS "Users can update own trader journal" ON public.trader_journal;
DROP POLICY IF EXISTS "Users can delete own trader journal" ON public.trader_journal;
CREATE POLICY "Users can view own trader journal" ON public.trader_journal FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trader journal" ON public.trader_journal FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trader journal" ON public.trader_journal FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trader journal" ON public.trader_journal FOR DELETE USING (auth.uid() = user_id);

-- ===== trader_notes =====
DROP POLICY IF EXISTS "Users can view own trader notes" ON public.trader_notes;
DROP POLICY IF EXISTS "Users can insert own trader notes" ON public.trader_notes;
DROP POLICY IF EXISTS "Users can update own trader notes" ON public.trader_notes;
DROP POLICY IF EXISTS "Users can delete own trader notes" ON public.trader_notes;
CREATE POLICY "Users can view own trader notes" ON public.trader_notes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trader notes" ON public.trader_notes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trader notes" ON public.trader_notes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trader notes" ON public.trader_notes FOR DELETE USING (auth.uid() = user_id);

-- ===== trades =====
DROP POLICY IF EXISTS "Users can view own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can insert own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can update own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can delete own trades" ON public.trades;
CREATE POLICY "Users can view own trades" ON public.trades FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own trades" ON public.trades FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own trades" ON public.trades FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own trades" ON public.trades FOR DELETE USING (auth.uid() = user_id);

-- ===== Make journal-attachments bucket private =====
UPDATE storage.buckets SET public = false WHERE id = 'journal-attachments';
