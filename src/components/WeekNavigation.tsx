import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { format, addDays } from 'date-fns';

interface WeekNavigationProps {
  currentWeekStart: Date;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function WeekNavigation({ currentWeekStart, onPrevious, onNext, onToday }: WeekNavigationProps) {
  const weekEnd = addDays(currentWeekStart, 6);
  const monthYear = format(currentWeekStart, 'MMMM yyyy');
  const dateRange = `${format(currentWeekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;

  return (
    <div className="flex items-center justify-between flex-wrap gap-4">
      <div>
        <h2 className="text-3xl font-bold text-foreground">{monthYear}</h2>
        <p className="text-muted-foreground mt-1">{dateRange}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          size="icon"
          onClick={onPrevious}
          className="border-border hover:bg-secondary"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <Button 
          variant="outline" 
          onClick={onToday}
          className="border-border hover:bg-secondary"
        >
          <Calendar className="w-4 h-4 mr-2" />
          Today
        </Button>
        <Button 
          variant="outline" 
          size="icon"
          onClick={onNext}
          className="border-border hover:bg-secondary"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
