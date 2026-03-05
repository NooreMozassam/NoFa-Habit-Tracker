import { EMOTION_OPTIONS, type Trade } from '@/types/trader';
import { TrendingUp, AlertTriangle, Brain, BarChart3 } from 'lucide-react';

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

  // Win/Loss vs Discipline
  const winTrades = trades.filter(t => t.result === 'win');
  const lossTrades = trades.filter(t => t.result === 'loss');
  const avgWinScore = winTrades.length ? Math.round(winTrades.reduce((s, t) => s + (t.disciplineScore || 0), 0) / winTrades.length) : 0;
  const avgLossScore = lossTrades.length ? Math.round(lossTrades.reduce((s, t) => s + (t.disciplineScore || 0), 0) / lossTrades.length) : 0;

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
    <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-4">
      <h3 className="text-lg font-bold text-foreground">📊 Trader Analytics</h3>

      {trades.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">Log trades to see analytics.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {cards.map(card => (
            <div key={card.title} className="bg-secondary/50 rounded-lg p-3 space-y-2 border border-border">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg ${card.bgColor} flex items-center justify-center`}>
                  <card.icon className={`w-4 h-4 ${card.color}`} />
                </div>
                <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{card.title}</span>
              </div>
              <p className="text-xl font-bold text-foreground">{card.value}</p>
              <p className="text-[10px] text-muted-foreground">{card.subtitle}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
