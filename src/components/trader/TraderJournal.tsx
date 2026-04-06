import { useState, useRef, useEffect } from 'react';
import { useDraft } from '@/hooks/useDraft';
import { useTraderJournal, MISTAKE_TAGS } from '@/hooks/useTraderJournal';
import { EMOTION_OPTIONS } from '@/types/trader';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { format, parseISO } from 'date-fns';
import { BookOpen, Plus, Trash2, Upload, X, TrendingUp, TrendingDown, Image, ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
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
  const { entries, loading, addEntry, updateEntry, deleteEntry } = useTraderJournal();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [chartPreviews, setChartPreviews] = useState<string[]>([]);
  const [viewImages, setViewImages] = useState<string[] | null>(null);
  const [viewIndex, setViewIndex] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm, clearFormDraft] = useDraft('trader-journal-form', {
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
    chartImageUrls: [] as string[],
  });

  const resetForm = () => {
    clearFormDraft();
    setForm({
      tradeDate: format(new Date(), 'yyyy-MM-dd'),
      pair: '', direction: '', entryPrice: '', stopLoss: '', takeProfit: '',
      result: '', emotionBefore: '', emotionAfter: '', mistakeTag: '', mistakeNotes: '',
      chartImageUrls: [],
    });
    setChartPreviews([]);
    setEditingId(null);
  };

  const openEdit = (entry: typeof entries[0]) => {
    setEditingId(entry.id);
    const images = entry.chartImageUrls.length > 0 ? entry.chartImageUrls : entry.chartImageUrl ? [entry.chartImageUrl] : [];
    setForm({
      tradeDate: entry.tradeDate,
      pair: entry.pair,
      direction: entry.direction,
      entryPrice: String(entry.entryPrice),
      stopLoss: String(entry.stopLoss),
      takeProfit: String(entry.takeProfit),
      result: entry.result,
      emotionBefore: entry.emotionBefore,
      emotionAfter: entry.emotionAfter,
      mistakeTag: entry.mistakeTag || '',
      mistakeNotes: entry.mistakeNotes || '',
      chartImageUrls: images,
    });
    setChartPreviews(images); // existing URLs serve as previews
    setIsOpen(true);
  };

  const handleChartUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user) return;
    setUploading(true);
    const newUrls: string[] = [];
    const newPreviews: string[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) { alert('Max 5MB per file'); continue; }
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { alert('Only PNG, JPG, WEBP'); continue; }
      const ext = file.name.split('.').pop();
      const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from('trader-charts').upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from('trader-charts').getPublicUrl(path);
        newUrls.push(data.publicUrl);
        newPreviews.push(URL.createObjectURL(file));
      }
    }
    setForm(f => ({ ...f, chartImageUrls: [...f.chartImageUrls, ...newUrls] }));
    setChartPreviews(p => [...p, ...newPreviews]);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const removeChartImage = (index: number) => {
    setForm(f => ({ ...f, chartImageUrls: f.chartImageUrls.filter((_, i) => i !== index) }));
    setChartPreviews(p => p.filter((_, i) => i !== index));
  };

  const isValid = form.pair && form.direction && form.entryPrice && form.stopLoss && form.takeProfit
    && form.result && form.emotionBefore && form.emotionAfter;

  const handleSubmit = async () => {
    if (!isValid) return;
    const payload = {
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
      chartImageUrl: form.chartImageUrls[0] || null,
      chartImageUrls: form.chartImageUrls,
    };
    if (editingId) {
      await updateEntry(editingId, payload);
    } else {
      await addEntry(payload);
    }
    resetForm();
    setIsOpen(false);
  };

  const getEntryImages = (entry: typeof entries[0]) => {
    if (entry.chartImageUrls.length > 0) return entry.chartImageUrls;
    if (entry.chartImageUrl) return [entry.chartImageUrl];
    return [];
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/20">
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Trade Journal</h1>
            <p className="text-sm text-muted-foreground">Log and review your trades</p>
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
            const images = getEntryImages(entry);
            return (
              <div key={entry.id} className={`${cardColors[index % cardColors.length]} backdrop-blur-sm border rounded-xl p-4 sm:p-5 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg`}>
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                    <span className="text-primary font-semibold italic text-sm sm:text-base">
                      {format(parseISO(entry.tradeDate), 'MMM d, yyyy')}
                    </span>
                    <span className="bg-muted/80 text-foreground text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 rounded-full">
                      {entry.pair}
                    </span>
                    <span className={`flex items-center gap-1 text-xs sm:text-sm font-semibold ${entry.direction === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                      {entry.direction === 'buy' ? <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" /> : <TrendingDown className="w-3 h-3 sm:w-4 sm:h-4" />}
                      {entry.direction.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs sm:text-sm font-bold ${rc?.color}`}>{rc?.label}</span>
                    {images.length > 0 && (
                      <button onClick={() => { setViewImages(images); setViewIndex(0); }} className="p-1.5 hover:opacity-70">
                        <Image className="w-4 h-4 text-primary" />
                        {images.length > 1 && <span className="text-[10px] text-primary ml-0.5">{images.length}</span>}
                      </button>
                    )}
                    <button onClick={() => openEdit(entry)} className="p-1.5 hover:opacity-70 text-primary">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => setDeleteId(entry.id)} className="p-1.5 hover:opacity-70 text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-3 text-xs sm:text-sm mb-2">
                  <div><span className="text-muted-foreground">Entry:</span> <span className="text-foreground font-medium">{entry.entryPrice}</span></div>
                  <div><span className="text-muted-foreground">SL:</span> <span className="text-red-400 font-medium">{entry.stopLoss}</span></div>
                  <div><span className="text-muted-foreground">TP:</span> <span className="text-green-400 font-medium">{entry.takeProfit}</span></div>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm flex-wrap">
                  <span className="text-muted-foreground">Before: {EMOTION_OPTIONS.find(e => e.value === entry.emotionBefore)?.emoji} {entry.emotionBefore}</span>
                  <span className="text-muted-foreground">After: {EMOTION_OPTIONS.find(e => e.value === entry.emotionAfter)?.emoji} {entry.emotionAfter}</span>
                </div>
                {entry.mistakeTag && (
                  <div className="mt-2 text-sm">
                    <span className="bg-destructive/20 text-destructive px-2 py-0.5 rounded-full text-xs font-semibold">{entry.mistakeTag}</span>
                    {entry.mistakeNotes && <p className="text-muted-foreground mt-1 text-xs sm:text-sm">{entry.mistakeNotes}</p>}
                  </div>
                )}
                {/* Before/After Chart Comparison */}
                {images.length >= 2 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">📸 Before / After</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="relative">
                        <span className="absolute top-1 left-1 bg-background/80 text-[10px] font-bold px-1.5 py-0.5 rounded text-foreground z-10">Before</span>
                        <img src={images[0]} alt="Before" className="w-full h-24 sm:h-32 object-cover rounded-lg cursor-pointer border border-border" onClick={() => { setViewImages(images); setViewIndex(0); }} />
                      </div>
                      <div className="relative">
                        <span className="absolute top-1 left-1 bg-background/80 text-[10px] font-bold px-1.5 py-0.5 rounded text-foreground z-10">After</span>
                        <img src={images[1]} alt="After" className="w-full h-24 sm:h-32 object-cover rounded-lg cursor-pointer border border-border" onClick={() => { setViewImages(images); setViewIndex(1); }} />
                      </div>
                    </div>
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
              {editingId ? <Pencil className="w-5 h-5 text-primary" /> : <Plus className="w-5 h-5 text-primary" />}
              {editingId ? 'Edit Trade' : 'Log Trade'}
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

            {/* Multiple Chart Upload */}
            <div className="border-t border-border pt-4 space-y-3">
              <h3 className="text-sm font-bold text-foreground">Chart Screenshots</h3>
              <p className="text-xs text-muted-foreground">Upload before/after charts or multiple screenshots</p>
              <input ref={fileRef} type="file" accept=".png,.jpg,.jpeg,.webp" multiple onChange={handleChartUpload} className="hidden" />
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading} className="w-full">
                <Upload className="w-4 h-4 mr-2" /> {uploading ? 'Uploading...' : 'Upload Charts (multiple)'}
              </Button>
              <p className="text-xs text-muted-foreground">PNG, JPG, WEBP • Max 5MB each</p>
              {chartPreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {chartPreviews.map((preview, i) => (
                    <div key={i} className="relative group">
                      <span className="absolute top-1 left-1 bg-background/80 text-[10px] font-bold px-1.5 py-0.5 rounded text-foreground z-10">
                        {i === 0 ? 'Before' : i === 1 ? 'After' : `#${i + 1}`}
                      </span>
                      <img src={preview} alt={`Chart ${i + 1}`} className="rounded-lg w-full h-24 object-cover border border-border" />
                      <button onClick={() => removeChartImage(i)} className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={!isValid} className="bg-primary hover:bg-primary/90 btn-glow">
                {editingId ? 'Save Changes' : 'Log Trade'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Lightbox with navigation */}
      <Dialog open={!!viewImages} onOpenChange={() => setViewImages(null)}>
        <DialogContent className="sm:max-w-[800px] bg-card border-border p-2 sm:p-4">
          {viewImages && viewImages.length > 0 && (
            <div className="space-y-3">
              <div className="relative">
                <img src={viewImages[viewIndex]} alt={`Chart ${viewIndex + 1}`} className="w-full rounded-lg" />
                {viewImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setViewIndex(i => (i - 1 + viewImages.length) % viewImages.length)}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 rounded-full p-2 hover:bg-background transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5 text-foreground" />
                    </button>
                    <button
                      onClick={() => setViewIndex(i => (i + 1) % viewImages.length)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/80 rounded-full p-2 hover:bg-background transition-colors"
                    >
                      <ChevronRight className="w-5 h-5 text-foreground" />
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-background/80 px-3 py-1 rounded-full text-xs font-semibold text-foreground">
                      {viewIndex === 0 ? 'Before' : viewIndex === 1 ? 'After' : `#${viewIndex + 1}`} • {viewIndex + 1}/{viewImages.length}
                    </div>
                  </>
                )}
              </div>
              {/* Thumbnail strip */}
              {viewImages.length > 1 && (
                <div className="flex gap-2 justify-center overflow-x-auto py-1">
                  {viewImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setViewIndex(i)}
                      className={`w-16 h-12 rounded-md overflow-hidden border-2 transition-all flex-shrink-0 ${i === viewIndex ? 'border-primary scale-105' : 'border-border opacity-60 hover:opacity-100'}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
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
