import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface TraderJournalEntry {
  id: string;
  userId: string;
  pair: string;
  direction: 'buy' | 'sell';
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  result: 'tp_hit' | 'sl_hit' | 'manual_exit';
  mistakeTag: string | null;
  mistakeNotes: string | null;
  emotionBefore: string;
  emotionAfter: string;
  chartImageUrl: string | null;
  chartImageUrls: string[];
  tradeDate: string;
  createdAt: string;
}

export const MISTAKE_TAGS = [
  'Early Entry',
  'Late Entry',
  'Overtrading',
  'Ignored Stop Loss',
  'Revenge Trading',
  'Bad Risk Management',
  'Other',
] as const;

function mapEntry(row: any): TraderJournalEntry {
  return {
    id: row.id,
    userId: row.user_id,
    pair: row.pair,
    direction: row.direction,
    entryPrice: Number(row.entry_price),
    stopLoss: Number(row.stop_loss),
    takeProfit: Number(row.take_profit),
    result: row.result,
    mistakeTag: row.mistake_tag,
    mistakeNotes: row.mistake_notes,
    emotionBefore: row.emotion_before,
    emotionAfter: row.emotion_after,
    chartImageUrl: row.chart_image_url,
    chartImageUrls: Array.isArray(row.chart_image_urls) ? row.chart_image_urls : [],
    tradeDate: row.trade_date,
    createdAt: row.created_at,
  };
}

export function useTraderJournal() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<TraderJournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('trader_journal')
      .select('id, user_id, pair, direction, entry_price, stop_loss, take_profit, result, mistake_tag, mistake_notes, emotion_before, emotion_after, chart_image_url, chart_image_urls, trade_date, created_at')
      .eq('user_id', user.id)
      .order('trade_date', { ascending: false })
      .limit(200);
    if (!error) setEntries((data || []).map(mapEntry));
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  const addEntry = useCallback(async (entry: Omit<TraderJournalEntry, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;
    const { error } = await supabase.from('trader_journal').insert({
      user_id: user.id,
      pair: entry.pair,
      direction: entry.direction,
      entry_price: entry.entryPrice,
      stop_loss: entry.stopLoss,
      take_profit: entry.takeProfit,
      result: entry.result,
      mistake_tag: entry.mistakeTag,
      mistake_notes: entry.mistakeNotes,
      emotion_before: entry.emotionBefore,
      emotion_after: entry.emotionAfter,
      chart_image_url: entry.chartImageUrl,
      chart_image_urls: entry.chartImageUrls,
      trade_date: entry.tradeDate,
    });
    if (error) { toast.error('Failed to save trade'); return; }
    toast.success('Trade logged!');
    await fetchEntries();
  }, [user, fetchEntries]);

  const updateEntry = useCallback(async (id: string, entry: Partial<Omit<TraderJournalEntry, 'id' | 'userId' | 'createdAt'>>) => {
    if (!user) return;
    const payload: Record<string, any> = {};
    if (entry.pair !== undefined) payload.pair = entry.pair;
    if (entry.direction !== undefined) payload.direction = entry.direction;
    if (entry.entryPrice !== undefined) payload.entry_price = entry.entryPrice;
    if (entry.stopLoss !== undefined) payload.stop_loss = entry.stopLoss;
    if (entry.takeProfit !== undefined) payload.take_profit = entry.takeProfit;
    if (entry.result !== undefined) payload.result = entry.result;
    if (entry.mistakeTag !== undefined) payload.mistake_tag = entry.mistakeTag;
    if (entry.mistakeNotes !== undefined) payload.mistake_notes = entry.mistakeNotes;
    if (entry.emotionBefore !== undefined) payload.emotion_before = entry.emotionBefore;
    if (entry.emotionAfter !== undefined) payload.emotion_after = entry.emotionAfter;
    if (entry.chartImageUrl !== undefined) payload.chart_image_url = entry.chartImageUrl;
    if (entry.chartImageUrls !== undefined) payload.chart_image_urls = entry.chartImageUrls;
    if (entry.tradeDate !== undefined) payload.trade_date = entry.tradeDate;

    const { error } = await supabase.from('trader_journal').update(payload).eq('id', id).eq('user_id', user.id);
    if (error) { toast.error('Failed to update trade'); return; }
    toast.success('Trade updated!');
    await fetchEntries();
  }, [user, fetchEntries]);

  const deleteEntry = useCallback(async (id: string) => {
    const { error } = await supabase.from('trader_journal').delete().eq('id', id);
    if (error) { toast.error('Failed to delete'); return; }
    toast.success('Trade deleted');
    await fetchEntries();
  }, [fetchEntries]);

  return { entries, loading, addEntry, updateEntry, deleteEntry };
}
