import { useTraderMode } from '@/hooks/useTraderMode';
import { PreTradeChecklist } from './PreTradeChecklist';
import { TradeEntryForm } from './TradeEntryForm';
import { PostTradeReview } from './PostTradeReview';
import { TraderAnalytics } from './TraderAnalytics';
import { Loader2 } from 'lucide-react';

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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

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

      <TraderAnalytics analytics={analytics} />
      <PreTradeChecklist checklist={checklist} isComplete={isChecklistComplete} onUpdate={saveChecklist} />
      <TradeEntryForm isChecklistComplete={isChecklistComplete} onSubmit={logTrade} />
      <PostTradeReview trades={trades} onSubmitReview={submitReview} />
    </div>
  );
}
