import { useState, useRef } from 'react';
import { useTraderJournal, MISTAKE_TAGS } from '@/hooks/useTraderJournal';
import { EMOTION_OPTIONS } from '@/types/trader';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { format, parseISO } from 'date-fns';
import { BookOpen, Plus, Trash2, Upload, X, TrendingUp, TrendingDown, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';

const resultOptions = [
  { value: 'tp_hit', label: 'TP Hit ✅', color: 'text-green-400' },
  { value: 'sl_hit', label: 'SL Hit ❌', color: 'text-red-400' },
  { value: 'manual_exit', label: 'Manual Exit ↩️', color: 'text-yellow-400' },
];

const cardColors = [
  'bg-gradient-to-br from-blue-500/20 to-blue-600/10 border-blue-500/30',
  'bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border-emerald-500/30',
  'bg-gradient-to-br from-purple-500/20 to-purple-600/10 border-purple-500/30',
  'bg-gradient-to-br from-amber-500/20 to-amber-600/10 border-amber-500/30',
  'bg-gradient-to-br from-rose-500/20 to-rose-600/10 border-rose-500/30',
  'bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 border-cyan-500/30',
];

export function TraderJournal() {
  const { user } = useAuth();
  const { entries, loading, addEntry, deleteEntry } = useTraderJournal();
  const [isOpen, setIsOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [chartPreview, setChartPreview] = useState<string | null>(null);
  const [viewImage, setViewImage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    tradeDate: format(new Date(), 'yyyy-MM-dd'),
    pair: '',
    direction: '' as 'buy' | 'sell' | '',
    entryPrice: '',
    stopLoss: '',
    takeProfit: '',
    result: '' as 'tp_hit' | 'sl_hit' | 'manual_exit' | '',
    emotionBefore: '',
    emotionAfter: '',
    mistakeTag: '',
    mistakeNotes: '',
    chartImageUrl: null as string | null,
  });

  const resetForm = () => {
    setForm({
      tradeDate: format(new Date(), 'yyyy-MM-dd'),
      pair: '', direction: '', entryPrice: '', stopLoss: '', takeProfit: '',
      result: '', emotionBefore: '', emotionAfter: '', mistakeTag: '', mistakeNotes: '',
      chartImageUrl: null,
    });
    setChartPreview(null);
  };

  const handleChartUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Max 5MB'); return;
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      alert('Only PNG, JPG, WEBP allowed'); return;
    }
    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('trader-charts').upload(path, file);
    if (!error) {
      const { data } = supabase.storage.from('trader-charts').getPublicUrl(path);
      setForm(f => ({ ...f, chartImageUrl: data.publicUrl }));
      setChartPreview(URL.createObjectURL(file));
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const isValid = form.pair && form.direction && form.entryPrice && form.stopLoss && form.takeProfit
    && form.result && form.emotionBefore && form.emotionAfter;

  const handleSubmit = async () => {
    if (!isValid) return;
    await addEntry({
      tradeDate: form.tradeDate,
      pair: form.pair,
      direction: form.direction as 'buy' | 'sell',
      entryPrice: Number(form.entryPrice),
      stopLoss: Number(form.stopLoss),
      takeProfit: Number(form.takeProfit),
      result: form.result as 'tp_hit' | 'sl_hit' | 'manual_exit',
      emotionBefore: form.emotionBefore,
      emotionAfter: form.emotionAfter,
      mistakeTag: form.mistakeTag || null,
      mistakeNotes: form.mistakeNotes || null,
      chartImageUrl: form.chartImageUrl,
    });
    resetForm();
    setIsOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/20">
            <BookOpen className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Trade Journal</h1>
            <p className="text-muted-foreground">Log and review your trades</p>
          </div>
        </div>
        <Button onClick={() => { resetForm(); setIsOpen(true); }} className="bg-primary hover:bg-primary/90 btn-glow">
          <Plus className="w-5 h-5 mr-2" /> Log Trade
        </Button>
      </div>

      {/* Entries */}
      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Loading...</div>
      ) : entries.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-2xl border border-border">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-lg text-foreground font-medium">No trades logged yet</p>
          <p className="text-muted-foreground">Start logging your trades to track performance</p>
        </div>
      ) : (
        <div className="grid gap-4 stagger-fade-in">
          {entries.map((entry, index) => {
            const rc = resultOptions.find(r => r.value === entry.result);
            return (
              <div key={entry.id} className={`${cardColors[index % cardColors.length]} backdrop-blur-sm border rounded-xl p-5 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-primary font-semibold italic">
                      {format(parseISO(entry.tradeDate), 'MMM d, yyyy')}
                    </span>
                    <span className="bg-muted/80 text-foreground text-sm font-bold px-3 py-1 rounded-full">
                      {entry.pair}
                    </span>
                    <span className={`flex items-center gap-1 text-sm font-semibold ${entry.direction === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                      {entry.direction === 'buy' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {entry.direction.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${rc?.color}`}>{rc?.label}</span>
                    {entry.chartImageUrl && (
                      <button onClick={() => setViewImage(entry.chartImageUrl)} className="p-1.5 hover:opacity-70">
                        <Image className="w-4 h-4 text-primary" />
                      </button>
                    )}
                    <button onClick={() => setDeleteId(entry.id)} className="p-1.5 hover:opacity-70 text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm mb-2">
                  <div><span className="text-muted-foreground">Entry:</span> <span className="text-foreground font-medium">{entry.entryPrice}</span></div>
                  <div><span className="text-muted-foreground">SL:</span> <span className="text-red-400 font-medium">{entry.stopLoss}</span></div>
                  <div><span className="text-muted-foreground">TP:</span> <span className="text-green-400 font-medium">{entry.takeProfit}</span></div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-muted-foreground">Before: {EMOTION_OPTIONS.find(e => e.value === entry.emotionBefore)?.emoji} {entry.emotionBefore}</span>
                  <span className="text-muted-foreground">After: {EMOTION_OPTIONS.find(e => e.value === entry.emotionAfter)?.emoji} {entry.emotionAfter}</span>
                </div>
                {entry.mistakeTag && (
                  <div className="mt-2 text-sm">
                    <span className="bg-destructive/20 text-destructive px-2 py-0.5 rounded-full text-xs font-semibold">{entry.mistakeTag}</span>
                    {entry.mistakeNotes && <p className="text-muted-foreground mt-1">{entry.mistakeNotes}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Log Trade Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[600px] bg-card border-border max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> Log Trade
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Trade Date</label>
                <Input type="date" value={form.tradeDate} onChange={e => setForm(f => ({ ...f, tradeDate: e.target.value }))} className="border-2 focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Pair / Asset</label>
                <Input placeholder="e.g. EUR/USD" value={form.pair} onChange={e => setForm(f => ({ ...f, pair: e.target.value }))} className="border-2 focus:border-primary" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">Direction</label>
              <Select value={form.direction} onValueChange={v => setForm(f => ({ ...f, direction: v as any }))}>
                <SelectTrigger className="border-2 focus:border-primary"><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="buy"><span className="flex items-center gap-2"><TrendingUp className="w-3 h-3 text-green-400" />Buy</span></SelectItem>
                  <SelectItem value="sell"><span className="flex items-center gap-2"><TrendingDown className="w-3 h-3 text-red-400" />Sell</span></SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Entry Price</label>
                <Input type="number" step="any" placeholder="0.00" value={form.entryPrice} onChange={e => setForm(f => ({ ...f, entryPrice: e.target.value }))} className="border-2 focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Stop Loss</label>
                <Input type="number" step="any" placeholder="0.00" value={form.stopLoss} onChange={e => setForm(f => ({ ...f, stopLoss: e.target.value }))} className="border-2 focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Take Profit</label>
                <Input type="number" step="any" placeholder="0.00" value={form.takeProfit} onChange={e => setForm(f => ({ ...f, takeProfit: e.target.value }))} className="border-2 focus:border-primary" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">Result</label>
              <Select value={form.result} onValueChange={v => setForm(f => ({ ...f, result: v as any }))}>
                <SelectTrigger className="border-2 focus:border-primary"><SelectValue placeholder="Select result..." /></SelectTrigger>
                <SelectContent>
                  {resultOptions.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Emotion Before</label>
                <Select value={form.emotionBefore} onValueChange={v => setForm(f => ({ ...f, emotionBefore: v }))}>
                  <SelectTrigger className="border-2 focus:border-primary"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {EMOTION_OPTIONS.map(e => <SelectItem key={e.value} value={e.value}>{e.emoji} {e.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Emotion After</label>
                <Select value={form.emotionAfter} onValueChange={v => setForm(f => ({ ...f, emotionAfter: v }))}>
                  <SelectTrigger className="border-2 focus:border-primary"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {EMOTION_OPTIONS.map(e => <SelectItem key={e.value} value={e.value}>{e.emoji} {e.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Mistake Analysis */}
            <div className="border-t border-border pt-4 space-y-3">
              <h3 className="text-sm font-bold text-foreground">Mistake Analysis</h3>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Mistake Tag</label>
                <Select value={form.mistakeTag} onValueChange={v => setForm(f => ({ ...f, mistakeTag: v }))}>
                  <SelectTrigger className="border-2 focus:border-primary"><SelectValue placeholder="None" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {MISTAKE_TAGS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Textarea
                placeholder="What mistake happened? What rule was broken? What will you improve?"
                value={form.mistakeNotes}
                onChange={e => setForm(f => ({ ...f, mistakeNotes: e.target.value }))}
                className="min-h-[80px] resize-none border-2 focus:border-primary"
              />
            </div>

            {/* Chart Upload */}
            <div className="border-t border-border pt-4 space-y-3">
              <h3 className="text-sm font-bold text-foreground">Chart Screenshot</h3>
              <input ref={fileRef} type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleChartUpload} className="hidden" />
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading} className="w-full">
                <Upload className="w-4 h-4 mr-2" /> {uploading ? 'Uploading...' : 'Upload TradingView Chart'}
              </Button>
              <p className="text-xs text-muted-foreground">PNG, JPG, WEBP • Max 5MB</p>
              {chartPreview && (
                <div className="relative">
                  <img src={chartPreview} alt="Chart" className="rounded-lg w-full max-h-48 object-cover" />
                  <button onClick={() => { setChartPreview(null); setForm(f => ({ ...f, chartImageUrl: null })); }} className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={!isValid} className="bg-primary hover:bg-primary/90 btn-glow">
                Log Trade
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Lightbox */}
      <Dialog open={!!viewImage} onOpenChange={() => setViewImage(null)}>
        <DialogContent className="sm:max-w-[800px] bg-card border-border p-2">
          {viewImage && <img src={viewImage} alt="Chart" className="w-full rounded-lg" />}
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) { deleteEntry(deleteId); setDeleteId(null); } }}
        title="Delete Trade"
        description="Are you sure you want to delete this trade entry?"
      />
    </div>
  );
}
