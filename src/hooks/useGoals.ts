import { useState, useEffect, useCallback } from 'react';
import { Goal, GoalPriority } from '@/types/goal';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface DbGoal {
  id: string;
  title: string;
  description: string | null;
  deadline: string;
  status: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string | null;
  priority: string | null;
  order_index: number | null;
}

export const useGoals = () => {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setGoals([]);
      setLoading(false);
      return;
    }

    const fetchGoals = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('goals')
        .select('id, title, description, deadline, status, completed_at, created_at, updated_at, priority, order_index')
        .eq('user_id', user.id)
        .order('order_index', { ascending: true });

      if (data) {
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        
        const updatedGoals = data.map((g: DbGoal) => {
          if (g.status === 'pending' && new Date(g.deadline) < today) {
            supabase.from('goals').update({ 
              status: 'failed', 
              completed_at: new Date().toISOString() 
            }).eq('id', g.id);
            return {
              id: g.id,
              title: g.title,
              description: g.description || undefined,
              deadline: g.deadline,
              status: 'failed' as const,
              completedAt: new Date().toISOString(),
              createdAt: g.created_at,
              priority: (g.priority || 'medium') as GoalPriority,
              orderIndex: g.order_index ?? 0,
            };
          }
          return {
            id: g.id,
            title: g.title,
            description: g.description || undefined,
            deadline: g.deadline,
            status: g.status as 'pending' | 'achieved' | 'failed',
            completedAt: g.completed_at || undefined,
            createdAt: g.created_at,
            priority: (g.priority || 'medium') as GoalPriority,
            orderIndex: g.order_index ?? 0,
          };
        });
        
        setGoals(updatedGoals);
      }
      setLoading(false);
    };

    fetchGoals();
  }, [user]);

  const addGoal = useCallback(async (title: string, description: string, deadline: string, priority: GoalPriority = 'medium') => {
    if (!user) return;

    const { data, error } = await supabase
      .from('goals')
      .insert({ user_id: user.id, title, description: description || null, deadline, priority, order_index: goals.length })
      .select()
      .single();

    if (data && !error) {
      setGoals(prev => [{
        id: data.id,
        title: data.title,
        description: data.description || undefined,
        deadline: data.deadline,
        status: 'pending' as const,
        createdAt: data.created_at,
        priority: (data.priority || 'medium') as GoalPriority,
        orderIndex: data.order_index ?? 0,
      }, ...prev]);
    }
  }, [user, goals.length]);

  const achieveGoal = useCallback(async (id: string) => {
    if (!user) return;
    const completedAt = new Date().toISOString();
    await supabase.from('goals').update({ status: 'achieved', completed_at: completedAt }).eq('id', id);
    setGoals(prev => prev.map(goal =>
      goal.id === id ? { ...goal, status: 'achieved' as const, completedAt } : goal
    ));
  }, [user]);

  const deleteGoal = useCallback(async (id: string) => {
    if (!user) return;
    await supabase.from('goals').delete().eq('id', id);
    setGoals(prev => prev.filter(goal => goal.id !== id));
  }, [user]);

  const updateGoal = useCallback(async (id: string, title: string, description?: string, priority?: GoalPriority) => {
    if (!user) return;
    const updateData: Record<string, unknown> = { 
      title, 
      description: description || null,
      updated_at: new Date().toISOString() 
    };
    if (priority) updateData.priority = priority;

    const { error } = await supabase.from('goals').update(updateData).eq('id', id);
    if (!error) {
      setGoals(prev => prev.map(goal =>
        goal.id === id ? { ...goal, title, description, ...(priority ? { priority } : {}) } : goal
      ));
    }
  }, [user]);

  const reorderGoals = useCallback(async (newGoals: Goal[]) => {
    if (!user) return;
    setGoals(newGoals);
    await Promise.all(
      newGoals.map((g, index) =>
        supabase.from('goals').update({ order_index: index }).eq('id', g.id)
      )
    );
  }, [user]);

  const pendingGoals = goals.filter(g => g.status === 'pending');
  const achievedGoals = goals.filter(g => g.status === 'achieved');
  const failedGoals = goals.filter(g => g.status === 'failed');

  return { goals, loading, pendingGoals, achievedGoals, failedGoals, addGoal, achieveGoal, deleteGoal, updateGoal, reorderGoals };
};
