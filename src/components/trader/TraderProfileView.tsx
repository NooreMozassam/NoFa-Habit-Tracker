import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useTraderProfile, TRADING_STYLES, EXPERIENCE_LEVELS, MARKETS } from '@/hooks/useTraderProfile';
import { useTraderJournal } from '@/hooks/useTraderJournal';
import { useTraderMode } from '@/hooks/useTraderMode';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Save, TrendingUp, Target, Award, AlertTriangle, BarChart3, User } from 'lucide-react';
import { toast } from 'sonner';

const PIE_COLORS = ['hsl(142 71% 45%)', 'hsl(0 84% 60%)', 'hsl(45 93% 47%)'];

export function TraderProfileView() {
  const { profile, loading, saveProfile } = useTraderProfile();
  const { entries } = useTraderJournal();
  const { trades } = useTraderMode();

  const [tradingStyle, setTradingStyle] = useState('day_trading');
  const [experienceLevel, setExperienceLevel] = useState('beginner');
  const [preferredMarket, setPreferredMarket] = useState('forex');
  const [riskPerTrade, setRiskPerTrade] = useState('1');
  const initializedRef = useRef(false);

  useEffect(() => {
    if (profile && !initializedRef.current) {
      setTradingStyle(profile.tradingStyle);
      setExperienceLevel(profile.experienceLevel);
      setPreferredMarket(profile.preferredMarket);
      setRiskPerTrade(String(profile.riskPerTrade));
      initializedRef.current = true;
    }
  }, [profile]);

  const handleSave = async () => {
    await saveProfile({
      tradingStyle,
      experienceLevel,
      preferredMarket,
      riskPerTrade: Number(riskPerTrade) || 1,
    });
  };

  // Stats from journal entries
  const stats = useMemo(() => {
    const total = entries.length;
    const wins = entries.filter(e => e.result === 'tp_hit').length;
    const losses = entries.filter(e => e.result === 'sl_hit').length;
    const winRate = total ? Math.round((wins / total) * 100) : 0;

    // Best RR & worst loss
    let bestRR = 0;
    let worstLoss = 0;
    entries.forEach(e => {
      const riskAmt = Math.abs(e.entryPrice - e.stopLoss);
      const rewardAmt = Math.abs(e.takeProfit - e.entryPrice);
      const rr = riskAmt > 0 ? rewardAmt / riskAmt : 0;
      if (e.result === 'tp_hit' && rr > bestRR) bestRR = rr;
      if (e.result === 'sl_hit') {
        const lossPips = riskAmt;
        if (lossPips > worstLoss) worstLoss = lossPips;
      }
    });

    return { total, wins, losses, winRate, bestRR: bestRR.toFixed(1), worstLoss: worstLoss.toFixed(2) };
  }, [entries]);

  // Monthly profit chart (wins - losses per month)
  const monthlyData = useMemo(() => {
    const months: Record<string, { wins: number; losses: number }> = {};
    entries.forEach(e => {
      const m = e.tradeDate.slice(0, 7);
      if (!months[m]) months[m] = { wins: 0, losses: 0 };
      if (e.result === 'tp_hit') months[m].wins++;
      else if (e.result === 'sl_hit') months[m].losses++;
    });
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([m, d]) => ({
        month: new Date(m + '-01').toLocaleDateString('en', { month: 'short' }),
        profit: d.wins - d.losses,
      }));
  }, [entries]);

  // Trade outcome pie
  const outcomePie = useMemo(() => {
    const wins = entries.filter(e => e.result === 'tp_hit').length;
    const losses = entries.filter(e => e.result === 'sl_hit').length;
    const manual = entries.filter(e => e.result === 'manual_exit').length;
    if (!entries.length) return [];
    return [
      { name: 'Wins', value: wins },
      { name: 'Losses', value: losses },
      { name: 'Manual', value: manual },
    ].filter(d => d.value > 0);
  }, [entries]);

  // Session performance (morning/afternoon/evening based on created_at)
  const sessionData = useMemo(() => {
    const sessions: Record<string, { wins: number; total: number }> = {
      'Morning': { wins: 0, total: 0 },
      'Afternoon': { wins: 0, total: 0 },
      'Evening': { wins: 0, total: 0 },
    };
    entries.forEach(e => {
      const hour = new Date(e.createdAt).getHours();
      let session = 'Evening';
      if (hour >= 6 && hour < 12) session = 'Morning';
      else if (hour >= 12 && hour < 18) session = 'Afternoon';
      sessions[session].total++;
      if (e.result === 'tp_hit') sessions[session].wins++;
    });
    return Object.entries(sessions)
      .filter(([, d]) => d.total > 0)
      .map(([session, d]) => ({
        session,
        winRate: d.total ? Math.round((d.wins / d.total) * 100) : 0,
        total: d.total,
      }));
  }, [entries]);

  const statCards = [
    { title: 'Total Trades', value: stats.total, icon: BarChart3, color: 'text-primary', bg: 'bg-primary/15' },
    { title: 'Win Rate', value: `${stats.winRate}%`, icon: TrendingUp, color: stats.winRate >= 50 ? 'text-green-400' : 'text-red-400', bg: stats.winRate >= 50 ? 'bg-green-500/15' : 'bg-red-500/15' },
    { title: 'Best R:R', value: `${stats.bestRR}R`, icon: Award, color: 'text-amber-400', bg: 'bg-amber-500/15' },
    { title: 'Worst Loss', value: stats.worstLoss, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/15' },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 md:space-y-8">
      {/* Header */}
      <div className="text-center space-y-1 sm:space-y-2">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">Trader Profile</h1>
        <p className="text-muted-foreground text-sm sm:text-base md:text-lg">Your trading identity & stats 📊</p>
      </div>

      {/* Profile Settings */}
      <div className="editor-surface bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 shadow-xl">
        <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
          <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Trading Identity
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-medium text-muted-foreground">Trading Style</label>
            <Select value={tradingStyle} onValueChange={setTradingStyle}>
              <SelectTrigger className="border-2 focus:border-primary"><SelectValue /></SelectTrigger>
              <SelectContent>
                {TRADING_STYLES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-medium text-muted-foreground">Experience Level</label>
            <Select value={experienceLevel} onValueChange={setExperienceLevel}>
              <SelectTrigger className="border-2 focus:border-primary"><SelectValue /></SelectTrigger>
              <SelectContent>
                {EXPERIENCE_LEVELS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-medium text-muted-foreground">Preferred Market</label>
            <Select value={preferredMarket} onValueChange={setPreferredMarket}>
              <SelectTrigger className="border-2 focus:border-primary"><SelectValue /></SelectTrigger>
              <SelectContent>
                {MARKETS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs sm:text-sm font-medium text-muted-foreground">Risk Per Trade (%)</label>
            <Input type="number" step="0.1" min="0.1" max="10" value={riskPerTrade} onChange={e => setRiskPerTrade(e.target.value)} className="border-2 focus:border-primary" />
          </div>
        </div>
        <Button onClick={handleSave} className="w-full bg-primary hover:bg-primary/90 btn-glow">
          <Save className="w-4 h-4 mr-2" /> Save Trader Profile
        </Button>
      </div>

      {/* Trading Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        {statCards.map(card => (
          <div key={card.title} className="bg-card border border-border rounded-xl p-3 sm:p-4 space-y-2">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
                <card.icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{card.title}</span>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-foreground">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      {entries.length > 0 && (
        <>
          {/* Monthly Profit Chart */}
          {monthlyData.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-3">
              <h3 className="text-sm font-bold text-foreground">📅 Monthly Net Trades</h3>
              <ChartContainer config={{ profit: { label: 'Net', color: 'hsl(var(--primary))' } }} className="h-[200px] sm:h-[250px] w-full">
                <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="profit" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </div>
          )}

          {/* Trade Outcome Pie */}
          {outcomePie.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-3">
              <h3 className="text-sm font-bold text-foreground">🎯 Trade Outcomes</h3>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <ChartContainer config={{ outcome: { label: 'Outcome' } }} className="h-[200px] w-[200px]">
                  <PieChart>
                    <Pie data={outcomePie} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {outcomePie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ChartContainer>
                <div className="flex flex-wrap gap-3 justify-center">
                  {outcomePie.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-1.5 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                      <span className="text-muted-foreground">{d.name}: <span className="text-foreground font-semibold">{d.value}</span></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Session Performance */}
          {sessionData.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-3">
              <h3 className="text-sm font-bold text-foreground">⏰ Session Performance</h3>
              <ChartContainer config={{ winRate: { label: 'Win Rate %', color: 'hsl(var(--primary))' } }} className="h-[200px] sm:h-[250px] w-full">
                <BarChart data={sessionData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                  <XAxis dataKey="session" tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="winRate" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
