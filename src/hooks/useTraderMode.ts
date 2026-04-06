import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import type { TraderChecklist, Trade, EmotionOption, TradeResult } from '@/types/trader';

function mapChecklist(row: any): TraderChecklist {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.date,
    marketBiasDefined: row.market_bias_defined,
    keyLevelsMarked: row.key_levels_marked,
    newsChecked: row.news_checked,
    riskPerTrade: row.risk_per_trade,
    maxDailyLoss: row.max_daily_loss,
    createdAt: row.created_at,
  };
}

function mapTrade(row: any): Trade {
  return {
    id: row.id,
    userId: row.user_id,
    checklistId: row.checklist_id,
    date: row.date,
    setupFollowed: row.setup_followed,
    entryFollowed: row.entry_followed,
    stopLossUsed: row.stop_loss_used,
    riskPercent: row.risk_percent,
    riskRewardRatio: row.risk_reward_ratio,
    emotionBefore: row.emotion_before,
    emotionAfter: row.emotion_after,
    result: row.result,
    disciplineScore: row.discipline_score,
    reviewCompleted: row.review_completed,
    isAplusSetup: row.is_aplus_setup,
    mainMistake: row.main_mistake,
    improvement: row.improvement,
    createdAt: row.created_at,
  };
}

export function calculateDisciplineScore(
  trade: { setupFollowed: boolean; stopLossUsed: boolean; riskPercent: number },
  checklist: { riskPerTrade: number | null; marketBiasDefined: boolean; keyLevelsMarked: boolean; newsChecked: boolean }
): number {
  let total = 4;
  let followed = 0;
  if (trade.setupFollowed) followed++;
  if (trade.stopLossUsed) followed++;
  if (checklist.riskPerTrade && trade.riskPercent <= checklist.riskPerTrade) followed++;
  if (checklist.marketBiasDefined && checklist.keyLevelsMarked && checklist.newsChecked) followed++;
  return Math.round((followed / total) * 100);
}

