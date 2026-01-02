import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { HabitGrid } from '@/components/HabitGrid';
import { WeekNavigation } from '@/components/WeekNavigation';
import { StatsCard } from '@/components/StatsCard';
import { AddHabitDialog } from '@/components/AddHabitDialog';
import { ProgressRing } from '@/components/ProgressRing';
import { useHabits } from '@/hooks/useHabits';
import { Target, Flame, Trophy, TrendingUp } from 'lucide-react';

const Index = () => {
  const {
    habits,
    currentWeekStart,
    addHabit,
    removeHabit,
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
    <div className="min-h-screen bg-background pb-20">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <div className="text-center py-4 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">
            Track Your <span className="text-success">Habits</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Build powerful habits, track your progress, and transform your life one day at a time.
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-fade-in" style={{ animationDelay: '0.1s' }}>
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
        <div className="flex justify-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="bg-card rounded-2xl border border-border p-6 flex flex-col items-center gap-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Weekly Completion</h3>
            <ProgressRing 
              percentage={stats.weeklyProgress} 
              size={120} 
              strokeWidth={8}
            />
            <p className="text-xs text-muted-foreground">
              {stats.completedHabits} of {stats.totalHabits * 7} completions
            </p>
          </div>
        </div>

        {/* Week Navigation & Add Habit */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <WeekNavigation
            currentWeekStart={currentWeekStart}
            onPrevious={goToPreviousWeek}
            onNext={goToNextWeek}
            onToday={goToCurrentWeek}
          />
          <AddHabitDialog onAdd={addHabit} />
        </div>

        {/* Habit Grid */}
        <div className="animate-fade-in overflow-x-auto" style={{ animationDelay: '0.4s' }}>
          <HabitGrid
            habits={habits}
            weekDays={weekDays}
            isCompleted={isCompleted}
            onToggle={toggleCompletion}
            onRemoveHabit={removeHabit}
            getHabitStatus={getHabitStatus}
          />
        </div>

        {/* Info Notice */}
        <div className="bg-secondary/30 rounded-xl p-4 text-center text-sm text-muted-foreground">
          <p>📅 You can only check/uncheck today's habits. Missed days are marked with ❌</p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Index;
