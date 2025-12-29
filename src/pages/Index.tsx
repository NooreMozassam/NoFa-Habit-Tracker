import { Header } from '@/components/Header';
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
    getWeekDays,
    getWeeklyStats,
    goToPreviousWeek,
    goToNextWeek,
    goToCurrentWeek,
  } = useHabits();

  const weekDays = getWeekDays();
  const stats = getWeeklyStats();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <div className="text-center py-8 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-3">
            Track Your <span className="text-success">Habits</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Build powerful habits, track your progress, and transform your life one day at a time.
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in" style={{ animationDelay: '0.1s' }}>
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
            subtitle={`${stats.completedHabits} completed this week`}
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
          <div className="bg-card rounded-2xl border border-border p-8 flex flex-col items-center gap-4">
            <h3 className="text-lg font-semibold text-muted-foreground">Weekly Completion</h3>
            <ProgressRing 
              percentage={stats.weeklyProgress} 
              size={140} 
              strokeWidth={10}
            />
            <p className="text-sm text-muted-foreground">
              {stats.completedHabits} of {stats.totalHabits * 7} habit completions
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
          />
        </div>

        {/* Footer */}
        <footer className="text-center py-8 text-muted-foreground text-sm">
          <p>Built with 💚 for habit builders everywhere</p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
