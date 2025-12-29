import { Habit, DayProgress } from '@/types/habit';
import { HabitCheckbox } from './HabitCheckbox';
import { ProgressRing } from './ProgressRing';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isToday, parseISO } from 'date-fns';

interface HabitGridProps {
  habits: Habit[];
  weekDays: DayProgress[];
  isCompleted: (habitId: string, date: string) => boolean;
  onToggle: (habitId: string, date: string) => void;
  onRemoveHabit: (id: string) => void;
}

export function HabitGrid({ habits, weekDays, isCompleted, onToggle, onRemoveHabit }: HabitGridProps) {
  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden">
      {/* Header Row */}
      <div className="grid grid-cols-[minmax(200px,1fr)_repeat(7,minmax(60px,80px))] gap-0 border-b border-border bg-secondary/50">
        <div className="p-4 font-semibold text-foreground">
          My Habits
        </div>
        {weekDays.map((day) => (
          <div 
            key={day.date} 
            className={cn(
              "p-3 text-center border-l border-border",
              isToday(parseISO(day.date)) && "bg-success/10"
            )}
          >
            <div className="text-xs text-muted-foreground font-medium">{day.dayName}</div>
            <div className={cn(
              "text-lg font-bold",
              isToday(parseISO(day.date)) && "text-success"
            )}>
              {day.dayNumber}
            </div>
          </div>
        ))}
      </div>

      {/* Habit Rows */}
      {habits.map((habit, index) => (
        <div 
          key={habit.id}
          className={cn(
            "grid grid-cols-[minmax(200px,1fr)_repeat(7,minmax(60px,80px))] gap-0 group hover:bg-secondary/30 transition-colors",
            index !== habits.length - 1 && "border-b border-border"
          )}
        >
          <div className="p-4 flex items-center gap-3">
            <span className="text-xl">{habit.emoji}</span>
            <span className="font-medium text-foreground flex-1 truncate">{habit.name}</span>
            <button
              onClick={() => onRemoveHabit(habit.id)}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/20 text-destructive transition-all duration-200"
              title="Remove habit"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          {weekDays.map((day) => (
            <div 
              key={day.date} 
              className={cn(
                "flex items-center justify-center border-l border-border p-2",
                isToday(parseISO(day.date)) && "bg-success/5"
              )}
            >
              <HabitCheckbox
                checked={isCompleted(habit.id, day.date)}
                onChange={() => onToggle(habit.id, day.date)}
              />
            </div>
          ))}
        </div>
      ))}

      {/* Progress Row */}
      <div className="grid grid-cols-[minmax(200px,1fr)_repeat(7,minmax(60px,80px))] gap-0 border-t-2 border-success/30 bg-success/5">
        <div className="p-4 font-semibold text-success">
          Daily Progress
        </div>
        {weekDays.map((day) => (
          <div 
            key={day.date} 
            className={cn(
              "flex flex-col items-center justify-center border-l border-border p-3",
              isToday(parseISO(day.date)) && "bg-success/10"
            )}
          >
            <ProgressRing 
              percentage={day.percentage} 
              size={50} 
              strokeWidth={4}
            />
          </div>
        ))}
      </div>

      {/* Empty State */}
      {habits.length === 0 && (
        <div className="p-12 text-center">
          <div className="text-4xl mb-4">🎯</div>
          <p className="text-muted-foreground">No habits yet. Add your first habit to get started!</p>
        </div>
      )}
    </div>
  );
}
