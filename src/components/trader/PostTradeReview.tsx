import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { EMOTION_OPTIONS, type Trade } from '@/types/trader';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface Props {
  trades: Trade[];
  onSubmitReview: (tradeId: string, review: {
    isAplusSetup: boolean;
    mainMistake: string;
    improvement: string;
  }) => void;
}

export function PostTradeReview({ trades, onSubmitReview }: Props) {
  const [reviews, setReviews] = useState<Record<string, { isAplusSetup: boolean; mainMistake: string; improvement: string }>>({});

  const unreviewedTrades = trades.filter(t => !t.reviewCompleted);
  const reviewedTrades = trades.filter(t => t.reviewCompleted);

  if (trades.length === 0) return null;

  const getReview = (id: string) => reviews[id] || { isAplusSetup: false, mainMistake: '', improvement: '' };
  const updateReview = (id: string, data: Partial<{ isAplusSetup: boolean; mainMistake: string; improvement: string }>) => {
    setReviews(prev => ({ ...prev, [id]: { ...getReview(id), ...data } }));
  };

  const emotionLabel = (val: string) => EMOTION_OPTIONS.find(e => e.value === val);

  return (
    <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-4">
      <h3 className="text-lg font-bold text-foreground">🔍 Post-Trade Review</h3>

      {unreviewedTrades.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-amber-500 font-medium flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {unreviewedTrades.length} trade(s) need review
          </p>
          {unreviewedTrades.map(trade => {
            const r = getReview(trade.id);
            const canSubmit = r.mainMistake.trim() && r.improvement.trim();
            return (
              <div key={trade.id} className="bg-secondary/50 rounded-lg p-3 space-y-3 border border-border">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs text-muted-foreground font-medium">{trade.date}</span>
                  <div className="flex gap-1.5">
                    <Badge variant={trade.result === 'win' ? 'default' : trade.result === 'loss' ? 'destructive' : 'secondary'} className="text-[10px]">
                      {trade.result.toUpperCase()}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      Score: {trade.disciplineScore}%
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-card/50 rounded-lg p-2">
                  <Label className="text-xs text-muted-foreground">A+ Setup?</Label>
                  <Switch checked={r.isAplusSetup} onCheckedChange={v => updateReview(trade.id, { isAplusSetup: v })} />
                  <span className="text-xs text-foreground font-medium">{r.isAplusSetup ? 'Yes' : 'No'}</span>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Main mistake</Label>
                  <Input value={r.mainMistake} onChange={e => updateReview(trade.id, { mainMistake: e.target.value })} placeholder="What went wrong?" className="bg-card border-border text-sm" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Improvement for next trade</Label>
                  <Input value={r.improvement} onChange={e => updateReview(trade.id, { improvement: e.target.value })} placeholder="What will you do better?" className="bg-card border-border text-sm" />
                </div>
                <Button
                  size="sm"
                  disabled={!canSubmit}
                  onClick={() => {
                    onSubmitReview(trade.id, r);
                    setReviews(prev => { const n = { ...prev }; delete n[trade.id]; return n; });
                  }}
                  className="w-full bg-primary text-primary-foreground text-xs"
                >
                  Submit Review
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {reviewedTrades.length > 0 && (
        <div className="space-y-2 pt-2">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Reviewed Trades</p>
          {reviewedTrades.slice(0, 5).map(trade => (
            <div key={trade.id} className="bg-secondary/30 rounded-lg p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="text-xs text-foreground font-medium">{trade.date}</span>
                <Badge variant={trade.result === 'win' ? 'default' : trade.result === 'loss' ? 'destructive' : 'secondary'} className="text-[10px]">
                  {trade.result}
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">
                {trade.disciplineScore}% · {trade.isAplusSetup ? 'A+' : 'Standard'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