export function useTraderMode() {
  const { user } = useAuth();
  const [checklist, setChecklist] = useState<TraderChecklist | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch today's checklist
      const { data: cl } = await supabase
        .from('trader_checklists')
        .select('id, user_id, date, market_bias_defined, key_levels_marked, news_checked, risk_per_trade, max_daily_loss, created_at')
        .eq('user_id', user.id)
        .eq('date', today)
        .maybeSingle();
      setChecklist(cl ? mapChecklist(cl) : null);

      // Fetch all trades
      const { data: tr } = await supabase
        .from('trades')
        .select('id, user_id, checklist_id, date, setup_followed, entry_followed, stop_loss_used, risk_percent, risk_reward_ratio, emotion_before, emotion_after, result, discipline_score, review_completed, is_aplus_setup, main_mistake, improvement, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(500);
      setTrades((tr || []).map(mapTrade));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user, today]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const saveChecklist = useCallback(async (data: Partial<TraderChecklist>) => {
    if (!user) return;

    // Optimistic update: merge new data into current checklist state immediately
    const merged: TraderChecklist = {
      id: checklist?.id || '',
      userId: user.id,
      date: today,
      marketBiasDefined: data.marketBiasDefined ?? checklist?.marketBiasDefined ?? false,
      keyLevelsMarked: data.keyLevelsMarked ?? checklist?.keyLevelsMarked ?? false,
      newsChecked: data.newsChecked ?? checklist?.newsChecked ?? false,
      riskPerTrade: data.riskPerTrade !== undefined ? data.riskPerTrade : (checklist?.riskPerTrade ?? null),
      maxDailyLoss: data.maxDailyLoss !== undefined ? data.maxDailyLoss : (checklist?.maxDailyLoss ?? null),
      createdAt: checklist?.createdAt || new Date().toISOString(),
    };

    if (checklist) {
      setChecklist(merged);
      const { error } = await supabase
        .from('trader_checklists')
        .update({
          market_bias_defined: merged.marketBiasDefined,
          key_levels_marked: merged.keyLevelsMarked,
          news_checked: merged.newsChecked,
          risk_per_trade: merged.riskPerTrade,
          max_daily_loss: merged.maxDailyLoss,
        })
        .eq('id', checklist.id);
      if (error) {
        toast.error('Failed to update checklist');
        await fetchData(); // revert on error
      }
    } else {
      const { data: inserted, error } = await supabase
        .from('trader_checklists')
        .insert({
          user_id: user.id,
          date: today,
          market_bias_defined: merged.marketBiasDefined,
          key_levels_marked: merged.keyLevelsMarked,
          news_checked: merged.newsChecked,
          risk_per_trade: merged.riskPerTrade,
          max_daily_loss: merged.maxDailyLoss,
        })
        .select()
        .single();
      if (error) {
        toast.error('Failed to create checklist');
        return;
      }
      if (inserted) {
        setChecklist(mapChecklist(inserted));
      }
    }
  }, [user, checklist, today, fetchData]);

  const isChecklistComplete = checklist
    ? checklist.marketBiasDefined && checklist.keyLevelsMarked && checklist.newsChecked
      && checklist.riskPerTrade != null && checklist.riskPerTrade > 0
      && checklist.maxDailyLoss != null && checklist.maxDailyLoss > 0
    : false;

  const logTrade = useCallback(async (data: {
    date: string;
    setupFollowed: boolean;
    entryFollowed: boolean;
    stopLossUsed: boolean;
    riskPercent: number;
    riskRewardRatio: number;
    emotionBefore: EmotionOption;
    emotionAfter: EmotionOption;
    result: TradeResult;
  }) => {
    if (!user || !checklist) return;
    const score = calculateDisciplineScore(
      { setupFollowed: data.setupFollowed, stopLossUsed: data.stopLossUsed, riskPercent: data.riskPercent },
      checklist
    );
    const { error } = await supabase
      .from('trades')
      .insert({
        user_id: user.id,
        checklist_id: checklist.id,
        date: data.date,
        setup_followed: data.setupFollowed,
        entry_followed: data.entryFollowed,
        stop_loss_used: data.stopLossUsed,
        risk_percent: data.riskPercent,
        risk_reward_ratio: data.riskRewardRatio,
        emotion_before: data.emotionBefore,
        emotion_after: data.emotionAfter,
        result: data.result,
        discipline_score: score,
        review_completed: false,
      });
    if (error) { toast.error('Failed to log trade'); return; }
    toast.success(`Trade logged! Discipline: ${score}%`);
    await fetchData();
  }, [user, checklist, fetchData]);

  const submitReview = useCallback(async (tradeId: string, review: {
    isAplusSetup: boolean;
    mainMistake: string;
    improvement: string;
  }) => {
    const { error } = await supabase
      .from('trades')
      .update({
        review_completed: true,
        is_aplus_setup: review.isAplusSetup,
        main_mistake: review.mainMistake,
        improvement: review.improvement,
      })
      .eq('id', tradeId);
    if (error) { toast.error('Failed to submit review'); return; }
    toast.success('Review submitted!');
    await fetchData();
  }, [fetchData]);

  // Analytics
  const avgDisciplineScore = trades.length
    ? Math.round(trades.reduce((s, t) => s + (t.disciplineScore || 0), 0) / trades.length)
    : 0;

  const ruleViolations = trades.reduce((count, t) => {
    let v = 0;
    if (!t.setupFollowed) v++;
    if (!t.stopLossUsed) v++;
    if (!t.entryFollowed) v++;
    return count + v;
  }, 0);

  const emotionCounts: Record<string, number> = {};
  trades.forEach(t => {
    emotionCounts[t.emotionBefore] = (emotionCounts[t.emotionBefore] || 0) + 1;
  });
  const mostFrequentEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  return {
    checklist,
    trades,
    loading,
    isChecklistComplete,
    saveChecklist,
    logTrade,
    submitReview,
    analytics: {
      avgDisciplineScore,
      ruleViolations,
      mostFrequentEmotion,
      trades,
    },
  };
}
