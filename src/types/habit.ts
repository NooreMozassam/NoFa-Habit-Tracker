export interface Habit {
  id: string;
  name: string;
  emoji: string;
  createdAt: Date;
}

export interface HabitCompletion {
  habitId: string;
  date: string; // YYYY-MM-DD format
  completed: boolean;
}

export interface DayProgress {
  date: string;
  dayName: string;
  dayNumber: number;
  completedCount: number;
  totalCount: number;
  percentage: number;
}

export interface WeeklyStats {
  totalHabits: number;
  completedHabits: number;
  currentStreak: number;
  bestStreak: number;
  weeklyProgress: number;
}
