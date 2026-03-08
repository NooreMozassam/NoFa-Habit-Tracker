import { useState } from 'react';
import { Habit, DayProgress } from '@/types/habit';
import { HabitCheckbox } from './HabitCheckbox';
import { ProgressRing } from './ProgressRing';
import { EditHabitDialog } from './EditHabitDialog';
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog';
import { Trash2, Check, X, Pencil, GripVertical, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isToday, parseISO, isBefore, startOfDay } from 'date-fns';
import { toast } from 'sonner';

// App starts from January 1, 2026
const APP_START_DATE = new Date('2026-01-01');
const HABITS_PER_PAGE = 6;

interface HabitGridProps {
  habits: Habit[];
  weekDays: DayProgress[];
  isCompleted: (habitId: string, date: string) => boolean;
  onToggle: (habitId: string, date: string) => void;
  onRemoveHabit: (id: string) => void;
  onEditHabit: (id: string, name: string, emoji: string) => void;
  onReorderHabits: (habits: Habit[]) => void;
  getHabitStatus: (habitId: string, date: string) => 'completed' | 'missed' | 'pending' | 'disabled' | 'future';
}

export function HabitGrid({ 
  habits, 
  weekDays, 
  isCompleted, 
  onToggle, 
  onRemoveHabit, 
  onEditHabit,
  onReorderHabits,
  getHabitStatus 
}: HabitGridProps) {
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingHabitId, setDeletingHabitId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const totalPages = Math.max(1, Math.ceil(habits.length / HABITS_PER_PAGE));
  const paginatedHabits = habits.slice(currentPage * HABITS_PER_PAGE, (currentPage + 1) * HABITS_PER_PAGE);

  // Reset page if out of bounds (e.g. after deleting)
  if (currentPage >= totalPages && currentPage > 0) {
    setCurrentPage(totalPages - 1);
  }

  const isTodayDate = (dateStr: string) => isToday(parseISO(dateStr));
  const isBeforeAppStart = (dateStr: string) => isBefore(parseISO(dateStr), APP_START_DATE);

  const handleEditClick = (habit: Habit) => {
    setEditingHabit(habit);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = (id: string, name: string, emoji: string) => {
    onEditHabit(id, name, emoji);
    setEditingHabit(null);
    toast.success('Habit saved!');
  };

  const confirmDeleteHabit = (id: string) => {
    setDeletingHabitId(id);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingHabitId) {
      onRemoveHabit(deletingHabitId);
      toast.success('Habit deleted!');
      setDeletingHabitId(null);
      setDeleteConfirmOpen(false);
    }
  };

  // Drag and drop handlers (work on full habits array indices)
  const getGlobalIndex = (localIndex: number) => currentPage * HABITS_PER_PAGE + localIndex;

  const handleDragStart = (e: React.DragEvent, localIndex: number) => {
    setDraggedIndex(localIndex);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', '');
  };

  const handleDragOver = (e: React.DragEvent, localIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === localIndex) return;
    setDragOverIndex(localIndex);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropLocalIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropLocalIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const globalDragIndex = getGlobalIndex(draggedIndex);
    const globalDropIndex = getGlobalIndex(dropLocalIndex);

    const newHabits = [...habits];
    const [draggedHabit] = newHabits.splice(globalDragIndex, 1);
    newHabits.splice(globalDropIndex, 0, draggedHabit);
    onReorderHabits(newHabits);
    
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <>
      <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden shadow-xl card-hover">
        {/* Scrollable container for mobile */}
        <div className="overflow-x-auto">
          <div className="min-w-[600px]">
            {/* Header Row */}
            <div className="grid grid-cols-[minmax(140px,1fr)_repeat(7,minmax(44px,60px))] sm:grid-cols-[minmax(180px,1fr)_repeat(7,minmax(50px,70px))] md:grid-cols-[minmax(220px,1fr)_repeat(7,minmax(60px,80px))] gap-0 border-b border-border bg-gradient-to-r from-secondary/80 to-secondary/40">
              <div className="p-2 sm:p-3 md:p-4 font-bold text-foreground text-sm sm:text-base md:text-lg flex items-center gap-1 sm:gap-2">
                <span className="animate-pulse text-sm sm:text-base">✨</span> 
                <span className="hidden xs:inline">My </span>Habits
              </div>
              {weekDays.map((day, index) => (
                <div 
                  key={day.date} 
                  className={cn(
                    "p-1.5 sm:p-2 md:p-3 text-center border-l border-border transition-all duration-300",
                    isTodayDate(day.date) && "bg-primary/15 today-pulse"
                  )}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className={cn(
                    "text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-0.5 sm:mb-1",
                    isTodayDate(day.date) ? "text-primary" : "text-muted-foreground"
                  )}>
                    {day.dayName.slice(0, 3)}
                  </div>
                  <div className={cn(
                    "text-base sm:text-lg md:text-xl font-bold transition-all duration-300",
                    isTodayDate(day.date) && "text-primary scale-110"
                  )}>
                    {day.dayNumber}
                  </div>
                  {isTodayDate(day.date) && (
                    <div className="text-[8px] sm:text-[10px] text-primary font-medium mt-0.5 sm:mt-1 animate-pulse">TODAY</div>
                  )}
                </div>
              ))}
            </div>

            {/* Habit Rows (paginated) */}
            <div className="stagger-fade-in">
              {paginatedHabits.map((habit, localIndex) => (
                <div 
                  key={habit.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, localIndex)}
                  onDragOver={(e) => handleDragOver(e, localIndex)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, localIndex)}
                  onDragEnd={handleDragEnd}
                  className={cn(
                    "grid grid-cols-[minmax(140px,1fr)_repeat(7,minmax(44px,60px))] sm:grid-cols-[minmax(180px,1fr)_repeat(7,minmax(50px,70px))] md:grid-cols-[minmax(220px,1fr)_repeat(7,minmax(60px,80px))] gap-0 group hover:bg-secondary/40 transition-all duration-300 cursor-grab active:cursor-grabbing",
                    localIndex !== paginatedHabits.length - 1 && "border-b border-border",
                    draggedIndex === localIndex && "opacity-50 scale-[0.98]",
                    dragOverIndex === localIndex && "bg-primary/10 border-t-2 border-primary"
                  )}
                >
                  <div className="p-2 sm:p-3 md:p-4 flex items-center gap-1.5 sm:gap-2 md:gap-3">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-muted-foreground hover:text-foreground cursor-grab hidden sm:block">
                      <GripVertical className="w-3 h-3 sm:w-4 sm:h-4" />
                    </div>
                    <span className="text-lg sm:text-xl md:text-2xl transition-transform duration-300 group-hover:scale-110 shrink-0">{habit.emoji}</span>
                    <span className="font-medium sm:font-semibold text-foreground text-xs sm:text-sm md:text-base flex-1 truncate min-w-0" title={habit.name}>
                      {habit.name}
                    </span>
                    <div className="flex items-center gap-0.5 sm:gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 shrink-0">
                      <button
                        onClick={() => handleEditClick(habit)}
                        className="p-1 sm:p-1.5 md:p-2 rounded-lg hover:bg-primary/20 text-primary transition-all duration-300 hover:scale-110"
                        title="Edit habit"
                      >
                        <Pencil className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                      <button
                        onClick={() => confirmDeleteHabit(habit.id)}
                        className="p-1 sm:p-1.5 md:p-2 rounded-lg hover:bg-destructive/20 text-destructive transition-all duration-300 hover:scale-110"
                        title="Remove habit"
                      >
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  </div>
                  {weekDays.map((day) => {
                    const status = getHabitStatus(habit.id, day.date);
                    const isEditable = isTodayDate(day.date);
                    
                    return (
                      <div 
                        key={day.date} 
                        className={cn(
                          "flex items-center justify-center border-l border-border p-1 sm:p-1.5 md:p-2 transition-all duration-300",
                          isTodayDate(day.date) && "bg-primary/10",
                          status === 'disabled' && "bg-muted/10"
                        )}
                      >
                        {status === 'disabled' ? (
                          <div className="habit-pending opacity-40">
                            <span className="text-muted-foreground text-xs">—</span>
                          </div>
                        ) : status === 'missed' ? (
                          <div className="habit-missed">
                            <X className="w-3 h-3 sm:w-4 sm:h-4 text-destructive" />
                          </div>
                        ) : status === 'future' ? (
                          <div className="habit-pending">
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-muted-foreground/30"></div>
                          </div>
                        ) : status === 'completed' ? (
                          isEditable ? (
                            <HabitCheckbox
                              checked={true}
                              onChange={() => onToggle(habit.id, day.date)}
                              disabled={false}
                            />
                          ) : (
                            <div className="habit-completed">
                              <Check className="w-3 h-3 sm:w-4 sm:h-4 text-primary-foreground" />
                            </div>
                          )
                        ) : (
                          <HabitCheckbox
                            checked={false}
                            onChange={() => onToggle(habit.id, day.date)}
                            disabled={!isEditable}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Progress Row */}
            <div className="grid grid-cols-[minmax(140px,1fr)_repeat(7,minmax(44px,60px))] sm:grid-cols-[minmax(180px,1fr)_repeat(7,minmax(50px,70px))] md:grid-cols-[minmax(220px,1fr)_repeat(7,minmax(60px,80px))] gap-0 border-t-2 border-primary/30 bg-gradient-to-r from-primary/10 to-primary/5">
              <div className="p-2 sm:p-3 md:p-4 font-bold text-primary flex items-center gap-1 sm:gap-2 text-xs sm:text-sm md:text-base">
                📊 <span className="hidden xs:inline">Daily </span>Progress
              </div>
              {weekDays.map((day, index) => (
                <div 
                  key={day.date} 
                  className={cn(
                    "flex flex-col items-center justify-center border-l border-border p-1.5 sm:p-2 md:p-3 transition-all duration-500",
                    isTodayDate(day.date) && "bg-primary/15"
                  )}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <ProgressRing 
                    percentage={day.percentage} 
                    size={32} 
                    strokeWidth={3}
                    className="sm:hidden"
                  />
                  <ProgressRing 
                    percentage={day.percentage} 
                    size={40} 
                    strokeWidth={3}
                    className="hidden sm:block md:hidden"
                  />
                  <ProgressRing 
                    percentage={day.percentage} 
                    size={50} 
                    strokeWidth={4}
                    className="hidden md:block"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 border-t border-border bg-secondary/20">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-300",
                currentPage === 0
                  ? "text-muted-foreground/40 cursor-not-allowed"
                  : "text-primary hover:bg-primary/10"
              )}
            >
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Prev
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i)}
                  className={cn(
                    "w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs sm:text-sm font-bold transition-all duration-300",
                    currentPage === i
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  )}
                  style={currentPage === i ? { boxShadow: '0 0 10px hsl(var(--primary) / 0.3)' } : undefined}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage === totalPages - 1}
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-300",
                currentPage === totalPages - 1
                  ? "text-muted-foreground/40 cursor-not-allowed"
                  : "text-primary hover:bg-primary/10"
              )}
            >
              Next
              <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        )}

        {/* Empty State */}
        {habits.length === 0 && (
          <div className="p-8 sm:p-12 md:p-16 text-center page-enter">
            <div className="text-4xl sm:text-5xl md:text-6xl mb-4 sm:mb-6 animate-bounce">🎯</div>
            <p className="text-lg sm:text-xl text-foreground font-semibold mb-2">No habits yet!</p>
            <p className="text-sm sm:text-base text-muted-foreground">Add your first habit to start building better routines</p>
          </div>
        )}
      </div>

      <EditHabitDialog
        habit={editingHabit}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSave={handleSaveEdit}
      />

      <ConfirmDeleteDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleConfirmDelete}
        title="Delete Habit"
        description="Are you sure you want to delete this habit? All completion history will be lost."
      />
    </>
  );
}