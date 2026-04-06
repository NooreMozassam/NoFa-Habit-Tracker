import { useState, useEffect, useCallback, useRef } from 'react';
import { Habit, DayProgress, WeeklyStats } from '@/types/habit';
import { format, startOfWeek, addDays, isToday, parseISO, differenceInDays, isBefore, startOfDay, subDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

// App starts from January 1, 2026
const APP_START_DATE = new Date('2026-01-01');
const COMPLETIONS_WINDOW_DAYS = 90;

interface DbHabit {
  id: string;
  name: string;
  emoji: string;
  order_index: number;
  created_at: string;
}

interface DbCompletion {
  habit_id: string;
  completed_date: string;
}

export function useHabits() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<{ habitId: string; date: string; completed: boolean }[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => 
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const pendingOps = useRef<Promise<any>[]>([]);

  // Fetch habits and completions from database (limited to 90 days)
  useEffect(() => {
    if (!user) {
      setHabits([]);
      setCompletions([]);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      
      const windowStart = format(subDays(new Date(), COMPLETIONS_WINDOW_DAYS), 'yyyy-MM-dd');

      const [habitsResult, completionsResult] = await Promise.all([
        supabase
          .from('habits')
          .select('id, name, emoji, order_index, created_at')
          .eq('user_id', user.id)
          .order('order_index'),
        supabase
          .from('habit_completions')
          .select('habit_id, completed_date')
          .eq('user_id', user.id)
          .gte('completed_date', windowStart)
      ]);

      if (habitsResult.data) {
        setHabits(habitsResult.data.map((h: DbHabit) => ({
          id: h.id,
          name: h.name,
          emoji: h.emoji,
          createdAt: new Date(h.created_at),
        })));
      }

      if (completionsResult.data) {
        setCompletions(completionsResult.data.map((c: DbCompletion) => ({
          habitId: c.habit_id,
          date: c.completed_date,
          completed: true,
        })));
      }

      setLoading(false);
    };

    fetchData();
  }, [user]);

  const addHabit = useCallback(async (name: string, emoji: string) => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('habits')
      .insert({ user_id: user.id, name, emoji, order_index: habits.length })
      .select('id, name, emoji, created_at')
      .single();

    if (data && !error) {
      setHabits(prev => [...prev, {
        id: data.id,
        name: data.name,
        emoji: data.emoji,
        createdAt: new Date(data.created_at),
      }]);
    }
  }, [user, habits.length]);

  const removeHabit = useCallback(async (id: string) => {
    if (!user) return;
    
    await supabase.from('habits').delete().eq('id', id);
    setHabits(prev => prev.filter(h => h.id !== id));
    setCompletions(prev => prev.filter(c => c.habitId !== id));
  }, [user]);

  const editHabit = useCallback(async (id: string, name: string, emoji: string) => {
    if (!user) return;
    
    await supabase.from('habits').update({ name, emoji }).eq('id', id);
    setHabits(prev => prev.map(h => 
      h.id === id ? { ...h, name, emoji } : h
    ));
  }, [user]);

  const reorderHabits = useCallback(async (newHabits: Habit[]) => {
    if (!user) return;
    
    setHabits(newHabits);
    
    // Batch update order in database
    await Promise.all(
      newHabits.map((h, index) => 
        supabase.from('habits').update({ order_index: index }).eq('id', h.id)
      )
    );
  }, [user]);

  const isDateEditable = useCallback((dateStr: string): boolean => {
    const date = parseISO(dateStr);
    return isToday(date);
  }, []);

  const isPastDate = useCallback((dateStr: string): boolean => {
    const date = parseISO(dateStr);
    const today = startOfDay(new Date());
    return isBefore(date, today) && !isBefore(date, APP_START_DATE);
  }, []);

  const isBeforeAppStart = useCallback((dateStr: string): boolean => {
    const date = parseISO(dateStr);
    return isBefore(date, APP_START_DATE);
  }, []);

  const toggleCompletion = useCallback(async (habitId: string, date: string) => {
    if (!user || !isDateEditable(date)) return;

    const existing = completions.find(c => c.habitId === habitId && c.date === date);
    
    // Optimistic update
    if (existing) {
      setCompletions(prev => prev.filter(c => !(c.habitId === habitId && c.date === date)));
      const { error } = await supabase
        .from('habit_completions')
        .delete()
        .eq('habit_id', habitId)
        .eq('completed_date', date);
      
      if (error) {
        console.error('Failed to delete completion:', error);
        setCompletions(prev => [...prev, { habitId, date, completed: true }]);
      }
    } else {
      setCompletions(prev => [...prev, { habitId, date, completed: true }]);
      const { error } = await supabase
        .from('habit_completions')
        .insert({ 
          habit_id: habitId, 
          user_id: user.id, 
          completed_date: date 
        });
      
      if (error) {
        console.error('Failed to insert completion:', error);
        setCompletions(prev => prev.filter(c => !(c.habitId === habitId && c.date === date)));
      }
    }
  }, [user, completions, isDateEditable]);

  const isCompleted = useCallback((habitId: string, date: string): boolean => {
    return completions.some(c => c.habitId === habitId && c.date === date && c.completed);
  }, [completions]);

  const getHabitStatus = useCallback((habitId: string, dateStr: string): 'completed' | 'missed' | 'pending' | 'disabled' | 'future' => {
    const date = parseISO(dateStr);
    const today = startOfDay(new Date());
    
    if (isBefore(date, APP_START_DATE)) return 'disabled';
    if (isBefore(today, date)) return 'future';
    
    const completed = completions.some(c => c.habitId === habitId && c.date === dateStr && c.completed);
    if (completed) return 'completed';
    if (isToday(date)) return 'pending';
    return 'missed';
  }, [completions]);

  const getWeekDays = useCallback((): DayProgress[] => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(currentWeekStart, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const completedCount = habits.filter(h => isCompleted(h.id, dateStr)).length;
      
      return {
        date: dateStr,
        dayName: format(date, 'EEE'),
        dayNumber: date.getDate(),
        completedCount,
        totalCount: habits.length,
        percentage: habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0,
      };
    });
  }, [currentWeekStart, habits, isCompleted]);

  const getWeeklyStats = useCallback((): WeeklyStats => {
    const weekDays = getWeekDays();
    const totalPossible = habits.length * 7;
    const totalCompleted = weekDays.reduce((sum, day) => sum + day.completedCount, 0);
    
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;
    
    const sortedDates = [...new Set(completions.filter(c => c.completed).map(c => c.date))].sort();
    
    for (let i = sortedDates.length - 1; i >= 0; i--) {
      const date = sortedDates[i];
      const dayCompletions = completions.filter(c => c.date === date && c.completed).length;
      
      if (dayCompletions === habits.length && habits.length > 0) {
        tempStreak++;
        if (i === sortedDates.length - 1 || differenceInDays(parseISO(sortedDates[i + 1]), parseISO(date)) === 1) {
          currentStreak = tempStreak;
        }
      } else {
        bestStreak = Math.max(bestStreak, tempStreak);
        tempStreak = 0;
      }
    }
    bestStreak = Math.max(bestStreak, tempStreak);

    return {
      totalHabits: habits.length,
      completedHabits: totalCompleted,
      currentStreak,
      bestStreak,
      weeklyProgress: totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0,
    };
  }, [habits, completions, getWeekDays]);

  const goToPreviousWeek = useCallback(() => {
    setCurrentWeekStart(prev => addDays(prev, -7));
  }, []);

  const goToNextWeek = useCallback(() => {
    setCurrentWeekStart(prev => addDays(prev, 7));
  }, []);

  const goToCurrentWeek = useCallback(() => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  }, []);

  return {
    habits,
    completions,
    loading,
    currentWeekStart,
    addHabit,
    removeHabit,
    editHabit,
    reorderHabits,
    toggleCompletion,
    isCompleted,
    isDateEditable,
    isPastDate,
    isBeforeAppStart,
    getHabitStatus,
    getWeekDays,
    getWeeklyStats,
    goToPreviousWeek,
    goToNextWeek,
    goToCurrentWeek,
  };
}
