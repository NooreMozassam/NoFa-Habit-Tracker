import { useState, useMemo } from 'react';
import { useTraderJournal } from '@/hooks/useTraderJournal';
import { useTraderMode } from '@/hooks/useTraderMode';
import { EMOTION_OPTIONS } from '@/types/trader';
import { format, parseISO } from 'date-fns';
import { History, Filter, TrendingUp, TrendingDown, Search, X, Image, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const resultOptions = [
  { value: 'all', label: 'All Results' },
  { value: 'tp_hit', label: 'TP Hit ✅' },
  { value: 'sl_hit', label: 'SL Hit ❌' },
  { value: 'manual_exit', label: 'Manual Exit ↩️' },
];

const resultColors: Record<string, string> = {
  tp_hit: 'text-green-400',
  sl_hit: 'text-red-400',
  manual_exit: 'text-yellow-400',
};

const scoreRanges = [
  { value: 'all', label: 'All Scores' },
  { value: '0-25', label: '0-25% (Poor)' },
  { value: '26-50', label: '26-50% (Below Avg)' },
  { value: '51-75', label: '51-75% (Good)' },
  { value: '76-100', label: '76-100% (Excellent)' },
];

export function TradeHistory() {
  const { entries, loading } = useTraderJournal();
  const { trades } = useTraderMode();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [resultFilter, setResultFilter] = useState('all');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [searchPair, setSearchPair] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [viewImages, setViewImages] = useState<string[] | null>(null);
  const [viewIndex, setViewIndex] = useState(0);

  // Map discipline scores from trades table to journal entries by date
  const tradeScoreMap = useMemo(() => {
    const map: Record<string, number> = {};
    trades.forEach(t => {
      if (t.disciplineScore != null) map[t.date] = t.disciplineScore;
    });
    return map;
  }, [trades]);

  const filtered = useMemo(() => {
    return entries.filter(e => {
      // Date range
      if (dateFrom && e.tradeDate < dateFrom) return false;
      if (dateTo && e.tradeDate > dateTo) return false;
      // Result
      if (resultFilter !== 'all' && e.result !== resultFilter) return false;
      // Pair search
      if (searchPair && !e.pair.toLowerCase().includes(searchPair.toLowerCase())) return false;
      // Discipline score (approximate match by date)
      if (scoreFilter !== 'all') {
        const score = tradeScoreMap[e.tradeDate];
        if (score == null) return false;
        const [min, max] = scoreFilter.split('-').map(Number);
        if (score < min || score > max) return false;
      }
      return true;
    });
  }, [entries, dateFrom, dateTo, resultFilter, scoreFilter, searchPair, tradeScoreMap]);

  const clearFilters = () => {
    setDateFrom(''); setDateTo(''); setResultFilter('all'); setScoreFilter('all'); setSearchPair('');
  };

  const hasActiveFilters = dateFrom || dateTo || resultFilter !== 'all' || scoreFilter !== 'all' || searchPair;

  const getEntryImages = (entry: typeof entries[0]) => {
    if (entry.chartImageUrls.length > 0) return entry.chartImageUrls;
    if (entry.chartImageUrl) return [entry.chartImageUrl];
    return [];
  };

  const stats = useMemo(() => {
    const wins = filtered.filter(e => e.result === 'tp_hit').length;
    const losses = filtered.filter(e => e.result === 'sl_hit').length;
    return { total: filtered.length, wins, losses, winRate: filtered.length ? Math.round((wins / filtered.length) * 100) : 0 };
  }, [filtered]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/20">
            <History className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Trade History</h1>
            <p className="text-sm text-muted-foreground">Filter and analyze past trades</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="gap-2">
          <Filter className="w-4 h-4" /> Filters
          {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-primary" />}
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Trades', value: stats.total, color: 'text-foreground' },
          { label: 'Wins', value: stats.wins, color: 'text-green-400' },
          { label: 'Losses', value: stats.losses, color: 'text-red-400' },
          { label: 'Win Rate', value: `${stats.winRate}%`, color: stats.winRate >= 50 ? 'text-green-400' : 'text-red-400' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-3 sm:p-4 text-center">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">{s.label}</p>
            <p className={`text-xl sm:text-2xl font-bold ${s.color} mt-1`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-card border border-border rounded-xl p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Filters</h3>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs gap-1">
                <X className="w-3 h-3" /> Clear All
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">Pair Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input placeholder="e.g. EUR/USD" value={searchPair} onChange={e => setSearchPair(e.target.value)} className="pl-9 border-2" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">From Date</label>
              <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="border-2" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">To Date</label>
              <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="border-2" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">Result</label>
              <Select value={resultFilter} onValueChange={setResultFilter}>
                <SelectTrigger className="border-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {resultOptions.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">Discipline Score</label>
              <Select value={scoreFilter} onValueChange={setScoreFilter}>
                <SelectTrigger className="border-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {scoreRanges.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      )}

      {/* Trade List */}
      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-2xl border border-border">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-lg text-foreground font-medium">No trades found</p>
          <p className="text-muted-foreground text-sm">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pair</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Dir</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">Entry</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">SL</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">TP</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Result</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Emotion</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Mistake</th>
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Chart</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry, i) => {
                  const images = getEntryImages(entry);
                  return (
                  <tr key={entry.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="p-3 text-foreground whitespace-nowrap">{format(parseISO(entry.tradeDate), 'MMM d')}</td>
                    <td className="p-3 font-semibold text-foreground">{entry.pair}</td>
                    <td className="p-3">
                      <span className={`flex items-center gap-1 ${entry.direction === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                        {entry.direction === 'buy' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {entry.direction.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3 text-foreground hidden sm:table-cell">{entry.entryPrice}</td>
                    <td className="p-3 text-red-400 hidden sm:table-cell">{entry.stopLoss}</td>
                    <td className="p-3 text-green-400 hidden sm:table-cell">{entry.takeProfit}</td>
                    <td className={`p-3 font-semibold ${resultColors[entry.result] || 'text-foreground'}`}>
                      {entry.result === 'tp_hit' ? '✅ TP' : entry.result === 'sl_hit' ? '❌ SL' : '↩️ Exit'}
                    </td>
                    <td className="p-3 hidden md:table-cell">
                      <span className="text-muted-foreground text-xs">
                        {EMOTION_OPTIONS.find(e => e.value === entry.emotionBefore)?.emoji} → {EMOTION_OPTIONS.find(e => e.value === entry.emotionAfter)?.emoji}
                      </span>
                    </td>
                    <td className="p-3 hidden lg:table-cell">
                      {entry.mistakeTag && (
                        <span className="bg-destructive/20 text-destructive px-2 py-0.5 rounded-full text-xs font-semibold">{entry.mistakeTag}</span>
                      )}
                    </td>
                    <td className="p-3">
                      {images.length > 0 ? (
                        <button onClick={() => { setViewImages(images); setViewIndex(0); }} className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
                          <div className="flex -space-x-2">
                            {images.slice(0, 3).map((img, idx) => (
                              <img
                                key={idx}
                                src={img}
                                alt={`Chart ${idx + 1}`}
                                className="w-8 h-8 sm:w-10 sm:h-10 rounded-md object-cover border-2 border-card"
                                loading="lazy"
                              />
                            ))}
                          </div>
                          {images.length > 3 && (
                            <span className="text-[10px] text-muted-foreground font-semibold">+{images.length - 3}</span>
                          )}
                        </button>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Image Lightbox */}
      {viewImages && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={() => setViewImages(null)}>
          <button className="absolute top-4 right-4 text-white/70 hover:text-white" onClick={() => setViewImages(null)}>
            <X className="w-8 h-8" />
          </button>
          <img src={viewImages[viewIndex]} alt="Chart" className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg" onClick={e => e.stopPropagation()} />
          {viewImages.length > 1 && (
            <>
              <button className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 rounded-full p-2" onClick={e => { e.stopPropagation(); setViewIndex(i => (i - 1 + viewImages.length) % viewImages.length); }}>
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <button className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 rounded-full p-2" onClick={e => { e.stopPropagation(); setViewIndex(i => (i + 1) % viewImages.length); }}>
                <ChevronRight className="w-6 h-6 text-white" />
              </button>
              <div className="absolute bottom-4 text-white/70 text-sm">{viewIndex + 1} / {viewImages.length}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
