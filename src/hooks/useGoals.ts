import { useState, useEffect } from 'react';
import { Goal } from '@/types/goal';

const STORAGE_KEY = 'nofa-goals';

export const useGoals = () => {
  const [goals, setGoals] = useState<Goal[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: Goal[] = JSON.parse(stored);
      // Auto-fail expired pending goals
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      const updated = parsed.map(goal => {
        if (goal.status === 'pending' && new Date(goal.deadline) < today) {
          return { ...goal, status: 'failed' as const, completedAt: new Date().toISOString() };
        }
        return goal;
      });
      setGoals(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  }, []);

  const saveGoals = (newGoals: Goal[]) => {
    setGoals(newGoals);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newGoals));
  };

  const addGoal = (title: string, description: string, deadline: string) => {
    const newGoal: Goal = {
      id: Date.now().toString(),
      title,
      description,
      deadline,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    saveGoals([...goals, newGoal]);
  };

  const achieveGoal = (id: string) => {
    const updated = goals.map(goal =>
      goal.id === id ? { ...goal, status: 'achieved' as const, completedAt: new Date().toISOString() } : goal
    );
    saveGoals(updated);
  };

  const deleteGoal = (id: string) => {
    saveGoals(goals.filter(goal => goal.id !== id));
  };

  const pendingGoals = goals.filter(g => g.status === 'pending');
  const achievedGoals = goals.filter(g => g.status === 'achieved');
  const failedGoals = goals.filter(g => g.status === 'failed');

  return { goals, pendingGoals, achievedGoals, failedGoals, addGoal, achieveGoal, deleteGoal };
};
