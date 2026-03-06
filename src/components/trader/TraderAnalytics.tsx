import { useMemo } from 'react';
import { EMOTION_OPTIONS, type Trade } from '@/types/trader';
import { TrendingUp, AlertTriangle, Brain, BarChart3 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

interface Props {
  analytics: {
    avgDisciplineScore: number;
    ruleViolations: number;
    mostFrequentEmotion: string;
    trades: Trade[];
  };
}

export function TraderAnalytics({ analytics }: Props) {
  const { avgDisciplineScore, ruleViolations, mostFrequentEmotion, trades } = analytics;

  const emotionInfo = EMOTION_OPTIONS.find(e => e.value === mostFrequentEmotion);

  const winTrades = trades.filter(t => t.result === 'win');
  const lossTrades = trades.filter(t => t.result === 'loss');
  const avgWinScore = winTrades.length ? Math.round(winTrades.reduce((s, t) => s + (t.disciplineScore || 0), 0) / winTrades.length) : 0;
  const avgLossScore = lossTrades.length ? Math.round(lossTrades.reduce((s, t) => s + (t.disciplineScore || 0), 0) / lossTrades.length) : 0;

  // Trend data: discipline score over time
  const trendData = useMemo(() => {
    if (!trades.length) return [];
    const sorted = [...trades]
      .filter(t => t.disciplineScore != null)
      .sort((a, b) => a.date.localeCompare(b.date));
    return sorted.map((t, i) => ({
      date: format(parseISO(t.date), 'MMM d'),
      score: t.disciplineScore || 0,
      index: i,
    }));
  }, [trades]);

  const chartConfig = {
    score: { label: 'Discipline Score', color: 'hsl(var(--primary))' },
  };

  const cards = [
    {
      title: 'Avg Discipline',
      value: `${avgDisciplineScore}%`,
      subtitle: `${trades.length} trades`,
      icon: TrendingUp,
      color: avgDisciplineScore >= 75 ? 'text-primary' : avgDisciplineScore >= 50 ? 'text-amber-500' : 'text-red-500',
      bgColor: avgDisciplineScore >= 75 ? 'bg-primary/15' : avgDisciplineScore >= 50 ? 'bg-amber-500/15' : 'bg-red-500/15',
    },
    {
      title: 'Rule Violations',
      value: ruleViolations,
      subtitle: 'Total violations',
      icon: AlertTriangle,
      color: ruleViolations === 0 ? 'text-primary' : 'text-red-500',
      bgColor: ruleViolations === 0 ? 'bg-primary/15' : 'bg-red-500/15',
    },
    {
      title: 'Top Emotion',
      value: emotionInfo ? `${emotionInfo.emoji} ${emotionInfo.label}` : mostFrequentEmotion,
      subtitle: 'Most frequent',
      icon: Brain,
      color: 'text-primary',
      bgColor: 'bg-primary/15',
    },
    {
      title: 'Win vs Loss Score',
      value: `${avgWinScore}/${avgLossScore}`,
      subtitle: 'Win avg / Loss avg',
      icon: BarChart3,
      color: 'text-primary',
      bgColor: 'bg-primary/15',
    },
  ];

  return (
    <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-4 sm:space-y-6">
      <h3 className="text-lg font-bold text-foreground">📊 Trader Analytics</h3>

      {trades.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">Log trades to see analytics.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {cards.map(card => (
              <div key={card.title} className="bg-secondary/50 rounded-lg p-3 space-y-2 border border-border">
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg ${card.bgColor} flex items-center justify-center`}>
                    <card.icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${card.color}`} />
                  </div>
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{card.title}</span>
                </div>
                <p className="text-lg sm:text-xl font-bold text-foreground">{card.value}</p>
                <p className="text-[10px] text-muted-foreground">{card.subtitle}</p>
              </div>
            ))}
          </div>

          {/* Discipline Score Trend Chart */}
          {trendData.length >= 2 && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-foreground">📈 Discipline Score Trend</h4>
              <ChartContainer config={chartConfig} className="h-[200px] sm:h-[250px] w-full">
                <LineChart data={trendData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10 }}
                    className="text-muted-foreground"
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 10 }}
                    className="text-muted-foreground"
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: 'hsl(var(--primary))' }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ChartContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
