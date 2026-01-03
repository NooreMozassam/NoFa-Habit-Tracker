import { useMemo } from 'react';
import { useHabits } from '@/hooks/useHabits';
import { format, subDays, parseISO, startOfDay, isBefore } from 'date-fns';
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  Tooltip,
  RadialBarChart,
  RadialBar,
} from 'recharts';
import { TrendingUp, Target, Flame, Trophy, Calendar, CheckCircle2 } from 'lucide-react';

const APP_START_DATE = new Date('2026-01-01');

const HabitStats = () => {
  const { habits, completions, getWeeklyStats } = useHabits();
  const stats = getWeeklyStats();

  // Calculate overall stats
  const overallStats = useMemo(() => {
    const today = startOfDay(new Date());
    let totalPossible = 0;
    let totalCompleted = 0;
    
    // Calculate from app start to today
    const completedSet = new Set(
      completions.filter(c => c.completed).map(c => `${c.habitId}-${c.date}`)
    );

    habits.forEach(habit => {
      let date = new Date(APP_START_DATE);
      while (!isBefore(today, date)) {
        const dateStr = format(date, 'yyyy-MM-dd');
        totalPossible++;
        if (completedSet.has(`${habit.id}-${dateStr}`)) {
          totalCompleted++;
        }
        date = new Date(date.getTime() + 24 * 60 * 60 * 1000);
      }
    });

    return {
      totalPossible,
      totalCompleted,
      completionRate: totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0,
    };
  }, [habits, completions]);

  // Last 7 days data for area chart
  const weeklyTrend = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayCompletions = completions.filter(c => c.date === dateStr && c.completed).length;
      const percentage = habits.length > 0 ? Math.round((dayCompletions / habits.length) * 100) : 0;
      
      data.push({
        day: format(date, 'EEE'),
        completed: dayCompletions,
        percentage,
        total: habits.length,
      });
    }
    return data;
  }, [completions, habits]);

  // Per-habit completion rate for bar chart
  const habitPerformance = useMemo(() => {
    const today = startOfDay(new Date());
    
    return habits.map(habit => {
      let totalDays = 0;
      let completedDays = 0;
      
      let date = new Date(APP_START_DATE);
      while (!isBefore(today, date)) {
        totalDays++;
        const dateStr = format(date, 'yyyy-MM-dd');
        if (completions.some(c => c.habitId === habit.id && c.date === dateStr && c.completed)) {
          completedDays++;
        }
        date = new Date(date.getTime() + 24 * 60 * 60 * 1000);
      }

      return {
        name: habit.emoji,
        fullName: habit.name,
        rate: totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0,
        completed: completedDays,
        total: totalDays,
      };
    }).slice(0, 6); // Show top 6 habits
  }, [habits, completions]);

  // Pie chart data
  const pieData = useMemo(() => [
    { name: 'Completed', value: overallStats.totalCompleted, color: 'hsl(var(--primary))' },
    { name: 'Missed', value: overallStats.totalPossible - overallStats.totalCompleted, color: 'hsl(var(--muted))' },
  ], [overallStats]);

  // Radial chart for overall progress
  const radialData = useMemo(() => [
    {
      name: 'Progress',
      value: overallStats.completionRate,
      fill: 'url(#radialGradient)',
    },
  ], [overallStats]);

  const COLORS = ['hsl(142, 71%, 45%)', 'hsl(var(--muted))'];

  return (
    <div className="space-y-6">
      {/* Stats Overview Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-4 border border-primary/30">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary/30 flex items-center justify-center">
              <Flame className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Current Streak</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{stats.currentStreak}</p>
          <p className="text-xs text-muted-foreground">days</p>
        </div>

        <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 rounded-2xl p-4 border border-cyan-500/30">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/30 flex items-center justify-center">
              <Trophy className="w-4 h-4 text-cyan-400" />
            </div>
            <span className="text-sm text-muted-foreground">Best Streak</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{stats.bestStreak}</p>
          <p className="text-xs text-muted-foreground">days</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 rounded-2xl p-4 border border-purple-500/30">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-purple-500/30 flex items-center justify-center">
              <Target className="w-4 h-4 text-purple-400" />
            </div>
            <span className="text-sm text-muted-foreground">Total Habits</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{habits.length}</p>
          <p className="text-xs text-muted-foreground">tracking</p>
        </div>

        <div className="bg-gradient-to-br from-amber-500/20 to-amber-500/5 rounded-2xl p-4 border border-amber-500/30">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-sm text-muted-foreground">Completion Rate</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{overallStats.completionRate}%</p>
          <p className="text-xs text-muted-foreground">overall</p>
        </div>
      </div>

      {/* Overall Progress - Radial Chart */}
      <div className="bg-card rounded-2xl border border-border p-6 card-hover shadow-xl">
        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Overall Progress
        </h3>
        <div className="flex items-center justify-center gap-8">
          <div className="w-40 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="60%"
                outerRadius="90%"
                data={radialData}
                startAngle={90}
                endAngle={-270}
              >
                <defs>
                  <linearGradient id="radialGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="hsl(142, 71%, 45%)" />
                    <stop offset="100%" stopColor="hsl(180, 70%, 50%)" />
                  </linearGradient>
                </defs>
                <RadialBar
                  background={{ fill: 'hsl(var(--muted) / 0.3)' }}
                  dataKey="value"
                  cornerRadius={10}
                />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="relative -mt-[100px] flex flex-col items-center justify-center h-[60px]">
              <span className="text-3xl font-bold text-foreground">{overallStats.completionRate}%</span>
              <span className="text-xs text-muted-foreground">Complete</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">{overallStats.totalCompleted}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-muted" />
              <div>
                <p className="text-sm font-medium text-foreground">{overallStats.totalPossible - overallStats.totalCompleted}</p>
                <p className="text-xs text-muted-foreground">Missed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Trend - Area Chart */}
      <div className="bg-card rounded-2xl border border-border p-6 card-hover shadow-xl">
        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          Weekly Trend
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '12px',
                  boxShadow: '0 10px 40px -10px hsl(var(--primary) / 0.3)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                formatter={(value: number) => [`${value}%`, 'Completion']}
              />
              <Area
                type="monotone"
                dataKey="percentage"
                stroke="hsl(142, 71%, 45%)"
                strokeWidth={3}
                fill="url(#areaGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Habit Performance - Bar Chart */}
      {habitPerformance.length > 0 && (
        <div className="bg-card rounded-2xl border border-border p-6 card-hover shadow-xl">
          <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Habit Performance
          </h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={habitPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(180, 70%, 50%)" />
                    <stop offset="100%" stopColor="hsl(142, 71%, 45%)" />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 16 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: '0 10px 40px -10px hsl(var(--primary) / 0.3)',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                  formatter={(value: number, name: string, props: any) => [
                    `${value}%`,
                    props.payload.fullName
                  ]}
                />
                <Bar 
                  dataKey="rate" 
                  fill="url(#barGradient)"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Progress Bars for Each Habit */}
      <div className="bg-card rounded-2xl border border-border p-6 card-hover shadow-xl">
        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-primary" />
          Individual Progress
        </h3>
        <div className="space-y-4">
          {habitPerformance.map((habit, index) => (
            <div key={index} className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-foreground flex items-center gap-2">
                  <span className="text-lg">{habit.name}</span>
                  <span className="text-muted-foreground text-xs truncate max-w-[120px]">{habit.fullName}</span>
                </span>
                <span className="text-sm font-bold text-primary">{habit.rate}%</span>
              </div>
              <div className="h-2.5 bg-muted/30 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${habit.rate}%`,
                    background: `linear-gradient(90deg, hsl(142, 71%, 45%), hsl(180, 70%, 50%))`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HabitStats;
