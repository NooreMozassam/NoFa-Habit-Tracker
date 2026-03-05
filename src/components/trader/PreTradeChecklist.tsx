import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import type { TraderChecklist } from '@/types/trader';

interface Props {
  checklist: TraderChecklist | null;
  isComplete: boolean;
  onUpdate: (data: Partial<TraderChecklist>) => void;
}

export function PreTradeChecklist({ checklist, isComplete, onUpdate }: Props) {
  const data = checklist || {
    marketBiasDefined: false,
    keyLevelsMarked: false,
    newsChecked: false,
    riskPerTrade: null,
    maxDailyLoss: null,
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
          📋 Pre-Trade Checklist
        </h3>
        {isComplete ? (
          <span className="flex items-center gap-1 text-xs font-semibold text-primary bg-primary/15 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" /> Complete
          </span>
        ) : (
          <span className="flex items-center gap-1 text-xs font-semibold text-amber-500 bg-amber-500/15 px-2.5 py-1 rounded-full">
            <AlertTriangle className="w-3.5 h-3.5" /> Incomplete
          </span>
        )}
      </div>

      <div className="space-y-3">
        {[
          { key: 'marketBiasDefined' as const, label: 'Market bias defined' },
          { key: 'keyLevelsMarked' as const, label: 'Key levels marked' },
          { key: 'newsChecked' as const, label: 'News checked' },
        ].map(({ key, label }) => (
          <div key={key} className="flex items-center gap-3">
            <Checkbox
              checked={!!data[key]}
              onCheckedChange={(v) => onUpdate({ [key]: !!v })}
              className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
            />
            <Label className="text-sm text-foreground cursor-pointer">{label}</Label>
          </div>
        ))}

        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Risk per trade (%)</Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              placeholder="e.g. 1.0"
              value={data.riskPerTrade ?? ''}
              onChange={(e) => onUpdate({ riskPerTrade: e.target.value ? Number(e.target.value) : null })}
              className="bg-secondary border-border"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Max daily loss (%)</Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              placeholder="e.g. 3.0"
              value={data.maxDailyLoss ?? ''}
              onChange={(e) => onUpdate({ maxDailyLoss: e.target.value ? Number(e.target.value) : null })}
              className="bg-secondary border-border"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
