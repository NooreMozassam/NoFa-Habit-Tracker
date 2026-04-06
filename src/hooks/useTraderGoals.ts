import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface TraderGoal {
  id: string;
  userId: string;
  title: string;
  targetDate: string;
  status: 'pending' | 'achieved' | 'failed';
  completedAt: string | null;
  createdAt: string;
}

function mapGoal(row: any): TraderGoal {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    targetDate: row.target_date,
    status: row.status,
    completedAt: row.completed_at,
    createdAt: row.created_at,
  };
}

export function useTraderGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<TraderGoal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGoals = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('trader_goals')
      .select('id, user_id, title, target_date, status, completed_at, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (!error) setGoals((data || []).map(mapGoal));
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  const addGoal = useCallback(async (title: string, targetDate: string) => {
    if (!user) return;
    const { error } = await supabase.from('trader_goals').insert({
      user_id: user.id, title, target_date: targetDate,
    });
    if (error) { toast.error('Failed to create goal'); return; }
    toast.success('Goal created!');
    await fetchGoals();
  }, [user, fetchGoals]);

  const achieveGoal = useCallback(async (id: string) => {
    const { error } = await supabase.from('trader_goals').update({
      status: 'achieved', completed_at: new Date().toISOString(),
    }).eq('id', id);
    if (error) { toast.error('Failed to update goal'); return; }
    toast.success('Goal achieved! 🎉');
    await fetchGoals();
  }, [fetchGoals]);

  const failGoal = useCallback(async (id: string) => {
    const { error } = await supabase.from('trader_goals').update({
      status: 'failed', completed_at: new Date().toISOString(),
    }).eq('id', id);
    if (error) { toast.error('Failed to update goal'); return; }
    await fetchGoals();
  }, [fetchGoals]);

  const deleteGoal = useCallback(async (id: string) => {
    const { error } = await supabase.from('trader_goals').delete().eq('id', id);
    if (error) { toast.error('Failed to delete goal'); return; }
    toast.success('Goal deleted');
    await fetchGoals();
  }, [fetchGoals]);

  const pendingGoals = goals.filter(g => g.status === 'pending');
  const achievedGoals = goals.filter(g => g.status === 'achieved');
  const failedGoals = goals.filter(g => g.status === 'failed');

  return { goals, loading, pendingGoals, achievedGoals, failedGoals, addGoal, achieveGoal, failGoal, deleteGoal };
}
