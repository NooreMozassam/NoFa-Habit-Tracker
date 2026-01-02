import { Habit, DayProgress } from '@/types/habit';
import { HabitCheckbox } from './HabitCheckbox';
import { ProgressRing } from './ProgressRing';
import { Trash2, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isToday, parseISO, isBefore, startOfDay } from 'date-fns';

// App starts from January 1, 2026
const APP_START_DATE = new Date('2026-01-01');

interface HabitGridProps {
  habits: Habit[];
  weekDays: DayProgress[];
  isCompleted: (habitId: string, date: string) => boolean;
  onToggle: (habitId: string, date: string) => void;
  onRemoveHabit: (id: string) => void;
  getHabitStatus: (habitId: string, date: string) => 'completed' | 'missed' | 'pending' | 'disabled' | 'future';
}

export function HabitGrid({ habits, weekDays, isCompleted, onToggle, onRemoveHabit, getHabitStatus }: HabitGridProps) {
  const isTodayDate = (dateStr: string) => isToday(parseISO(dateStr));
  const isBeforeAppStart = (dateStr: string) => isBefore(parseISO(dateStr), APP_START_DATE);
  const isFutureDate = (dateStr: string) => {
    const date = parseISO(dateStr);
    const today = startOfDay(new Date());
    return isBefore(today, date);
  };

  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-xl card-hover">
      {/* Header Row */}
      <div className="grid grid-cols-[minmax(200px,1fr)_repeat(7,minmax(60px,80px))] gap-0 border-b border-border bg-gradient-to-r from-secondary/80 to-secondary/40">
        <div className="p-4 font-bold text-foreground text-lg">
          ✨ My Habits
        </div>
        {weekDays.map((day, index) => (
          <div 
            key={day.date} 
            className={cn(
              "p-3 text-center border-l border-border transition-all duration-300",
              isTodayDate(day.date) && "bg-primary/15 today-pulse"
            )}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className={cn(
              "text-xs font-semibold uppercase tracking-wider mb-1",
              isTodayDate(day.date) ? "text-primary" : "text-muted-foreground"
            )}>
              {day.dayName}
            </div>
            <div className={cn(
              "text-xl font-bold transition-all duration-300",
              isTodayDate(day.date) && "text-primary scale-110"
            )}>
              {day.dayNumber}
            </div>
            {isTodayDate(day.date) && (
              <div className="text-[10px] text-primary font-medium mt-1 animate-pulse">TODAY</div>
            )}
          </div>
        ))}
      </div>

      {/* Habit Rows */}
      <div className="stagger-fade-in">
        {habits.map((habit, index) => (
          <div 
            key={habit.id}
            className={cn(
              "grid grid-cols-[minmax(200px,1fr)_repeat(7,minmax(60px,80px))] gap-0 group hover:bg-secondary/40 transition-all duration-300",
              index !== habits.length - 1 && "border-b border-border"
            )}
          >
            <div className="p-4 flex items-center gap-3">
              <span className="text-2xl">{habit.emoji}</span>
              <span className="font-semibold text-foreground flex-1 truncate">{habit.name}</span>
              <button
                onClick={() => onRemoveHabit(habit.id)}
                className="opacity-0 group-hover:opacity-100 p-2 rounded-lg hover:bg-destructive/20 text-destructive transition-all duration-300 hover:scale-110"
                title="Remove habit"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            {weekDays.map((day) => {
              const status = getHabitStatus(habit.id, day.date);
              const isEditable = isTodayDate(day.date);
              
              return (
                <div 
                  key={day.date} 
                  className={cn(
                    "flex items-center justify-center border-l border-border p-2 transition-all duration-300",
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
                      <X className="w-4 h-4 text-destructive" />
                    </div>
                  ) : status === 'future' ? (
                    <div className="habit-pending">
                      <div className="w-2 h-2 rounded-full bg-muted-foreground/30"></div>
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
                        <Check className="w-4 h-4 text-primary-foreground" />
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
      <div className="grid grid-cols-[minmax(200px,1fr)_repeat(7,minmax(60px,80px))] gap-0 border-t-2 border-primary/30 bg-gradient-to-r from-primary/10 to-primary/5">
        <div className="p-4 font-bold text-primary flex items-center gap-2">
          📊 Daily Progress
        </div>
        {weekDays.map((day, index) => (
          <div 
            key={day.date} 
            className={cn(
              "flex flex-col items-center justify-center border-l border-border p-3 transition-all duration-500",
              isTodayDate(day.date) && "bg-primary/15"
            )}
            style={{ animationDelay: `${index * 0.1}s` }}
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
        <div className="p-16 text-center page-enter">
          <div className="text-6xl mb-6 animate-bounce">🎯</div>
          <p className="text-xl text-foreground font-semibold mb-2">No habits yet!</p>
          <p className="text-muted-foreground">Add your first habit to start building better routines</p>
        </div>
      )}
    </div>
  );
}
