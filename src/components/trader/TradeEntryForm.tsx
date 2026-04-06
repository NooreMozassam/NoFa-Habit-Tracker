import { useState } from 'react';
import { useDraft } from '@/hooks/useDraft';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { EMOTION_OPTIONS, type EmotionOption, type TradeResult } from '@/types/trader';
import { Lock } from 'lucide-react';

interface Props {
  isChecklistComplete: boolean;
  onSubmit: (data: {
    date: string;
    setupFollowed: boolean;
    entryFollowed: boolean;
    stopLossUsed: boolean;
    riskPercent: number;
    riskRewardRatio: number;
    emotionBefore: EmotionOption;
    emotionAfter: EmotionOption;
    result: TradeResult;
  }) => void;
}

export function TradeEntryForm({ isChecklistComplete, onSubmit }: Props) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [setupFollowed, setSetupFollowed] = useState(false);
  const [entryFollowed, setEntryFollowed] = useState(false);
  const [stopLossUsed, setStopLossUsed] = useState(false);
  const [riskPercent, setRiskPercent, clearRiskDraft] = useDraft('trade-risk-percent', '');
  const [riskRewardRatio, setRiskRewardRatio, clearRRDraft] = useDraft('trade-rr-ratio', '');
  const [emotionBefore, setEmotionBefore] = useState<EmotionOption | ''>('');
  const [emotionAfter, setEmotionAfter] = useState<EmotionOption | ''>('');
  const [result, setResult] = useState<TradeResult | ''>('');

  const isValid = date && riskPercent && riskRewardRatio && emotionBefore && emotionAfter && result;

  const handleSubmit = () => {
    if (!isValid || !isChecklistComplete) return;
    onSubmit({
      date,
      setupFollowed,
      entryFollowed,
      stopLossUsed,
      riskPercent: Number(riskPercent),
      riskRewardRatio: Number(riskRewardRatio),
      emotionBefore: emotionBefore as EmotionOption,
      emotionAfter: emotionAfter as EmotionOption,
      result: result as TradeResult,
    });
    // Reset
    setSetupFollowed(false);
    setEntryFollowed(false);
    setStopLossUsed(false);
    setRiskPercent('');
    setRiskRewardRatio('');
    clearRiskDraft();
    clearRRDraft();
    setEmotionBefore('');
    setEmotionAfter('');
    setResult('');
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-4">
      <h3 className="text-lg font-bold text-foreground">📝 Log Trade</h3>

      {!isChecklistComplete && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-500 shrink-0" />
          <p className="text-xs text-amber-500 font-medium">Complete pre-trade checklist before logging trades.</p>
        </div>
      )}

      <div className="space-y-3 opacity-100" style={{ opacity: isChecklistComplete ? 1 : 0.5, pointerEvents: isChecklistComplete ? 'auto' : 'none' }}>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Date</Label>
          <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="bg-secondary border-border" />
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Setup followed?', value: setupFollowed, set: setSetupFollowed },
            { label: 'Entry followed?', value: entryFollowed, set: setEntryFollowed },
            { label: 'Stop loss used?', value: stopLossUsed, set: setStopLossUsed },
          ].map(({ label, value, set }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 bg-secondary/50 rounded-lg p-2.5">
              <Label className="text-[10px] text-muted-foreground text-center leading-tight">{label}</Label>
              <Switch checked={value} onCheckedChange={set} />
              <span className="text-[10px] font-semibold text-foreground">{value ? 'Yes' : 'No'}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Risk %</Label>
            <Input type="number" step="0.1" min="0" placeholder="e.g. 1.0" value={riskPercent} onChange={e => setRiskPercent(e.target.value)} className="bg-secondary border-border" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Risk:Reward</Label>
            <Input type="number" step="0.1" min="0" placeholder="e.g. 2.5" value={riskRewardRatio} onChange={e => setRiskRewardRatio(e.target.value)} className="bg-secondary border-border" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Emotion before</Label>
            <Select value={emotionBefore} onValueChange={(v) => setEmotionBefore(v as EmotionOption)}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select..." /></SelectTrigger>
              <SelectContent>
                {EMOTION_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.emoji} {o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Emotion after</Label>
            <Select value={emotionAfter} onValueChange={(v) => setEmotionAfter(v as EmotionOption)}>
              <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select..." /></SelectTrigger>
              <SelectContent>
                {EMOTION_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.emoji} {o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Result</Label>
          <Select value={result} onValueChange={(v) => setResult(v as TradeResult)}>
            <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Select result..." /></SelectTrigger>
            <SelectContent>
              <SelectItem value="win">✅ Win</SelectItem>
              <SelectItem value="loss">❌ Loss</SelectItem>
              <SelectItem value="breakeven">➖ Breakeven</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!isValid || !isChecklistComplete}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
        >
          Log Trade
        </Button>
      </div>
    </div>
  );
}
