import { useState } from 'react';
import { Target, Plus, Calendar, Trash2, Trophy, XCircle, Clock, Edit3, Check, X, GripVertical, AlertTriangle, ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGoals } from '@/hooks/useGoals';
import { useAppMode } from '@/hooks/useAppMode';
import { TraderGoals } from '@/components/trader/TraderGoals';
import { BottomNav } from '@/components/BottomNav';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { GoalPriority } from '@/types/goal';
import { format, formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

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

const priorityConfig: Record<GoalPriority, { label: string; icon: typeof ArrowUp; color: string; badge: string }> = {
  high: { label: 'High', icon: ArrowUp, color: 'text-red-400', badge: 'bg-red-500/20 text-red-400 border-red-500/30' },
  medium: { label: 'Medium', icon: ArrowRight, color: 'text-yellow-400', badge: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  low: { label: 'Low', icon: ArrowDown, color: 'text-blue-400', badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
};

const Goals = () => {
  const { mode } = useAppMode();
  const { pendingGoals, achievedGoals, failedGoals, addGoal, achieveGoal, deleteGoal, updateGoal, reorderGoals } = useGoals();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<GoalPriority>('medium');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState<GoalPriority>('medium');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingGoalId, setDeletingGoalId] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleAddGoal = () => {
    if (title.trim() && deadline) {
      addGoal(title.trim(), description.trim(), deadline, priority);
      setTitle('');
      setDescription('');
      setDeadline('');
      setPriority('medium');
      setIsOpen(false);
      toast.success('Goal created!');
    }
  };

  const getDaysRemaining = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    return Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const startEditing = (goal: { id: string; title: string; description?: string; priority: GoalPriority }) => {
    setEditingGoalId(goal.id);
    setEditTitle(goal.title);
    setEditDescription(goal.description || '');
    setEditPriority(goal.priority);
  };

  const saveEdit = () => {
    if (editingGoalId && editTitle.trim()) {
      updateGoal(editingGoalId, editTitle.trim(), editDescription.trim(), editPriority);
      setEditingGoalId(null);
      toast.success('Goal saved!');
    }
  };

  const cancelEdit = () => {
    setEditingGoalId(null);
  };

  const confirmDelete = (id: string) => {
    setDeletingGoalId(id);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingGoalId) {
      deleteGoal(deletingGoalId);
      toast.success('Goal deleted!');
      setDeletingGoalId(null);
      setDeleteConfirmOpen(false);
    }
  };

  // Drag handlers for pending goals
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }
    const newGoals = [...pendingGoals];
    const [dragged] = newGoals.splice(draggedIndex, 1);
    newGoals.splice(dropIndex, 0, dragged);
    reorderGoals(newGoals);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const PriorityBadge = ({ p }: { p: GoalPriority }) => {
    const cfg = priorityConfig[p];
    const Icon = cfg.icon;
    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cfg.badge}`}>
        <Icon className="w-3 h-3" />
        {cfg.label}
      </span>
    );
  };

  if (mode === 'trader') {
    return (
      <div className="min-h-screen bg-background pb-24">
        <main className="container mx-auto px-4 py-8 page-enter">
          <TraderGoals />
        </main>
        <BottomNav />
      </div>
    );
  }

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
                <Input placeholder="Goal title..." value={title} onChange={(e) => setTitle(e.target.value)} className="bg-secondary/50 border-primary/20 input-glow" />
                <Textarea placeholder="Description (optional)..." value={description} onChange={(e) => setDescription(e.target.value)} className="bg-secondary/50 border-primary/20 input-glow min-h-[80px]" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Deadline
                    </label>
                    <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} min={format(new Date(), 'yyyy-MM-dd')} className="bg-secondary/50 border-primary/20 input-glow" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      Priority
                    </label>
                    <Select value={priority} onValueChange={(v) => setPriority(v as GoalPriority)}>
                      <SelectTrigger className="bg-secondary/50 border-primary/20 input-glow">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high"><span className="flex items-center gap-2"><ArrowUp className="w-3 h-3 text-red-400" />High</span></SelectItem>
                        <SelectItem value="medium"><span className="flex items-center gap-2"><ArrowRight className="w-3 h-3 text-yellow-400" />Medium</span></SelectItem>
                        <SelectItem value="low"><span className="flex items-center gap-2"><ArrowDown className="w-3 h-3 text-blue-400" />Low</span></SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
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
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                    className={cn(
                      `rounded-xl p-4 backdrop-blur-sm border-none shadow-lg shadow-primary/10 ${gradientClass} cursor-grab active:cursor-grabbing transition-all duration-300`,
                      draggedIndex === index && 'opacity-50 scale-[0.98]',
                      dragOverIndex === index && 'ring-2 ring-primary'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col items-center gap-1 mt-1">
                        <GripVertical className="w-4 h-4 text-muted-foreground" />
                        <button onClick={() => achieveGoal(goal.id)} className="w-6 h-6 rounded-full border-2 border-primary/50 flex items-center justify-center hover:bg-primary/20 transition-all duration-300 hover:scale-110">
                          <span className="opacity-0 hover:opacity-100 transition-opacity">✓</span>
                        </button>
                      </div>
                      <div className="flex-1">
                        {editingGoalId === goal.id ? (
                          <div className="space-y-2">
                            <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="bg-secondary/50 border-primary/20" autoFocus />
                            <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} className="bg-secondary/50 border-primary/20 min-h-[60px]" />
                            <Select value={editPriority} onValueChange={(v) => setEditPriority(v as GoalPriority)}>
                              <SelectTrigger className="bg-secondary/50 border-primary/20 w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="low">Low</SelectItem>
                              </SelectContent>
                            </Select>
                            <div className="flex gap-2">
                              <Button size="sm" onClick={saveEdit} className="btn-glow"><Check className="w-4 h-4 mr-1" />Save</Button>
                              <Button size="sm" variant="outline" onClick={cancelEdit}><X className="w-4 h-4 mr-1" />Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-foreground">{goal.title}</h3>
                              <PriorityBadge p={goal.priority} />
                            </div>
                            {goal.description && <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>}
                          </>
                        )}
                        <div className={`flex items-center gap-2 mt-2 text-xs ${isUrgent ? 'text-destructive' : 'text-muted-foreground'}`}>
                          <Calendar className="w-3 h-3" />
                          <span>{daysRemaining === 0 ? 'Due today!' : daysRemaining > 0 ? `${daysRemaining} day${daysRemaining > 1 ? 's' : ''} left` : 'Overdue'}</span>
                        </div>
                      </div>
                      {editingGoalId !== goal.id && (
                        <button onClick={() => startEditing(goal)} className="p-2 text-primary hover:opacity-70 transition-all">
                          <Edit3 className="w-5 h-5" />
                        </button>
                      )}
                      <button onClick={() => confirmDelete(goal.id)} className="p-2 text-destructive hover:opacity-70 transition-all">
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
                  <div key={goal.id} className={`rounded-xl p-4 backdrop-blur-sm border-none shadow-lg shadow-primary/10 border-l-4 border-l-primary/50 ${gradientClass}`}>
                    <div className="flex items-start gap-3">
                      <div className="mt-1 text-xl habit-completed">✅</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground">{goal.title}</h3>
                          <PriorityBadge p={goal.priority} />
                        </div>
                        {goal.description && <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>}
                        <p className="text-xs text-primary mt-2">Achieved {goal.completedAt && formatDistanceToNow(new Date(goal.completedAt), { addSuffix: true })}</p>
                      </div>
                      <button onClick={() => confirmDelete(goal.id)} className="p-2 text-destructive hover:opacity-70 transition-all">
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
                  <div key={goal.id} className={`rounded-xl p-4 backdrop-blur-sm border-none shadow-lg shadow-destructive/10 border-l-4 border-l-destructive/50 opacity-75 ${gradientClass}`}>
                    <div className="flex items-start gap-3">
                      <div className="mt-1 text-xl habit-missed">❌</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground line-through">{goal.title}</h3>
                          <PriorityBadge p={goal.priority} />
                        </div>
                        {goal.description && <p className="text-sm text-muted-foreground mt-1 line-through">{goal.description}</p>}
                        <p className="text-xs text-destructive mt-2">Deadline was {format(new Date(goal.deadline), 'MMM d, yyyy')}</p>
                      </div>
                      <button onClick={() => confirmDelete(goal.id)} className="p-2 text-destructive hover:opacity-70 transition-all">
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

      <ConfirmDeleteDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleConfirmDelete}
        title="Delete Goal"
        description="Are you sure you want to delete this goal? This action cannot be undone."
      />

      <BottomNav />
    </div>
  );
};

export default Goals;
