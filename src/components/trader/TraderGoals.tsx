import { useState } from 'react';
import { useTraderGoals } from '@/hooks/useTraderGoals';
import { format } from 'date-fns';
import { Target, Plus, Calendar, Trash2, Trophy, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { cn } from '@/lib/utils';

const goalGradients = [
  'bg-gradient-to-br from-emerald-500/30 via-teal-500/20 to-cyan-500/30',
  'bg-gradient-to-br from-violet-500/30 via-purple-500/20 to-fuchsia-500/30',
  'bg-gradient-to-br from-amber-500/30 via-orange-500/20 to-rose-500/30',
  'bg-gradient-to-br from-blue-500/30 via-indigo-500/20 to-purple-500/30',
  'bg-gradient-to-br from-pink-500/30 via-rose-500/20 to-red-500/30',
];

export function TraderGoals() {
  const { pendingGoals, achievedGoals, failedGoals, addGoal, achieveGoal, deleteGoal, loading } = useTraderGoals();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleAdd = () => {
    if (title.trim() && targetDate) {
      addGoal(title.trim(), targetDate);
      setTitle(''); setTargetDate(''); setIsOpen(false);
    }
  };

  const getDaysRemaining = (d: string) => {
    return Math.ceil((new Date(d).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/20 via-background to-background p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-primary/20">
              <Target className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Trading Goals</h1>
              <p className="text-sm text-muted-foreground">Track your trading milestones</p>
            </div>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="icon" className="rounded-full h-12 w-12 shadow-lg btn-glow">
                <Plus className="w-5 h-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="glass border-primary/20 animate-scale-in">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" /> New Trading Goal
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <Input placeholder="e.g. Complete 50 backtested trades" value={title} onChange={e => setTitle(e.target.value)} className="bg-secondary/50 border-primary/20 input-glow" />
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground flex items-center gap-2"><Calendar className="w-4 h-4" />Target Date</label>
                  <Input type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)} min={format(new Date(), 'yyyy-MM-dd')} className="bg-secondary/50 border-primary/20 input-glow" />
                </div>
                <Button onClick={handleAdd} className="w-full btn-glow" disabled={!title.trim() || !targetDate}>Add Goal</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="glass rounded-xl p-3 text-center">
            <Clock className="w-5 h-5 text-yellow-500 mx-auto mb-1" /><p className="text-lg font-bold text-foreground">{pendingGoals.length}</p><p className="text-xs text-muted-foreground">Active</p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <Trophy className="w-5 h-5 text-primary mx-auto mb-1" /><p className="text-lg font-bold text-foreground">{achievedGoals.length}</p><p className="text-xs text-muted-foreground">Achieved</p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <XCircle className="w-5 h-5 text-destructive mx-auto mb-1" /><p className="text-lg font-bold text-foreground">{failedGoals.length}</p><p className="text-xs text-muted-foreground">Failed</p>
          </div>
        </div>
      </div>

      {/* Active */}
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2"><Clock className="w-5 h-5 text-yellow-500" />Active Goals</h2>
        {pendingGoals.length === 0 ? (
          <div className="glass rounded-xl p-6 text-center"><Target className="w-10 h-10 text-muted-foreground mx-auto mb-2 opacity-50" /><p className="text-muted-foreground">No active trading goals</p></div>
        ) : (
          <div className="space-y-3">{pendingGoals.map((g, i) => {
            const days = getDaysRemaining(g.targetDate);
            return (
              <div key={g.id} className={`rounded-xl p-4 backdrop-blur-sm border-none shadow-lg shadow-primary/10 ${goalGradients[i % goalGradients.length]}`}>
                <div className="flex items-start gap-3">
                  <button onClick={() => achieveGoal(g.id)} className="mt-1 w-6 h-6 rounded-full border-2 border-primary/50 flex items-center justify-center hover:bg-primary/20 transition-all hover:scale-110"><span className="opacity-0 hover:opacity-100">✓</span></button>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{g.title}</h3>
                    <div className={`flex items-center gap-2 mt-2 text-xs ${days <= 3 ? 'text-destructive' : 'text-muted-foreground'}`}><Calendar className="w-3 h-3" /><span>{days === 0 ? 'Due today!' : days > 0 ? `${days} day${days > 1 ? 's' : ''} left` : 'Overdue'}</span></div>
                  </div>
                  <button onClick={() => setDeleteId(g.id)} className="p-2 text-destructive hover:opacity-70"><Trash2 className="w-5 h-5" /></button>
                </div>
              </div>
            );
          })}</div>
        )}
      </section>

      {/* Achieved */}
      {achievedGoals.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2"><Trophy className="w-5 h-5 text-primary" />Achieved</h2>
          <div className="space-y-3">{achievedGoals.map((g, i) => (
            <div key={g.id} className={`rounded-xl p-4 backdrop-blur-sm border-l-4 border-l-primary/50 ${goalGradients[(i + 2) % goalGradients.length]}`}>
              <div className="flex items-start gap-3">
                <div className="mt-1 text-xl">✅</div>
                <div className="flex-1"><h3 className="font-semibold text-foreground">{g.title}</h3></div>
                <button onClick={() => setDeleteId(g.id)} className="p-2 text-destructive hover:opacity-70"><Trash2 className="w-5 h-5" /></button>
              </div>
            </div>
          ))}</div>
        </section>
      )}

      <ConfirmDeleteDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) { deleteGoal(deleteId); setDeleteId(null); } }}
        title="Delete Goal"
        description="Are you sure you want to delete this trading goal?"
      />
    </div>
  );
}
