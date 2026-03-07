import { useTraderMode } from '@/hooks/useTraderMode';
import { useTraderJournal } from '@/hooks/useTraderJournal';
import { PreTradeChecklist } from './PreTradeChecklist';
import { TradeEntryForm } from './TradeEntryForm';
import { PostTradeReview } from './PostTradeReview';
import { TraderAnalytics } from './TraderAnalytics';
import { TraderDashboardCharts } from './TraderDashboardCharts';
import { Loader2, History, TrendingUp, Target, BarChart3, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useMemo } from 'react';

export function TradingDisciplineTracker() {
  const {
    checklist,
    trades,
    loading,
    isChecklistComplete,
    saveChecklist,
    logTrade,
    submitReview,
    analytics,
  } = useTraderMode();
  const { entries } = useTraderJournal();

  // Enhanced stats from journal entries
  const dashboardStats = useMemo(() => {
    const total = entries.length;
    const wins = entries.filter(e => e.result === 'tp_hit').length;
    const winRate = total ? Math.round((wins / total) * 100) : 0;

    // Average RR from journal
    let totalRR = 0;
    let rrCount = 0;
    entries.forEach(e => {
      const risk = Math.abs(e.entryPrice - e.stopLoss);
      const reward = Math.abs(e.takeProfit - e.entryPrice);
      if (risk > 0) { totalRR += reward / risk; rrCount++; }
    });
    const avgRR = rrCount ? (totalRR / rrCount).toFixed(1) : '0.0';

    return { total, winRate, avgRR };
  }, [entries]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const statsCards = [
    { title: 'Total Trades', value: dashboardStats.total, icon: BarChart3, color: 'text-primary', bg: 'bg-primary/15' },
    { title: 'Win Rate', value: `${dashboardStats.winRate}%`, icon: TrendingUp, color: dashboardStats.winRate >= 50 ? 'text-green-400' : 'text-red-400', bg: dashboardStats.winRate >= 50 ? 'bg-green-500/15' : 'bg-red-500/15' },
    { title: 'Avg R:R', value: `${dashboardStats.avgRR}R`, icon: Target, color: 'text-amber-400', bg: 'bg-amber-500/15' },
    { title: 'Discipline', value: `${analytics.avgDisciplineScore}%`, icon: Award, color: analytics.avgDisciplineScore >= 75 ? 'text-primary' : analytics.avgDisciplineScore >= 50 ? 'text-amber-400' : 'text-red-400', bg: analytics.avgDisciplineScore >= 75 ? 'bg-primary/15' : analytics.avgDisciplineScore >= 50 ? 'bg-amber-500/15' : 'bg-red-500/15' },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="text-center py-4 sm:py-6">
        <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-xl sm:rounded-2xl bg-primary/20 mb-3 sm:mb-4">
          <span className="text-2xl sm:text-3xl">📈</span>
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground mb-2 sm:mb-3">
          Trading <span className="text-primary">Discipline</span>
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base md:text-lg max-w-2xl mx-auto px-2">
          Track your trading discipline, review your trades, and improve your edge.
        </p>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        {statsCards.map(card => (
          <div key={card.title} className="bg-card border border-border rounded-xl p-3 sm:p-4 space-y-2">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
                <card.icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{card.title}</span>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-foreground">{card.value}</p>
          </div>
        ))}
      </div>

      <TraderAnalytics analytics={analytics} />
      <TraderDashboardCharts entries={entries} />
      
      <div className="flex justify-center">
        <Button asChild variant="outline" className="gap-2">
          <Link to="/trade-history">
            <History className="w-4 h-4" /> View Trade History
          </Link>
        </Button>
      </div>

      <PreTradeChecklist checklist={checklist} isComplete={isChecklistComplete} onUpdate={saveChecklist} />
      <TradeEntryForm isChecklistComplete={isChecklistComplete} onSubmit={logTrade} />
      <PostTradeReview trades={trades} onSubmitReview={submitReview} />
    </div>
  );
}
