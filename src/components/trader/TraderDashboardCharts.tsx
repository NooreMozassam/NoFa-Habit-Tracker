import { useMemo } from 'react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import type { TraderJournalEntry } from '@/hooks/useTraderJournal';
import { MISTAKE_TAGS } from '@/hooks/useTraderJournal';

interface Props {
  entries: TraderJournalEntry[];
}

const PIE_COLORS = [
  'hsl(var(--primary))',
  'hsl(0 84% 60%)',
  'hsl(45 93% 47%)',
  'hsl(142 71% 45%)',
  'hsl(271 76% 53%)',
  'hsl(199 89% 48%)',
  'hsl(24 95% 53%)',
];

export function TraderDashboardCharts({ entries }: Props) {
  // Win/Loss Bar Chart data - grouped by month
  const winLossData = useMemo(() => {
    if (!entries.length) return [];
    const months: Record<string, { wins: number; losses: number; manual: number }> = {};
    entries.forEach(e => {
      const month = e.tradeDate.slice(0, 7); // YYYY-MM
      if (!months[month]) months[month] = { wins: 0, losses: 0, manual: 0 };
      if (e.result === 'tp_hit') months[month].wins++;
      else if (e.result === 'sl_hit') months[month].losses++;
      else months[month].manual++;
    });
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, d]) => ({
        month: new Date(month + '-01').toLocaleDateString('en', { month: 'short', year: '2-digit' }),
        Wins: d.wins,
        Losses: d.losses,
        Manual: d.manual,
      }));
  }, [entries]);

  // Equity Growth (cumulative win/loss count)
  const equityData = useMemo(() => {
    if (!entries.length) return [];
    const sorted = [...entries].sort((a, b) => a.tradeDate.localeCompare(b.tradeDate));
    let equity = 0;
    return sorted.map((e, i) => {
      if (e.result === 'tp_hit') equity++;
      else if (e.result === 'sl_hit') equity--;
      return {
        trade: i + 1,
        equity,
        date: e.tradeDate,
      };
    });
  }, [entries]);

  // Mistake Frequency Pie
  const mistakeData = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach(e => {
      if (e.mistakeTag) {
        counts[e.mistakeTag] = (counts[e.mistakeTag] || 0) + 1;
      }
    });
    if (!Object.keys(counts).length) return [];
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }, [entries]);

  const barConfig = {
    Wins: { label: 'Wins', color: 'hsl(142 71% 45%)' },
    Losses: { label: 'Losses', color: 'hsl(0 84% 60%)' },
    Manual: { label: 'Manual Exit', color: 'hsl(45 93% 47%)' },
  };

  const lineConfig = {
    equity: { label: 'Equity Curve', color: 'hsl(var(--primary))' },
  };

  if (!entries.length) return null;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Win/Loss Bar Chart */}
      {winLossData.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-3">
          <h3 className="text-sm font-bold text-foreground">📊 Win / Loss Distribution</h3>
          <ChartContainer config={barConfig} className="h-[200px] sm:h-[250px] w-full">
            <BarChart data={winLossData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} className="text-muted-foreground" />
              <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" allowDecimals={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="Wins" fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Losses" fill="hsl(0 84% 60%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Manual" fill="hsl(45 93% 47%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </div>
      )}

      {/* Equity Growth Line Chart */}
      {equityData.length >= 2 && (
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-3">
          <h3 className="text-sm font-bold text-foreground">📈 Equity Growth Curve</h3>
          <ChartContainer config={lineConfig} className="h-[200px] sm:h-[250px] w-full">
            <LineChart data={equityData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
              <XAxis dataKey="trade" tick={{ fontSize: 10 }} className="text-muted-foreground" label={{ value: 'Trade #', position: 'insideBottom', offset: -2, fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line type="monotone" dataKey="equity" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ChartContainer>
        </div>
      )}

      {/* Mistake Frequency Pie Chart */}
      {mistakeData.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-3">
          <h3 className="text-sm font-bold text-foreground">🎯 Mistake Frequency</h3>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <ChartContainer config={{ mistakes: { label: 'Mistakes' } }} className="h-[200px] w-[200px] sm:h-[220px] sm:w-[220px]">
              <PieChart>
                <Pie
                  data={mistakeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {mistakeData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
            <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
              {mistakeData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-1.5 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-muted-foreground">{d.name} ({d.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
