import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface TraderProfile {
  id: string;
  userId: string;
  tradingStyle: string;
  experienceLevel: string;
  preferredMarket: string;
  riskPerTrade: number;
  createdAt: string;
  updatedAt: string;
}

const TRADING_STYLES = [
  { value: 'scalping', label: 'Scalping' },
  { value: 'day_trading', label: 'Day Trading' },
  { value: 'swing_trading', label: 'Swing Trading' },
  { value: 'position_trading', label: 'Position Trading' },
];

const EXPERIENCE_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'professional', label: 'Professional' },
];

const MARKETS = [
  { value: 'forex', label: 'Forex' },
  { value: 'crypto', label: 'Crypto' },
  { value: 'stocks', label: 'Stocks' },
  { value: 'futures', label: 'Futures' },
  { value: 'options', label: 'Options' },
  { value: 'indices', label: 'Indices' },
];

export { TRADING_STYLES, EXPERIENCE_LEVELS, MARKETS };

function mapProfile(row: any): TraderProfile {
  return {
    id: row.id,
    userId: row.user_id,
    tradingStyle: row.trading_style || 'day_trading',
    experienceLevel: row.experience_level || 'beginner',
    preferredMarket: row.preferred_market || 'forex',
    riskPerTrade: Number(row.risk_per_trade) || 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function useTraderProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<TraderProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('trader_profiles')
      .select('id, user_id, trading_style, experience_level, preferred_market, risk_per_trade, created_at, updated_at')
      .eq('user_id', user.id)
      .maybeSingle();
    if (data) setProfile(mapProfile(data));
    else setProfile(null);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const saveProfile = useCallback(async (updates: Partial<Omit<TraderProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>) => {
    if (!user) return;
    if (profile) {
      const { error } = await supabase
        .from('trader_profiles')
        .update({
          trading_style: updates.tradingStyle ?? profile.tradingStyle,
          experience_level: updates.experienceLevel ?? profile.experienceLevel,
          preferred_market: updates.preferredMarket ?? profile.preferredMarket,
          risk_per_trade: updates.riskPerTrade ?? profile.riskPerTrade,
        })
        .eq('id', profile.id);
      if (error) { toast.error('Failed to update trader profile'); return; }
    } else {
      const { error } = await supabase
        .from('trader_profiles')
        .insert({
          user_id: user.id,
          trading_style: updates.tradingStyle ?? 'day_trading',
          experience_level: updates.experienceLevel ?? 'beginner',
          preferred_market: updates.preferredMarket ?? 'forex',
          risk_per_trade: updates.riskPerTrade ?? 1,
        });
      if (error) { toast.error('Failed to create trader profile'); return; }
    }
    toast.success('Trader profile saved!');
    await fetchProfile();
  }, [user, profile, fetchProfile]);

  return { profile, loading, saveProfile };
}
