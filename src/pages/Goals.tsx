import { useState } from 'react';
import { Target, Plus, Calendar, Trash2, Trophy, XCircle, Clock, Edit3, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useGoals } from '@/hooks/useGoals';
import { BottomNav } from '@/components/BottomNav';
import { format, formatDistanceToNow } from 'date-fns';

const goalGradients = [
  'bg-gradient-to-br from-emerald-500/30 via-teal-500/20 to-cyan-500/30',
  'bg-gradient-to-br from-violet-500/30 via-purple-500/20 to-fuchsia-500/30',
  'bg-gradient-to-br from-amber-500/30 via-orange-500/20 to-rose-500/30',
  'bg-gradient-to-br from-blue-500/30 via-indigo-500/20 to-purple-500/30',
  'bg-gradient-to-br from-pink-500/30 via-rose-500/20 to-red-500/30',
  'bg-gradient-to-br from-cyan-500/30 via-sky-500/20 to-blue-500/30',
  'bg-gradient-to-br from-lime-500/30 via-green-500/20 to-emerald-500/30',
  'bg-gradient-to-br from-rose-500/30 via-pink-500/20 to-fuchsia-500/30',
];

const Goals = () => {
  const { pendingGoals, achievedGoals, failedGoals, addGoal, achieveGoal, deleteGoal, updateGoal } = useGoals();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const handleAddGoal = () => {
    if (title.trim() && deadline) {
      addGoal(title.trim(), description.trim(), deadline);
      setTitle('');
      setDescription('');
      setDeadline('');
      setIsOpen(false);
    }
  };

  const getDaysRemaining = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diff = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const startEditing = (goal: { id: string; title: string; description?: string }) => {
    setEditingGoalId(goal.id);
    setEditTitle(goal.title);
    setEditDescription(goal.description || '');
  };

  const saveEdit = () => {
    if (editingGoalId && editTitle.trim()) {
      updateGoal(editingGoalId, editTitle.trim(), editDescription.trim());
      setEditingGoalId(null);
      setEditTitle('');
      setEditDescription('');
    }
  };

  const cancelEdit = () => {
    setEditingGoalId(null);
    setEditTitle('');
    setEditDescription('');
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/20 via-background to-background p-6 pt-12">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-primary/20 backdrop-blur-sm">
              <Target className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Goals</h1>
              <p className="text-sm text-muted-foreground">Track your achievements</p>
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
                  <Target className="w-5 h-5 text-primary" />
                  New Goal
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <Input
                  placeholder="Goal title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-secondary/50 border-primary/20 input-glow"
                />
                <Textarea
                  placeholder="Description (optional)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-secondary/50 border-primary/20 input-glow min-h-[80px]"
                />
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Deadline
                  </label>
                  <Input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    min={format(new Date(), 'yyyy-MM-dd')}
                    className="bg-secondary/50 border-primary/20 input-glow"
                  />
                </div>
                <Button onClick={handleAddGoal} className="w-full btn-glow" disabled={!title.trim() || !deadline}>
                  Add Goal
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="glass rounded-xl p-3 text-center">
            <Clock className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-foreground">{pendingGoals.length}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <Trophy className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-lg font-bold text-foreground">{achievedGoals.length}</p>
            <p className="text-xs text-muted-foreground">Achieved</p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <XCircle className="w-5 h-5 text-destructive mx-auto mb-1" />
            <p className="text-lg font-bold text-foreground">{failedGoals.length}</p>
            <p className="text-xs text-muted-foreground">Failed</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Pending Goals */}
        <section className="animate-fade-in">
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-500" />
            Active Goals
          </h2>
          {pendingGoals.length === 0 ? (
            <div className="glass rounded-xl p-6 text-center">
              <Target className="w-10 h-10 text-muted-foreground mx-auto mb-2 opacity-50" />
              <p className="text-muted-foreground">No active goals</p>
              <p className="text-xs text-muted-foreground mt-1">Tap + to add a new goal</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingGoals.map((goal, index) => {
                const daysRemaining = getDaysRemaining(goal.deadline);
                const isUrgent = daysRemaining <= 3;
                const gradientClass = goalGradients[index % goalGradients.length];
                return (
                  <div
                    key={goal.id}
                    className={`rounded-xl p-4 card-hover backdrop-blur-sm border-none shadow-lg shadow-primary/10 ${gradientClass}`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => achieveGoal(goal.id)}
                        className="mt-1 w-6 h-6 rounded-full border-2 border-primary/50 flex items-center justify-center hover:bg-primary/20 transition-all duration-300 hover:scale-110"
                      >
                        <span className="opacity-0 hover:opacity-100 transition-opacity">✓</span>
                      </button>
                      <div className="flex-1">
                        {editingGoalId === goal.id ? (
                          <div className="space-y-2">
                            <Input
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="bg-secondary/50 border-primary/20"
                              placeholder="Goal title..."
                              autoFocus
                            />
                            <Textarea
                              value={editDescription}
                              onChange={(e) => setEditDescription(e.target.value)}
                              className="bg-secondary/50 border-primary/20 min-h-[60px]"
                              placeholder="Description (optional)..."
                            />
                            <div className="flex gap-2">
                              <Button size="sm" onClick={saveEdit} className="btn-glow">
                                <Check className="w-4 h-4 mr-1" />
                                Save
                              </Button>
                              <Button size="sm" variant="outline" onClick={cancelEdit}>
                                <X className="w-4 h-4 mr-1" />
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <h3 className="font-semibold text-foreground">{goal.title}</h3>
                            {goal.description && (
                              <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                            )}
                          </>
                        )}
                        <div className={`flex items-center gap-2 mt-2 text-xs ${isUrgent ? 'text-destructive' : 'text-muted-foreground'}`}>
                          <Calendar className="w-3 h-3" />
                          <span>
                            {daysRemaining === 0
                              ? 'Due today!'
                              : daysRemaining > 0
                              ? `${daysRemaining} day${daysRemaining > 1 ? 's' : ''} left`
                              : 'Overdue'}
                          </span>
                        </div>
                      </div>
                      {editingGoalId !== goal.id && (
                        <button
                          onClick={() => startEditing(goal)}
                          className="p-2 text-primary hover:opacity-70 transition-all"
                        >
                          <Edit3 className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-2 text-destructive hover:opacity-70 transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Achieved Goals */}
        <section className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            Achieved Goals
          </h2>
          {achievedGoals.length === 0 ? (
            <div className="glass rounded-xl p-4 text-center opacity-60">
              <p className="text-muted-foreground text-sm">No achieved goals yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {achievedGoals.map((goal, index) => {
                const gradientClass = goalGradients[(index + 3) % goalGradients.length];
                return (
                  <div
                    key={goal.id}
                    className={`rounded-xl p-4 backdrop-blur-sm border-none shadow-lg shadow-primary/10 border-l-4 border-l-primary/50 ${gradientClass}`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1 text-xl habit-completed">✅</div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{goal.title}</h3>
                        {goal.description && (
                          <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                        )}
                        <p className="text-xs text-primary mt-2">
                          Achieved {goal.completedAt && formatDistanceToNow(new Date(goal.completedAt), { addSuffix: true })}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-2 text-destructive hover:opacity-70 transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Failed Goals */}
        <section className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <XCircle className="w-5 h-5 text-destructive" />
            Failed Goals
          </h2>
          {failedGoals.length === 0 ? (
            <div className="glass rounded-xl p-4 text-center opacity-60">
              <p className="text-muted-foreground text-sm">No failed goals</p>
            </div>
          ) : (
            <div className="space-y-3">
              {failedGoals.map((goal, index) => {
                const gradientClass = goalGradients[(index + 5) % goalGradients.length];
                return (
                  <div
                    key={goal.id}
                    className={`rounded-xl p-4 backdrop-blur-sm border-none shadow-lg shadow-destructive/10 border-l-4 border-l-destructive/50 opacity-75 ${gradientClass}`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1 text-xl habit-missed">❌</div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground line-through">{goal.title}</h3>
                        {goal.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-through">{goal.description}</p>
                        )}
                        <p className="text-xs text-destructive mt-2">
                          Deadline was {format(new Date(goal.deadline), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-2 text-destructive hover:opacity-70 transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <BottomNav />
    </div>
  );
};

export default Goals;
