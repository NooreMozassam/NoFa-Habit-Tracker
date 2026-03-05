import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { HabitGrid } from '@/components/HabitGrid';
import { WeekNavigation } from '@/components/WeekNavigation';
import { StatsCard } from '@/components/StatsCard';
import { AddHabitDialog } from '@/components/AddHabitDialog';
import { ProgressRing } from '@/components/ProgressRing';
import { TradingDisciplineTracker } from '@/components/trader/TradingDisciplineTracker';
import { useHabits } from '@/hooks/useHabits';
import { Target, Flame, Trophy, TrendingUp, Sparkles } from 'lucide-react';

type AppMode = 'general' | 'trader';

const Index = () => {
  const [mode, setMode] = useState<AppMode>(() => {
    return (localStorage.getItem('app-mode') as AppMode) || 'general';
  });

  useEffect(() => {
    localStorage.setItem('app-mode', mode);
  }, [mode]);

  const {
    habits,
    currentWeekStart,
    addHabit,
    removeHabit,
    editHabit,
    reorderHabits,
    toggleCompletion,
    isCompleted,
    getHabitStatus,
    getWeekDays,
    getWeeklyStats,
    goToPreviousWeek,
    goToNextWeek,
    goToCurrentWeek,
  } = useHabits();

  const weekDays = getWeekDays();
  const stats = getWeeklyStats();

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header />
      
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8 space-y-4 sm:space-y-6 md:space-y-8 page-enter">
        {/* Mode Toggle */}
        <div className="flex justify-center">
          <div className="inline-flex items-center bg-secondary rounded-full p-1 border border-border">
            <button
              onClick={() => setMode('general')}
              className={`px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 ${
                mode === 'general'
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              🎯 General
            </button>
            <button
              onClick={() => setMode('trader')}
              className={`px-4 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 ${
                mode === 'trader'
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              📈 Trader
            </button>
          </div>
        </div>

        {mode === 'trader' ? (
          <TradingDisciplineTracker />
        ) : (
          <>
            {/* Hero Section */}
            <div className="text-center py-4 sm:py-6">
              <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl sm:rounded-2xl bg-primary/20 mb-3 sm:mb-4">
                <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-primary" />
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground mb-2 sm:mb-3">
                Track Your <span className="text-primary">Habits</span>
              </h1>
              <p className="text-muted-foreground text-sm sm:text-base md:text-lg max-w-2xl mx-auto px-2">
                Build powerful habits, track your progress, and transform your life one day at a time.
              </p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 stagger-fade-in">
              <StatsCard
                title="Total Habits"
                value={stats.totalHabits}
                subtitle="Active habits"
                icon={Target}
                variant="default"
              />
              <StatsCard
                title="Weekly Progress"
                value={`${stats.weeklyProgress}%`}
                subtitle={`${stats.completedHabits} completed`}
                icon={TrendingUp}
                variant="success"
              />
              <StatsCard
                title="Current Streak"
                value={stats.currentStreak}
                subtitle="Perfect days"
                icon={Flame}
                variant={stats.currentStreak > 0 ? 'warning' : 'default'}
              />
              <StatsCard
                title="Best Streak"
                value={stats.bestStreak}
                subtitle="All-time best"
                icon={Trophy}
                variant="success"
              />
            </div>

            {/* Weekly Progress Ring */}
            <div className="flex justify-center">
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 md:p-8 flex flex-col items-center gap-3 sm:gap-4 card-hover shadow-xl">
                <h3 className="text-xs sm:text-sm font-bold text-muted-foreground uppercase tracking-wider">Weekly Completion</h3>
                <ProgressRing 
                  percentage={stats.weeklyProgress} 
                  size={100} 
                  strokeWidth={8}
                  className="sm:hidden"
                />
                <ProgressRing 
                  percentage={stats.weeklyProgress} 
                  size={120} 
                  strokeWidth={9}
                  className="hidden sm:block md:hidden"
                />
                <ProgressRing 
                  percentage={stats.weeklyProgress} 
                  size={140} 
                  strokeWidth={10}
                  className="hidden md:block"
                />
                <p className="text-xs sm:text-sm text-muted-foreground">
                  <span className="font-bold text-foreground">{stats.completedHabits}</span> of <span className="font-bold text-foreground">{stats.totalHabits * 7}</span> completions
                </p>
              </div>
            </div>

            {/* Week Navigation & Add Habit */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <WeekNavigation
                currentWeekStart={currentWeekStart}
                onPrevious={goToPreviousWeek}
                onNext={goToNextWeek}
                onToday={goToCurrentWeek}
              />
              <AddHabitDialog onAdd={addHabit} />
            </div>

            {/* Habit Grid */}
            <div className="overflow-x-auto -mx-3 sm:mx-0">
              <div className="px-3 sm:px-0">
                <HabitGrid
                  habits={habits}
                  weekDays={weekDays}
                  isCompleted={isCompleted}
                  onToggle={toggleCompletion}
                  onRemoveHabit={removeHabit}
                  onEditHabit={editHabit}
                  onReorderHabits={reorderHabits}
                  getHabitStatus={getHabitStatus}
                />
              </div>
            </div>

            {/* Info Notice */}
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5 text-center border border-primary/20">
              <p className="text-foreground font-medium text-sm sm:text-base">
                📅 You can only check/uncheck <span className="text-primary font-bold">today's</span> habits
              </p>
              <p className="text-muted-foreground text-xs sm:text-sm mt-1">
                Missed days are automatically marked with ❌
              </p>
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default Index;