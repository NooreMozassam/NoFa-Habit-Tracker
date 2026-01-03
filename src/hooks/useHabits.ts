import { useState, useEffect, useCallback } from 'react';
import { Habit, HabitCompletion, DayProgress, WeeklyStats } from '@/types/habit';
import { format, startOfWeek, addDays, isToday, parseISO, differenceInDays, isBefore, startOfDay } from 'date-fns';

const HABITS_KEY = 'habits';
const COMPLETIONS_KEY = 'habit_completions';

// App starts from January 1, 2026
const APP_START_DATE = new Date('2026-01-01');

const defaultHabits: Habit[] = [
  { id: '1', name: '5:30 AM Wake Up', emoji: '⏰', createdAt: new Date() },
  { id: '2', name: 'No Social Media', emoji: '📵', createdAt: new Date() },
  { id: '3', name: 'Exercise', emoji: '💪', createdAt: new Date() },
  { id: '4', name: 'Read 10 Pages', emoji: '📚', createdAt: new Date() },
  { id: '5', name: 'Meditate', emoji: '🧘', createdAt: new Date() },
  { id: '6', name: 'Drink 8 Glasses Water', emoji: '💧', createdAt: new Date() },
  { id: '7', name: 'No Junk Food', emoji: '🥗', createdAt: new Date() },
  { id: '8', name: 'Cold Shower', emoji: '🚿', createdAt: new Date() },
];

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => 
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );

  // Load from localStorage
  useEffect(() => {
    const savedHabits = localStorage.getItem(HABITS_KEY);
    const savedCompletions = localStorage.getItem(COMPLETIONS_KEY);
    
    if (savedHabits) {
      setHabits(JSON.parse(savedHabits));
    } else {
      setHabits(defaultHabits);
      localStorage.setItem(HABITS_KEY, JSON.stringify(defaultHabits));
    }
    
    if (savedCompletions) {
      setCompletions(JSON.parse(savedCompletions));
    }
  }, []);

  // Save habits to localStorage
  useEffect(() => {
    if (habits.length > 0) {
      localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
    }
  }, [habits]);

  // Save completions to localStorage
  useEffect(() => {
    localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(completions));
  }, [completions]);

  const addHabit = useCallback((name: string, emoji: string) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      name,
      emoji,
      createdAt: new Date(),
    };
    setHabits(prev => [...prev, newHabit]);
  }, []);

  const removeHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
    setCompletions(prev => prev.filter(c => c.habitId !== id));
  }, []);

  const editHabit = useCallback((id: string, name: string, emoji: string) => {
    setHabits(prev => prev.map(h => 
      h.id === id ? { ...h, name, emoji } : h
    ));
  }, []);

  const reorderHabits = useCallback((newHabits: Habit[]) => {
    setHabits(newHabits);
  }, []);

  // Check if a date is editable (only today)
  const isDateEditable = useCallback((dateStr: string): boolean => {
    const date = parseISO(dateStr);
    return isToday(date);
  }, []);

  // Check if a date is in the past (before today) and after app start date
  const isPastDate = useCallback((dateStr: string): boolean => {
    const date = parseISO(dateStr);
    const today = startOfDay(new Date());
    return isBefore(date, today) && !isBefore(date, APP_START_DATE);
  }, []);

  // Check if a date is before app start date
  const isBeforeAppStart = useCallback((dateStr: string): boolean => {
    const date = parseISO(dateStr);
    return isBefore(date, APP_START_DATE);
  }, []);

  const toggleCompletion = useCallback((habitId: string, date: string) => {
    // Only allow toggling for today
    if (!isDateEditable(date)) {
      return;
    }

    setCompletions(prev => {
      const existing = prev.find(c => c.habitId === habitId && c.date === date);
      if (existing) {
        return prev.map(c => 
          c.habitId === habitId && c.date === date 
            ? { ...c, completed: !c.completed }
            : c
        );
      }
      return [...prev, { habitId, date, completed: true }];
    });
  }, [isDateEditable]);

  const isCompleted = useCallback((habitId: string, date: string): boolean => {
    return completions.some(c => c.habitId === habitId && c.date === date && c.completed);
  }, [completions]);

  // Get the status of a habit for a specific date
  const getHabitStatus = useCallback((habitId: string, dateStr: string): 'completed' | 'missed' | 'pending' | 'disabled' | 'future' => {
    const date = parseISO(dateStr);
    const today = startOfDay(new Date());
    
    // Before app start date - disabled
    if (isBefore(date, APP_START_DATE)) {
      return 'disabled';
    }
    
    // Future date
    if (isBefore(today, date)) {
      return 'future';
    }
    
    // Check if completed
    const completed = completions.some(c => c.habitId === habitId && c.date === dateStr && c.completed);
    
    if (completed) {
      return 'completed';
    }
    
    // If it's today and not completed, it's pending
    if (isToday(date)) {
      return 'pending';
    }
    
    // Past date and not completed = missed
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
    
    // Calculate streaks
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;
    
    const today = format(new Date(), 'yyyy-MM-dd');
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
