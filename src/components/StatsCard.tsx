import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning';
}

export function StatsCard({ title, value, subtitle, icon: Icon, variant = 'default' }: StatsCardProps) {
  return (
    <div className={cn(
      "rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-5 border transition-all duration-300 hover:scale-[1.02]",
      variant === 'default' && "bg-card border-border",
      variant === 'success' && "bg-success/10 border-success/30",
      variant === 'warning' && "bg-warning/10 border-warning/30"
    )}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground font-medium truncate">{title}</p>
          <p className={cn(
            "text-xl sm:text-2xl md:text-3xl font-bold mt-0.5 sm:mt-1",
            variant === 'success' && "text-success",
            variant === 'warning' && "text-warning"
          )}>
            {value}
          </p>
          {subtitle && (
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">{subtitle}</p>
          )}
        </div>
        <div className={cn(
          "p-2 sm:p-2.5 md:p-3 rounded-lg shrink-0",
          variant === 'default' && "bg-secondary",
          variant === 'success' && "bg-success/20",
          variant === 'warning' && "bg-warning/20"
        )}>
          <Icon className={cn(
            "w-4 h-4 sm:w-5 sm:h-5",
            variant === 'success' && "text-success",
            variant === 'warning' && "text-warning"
          )} />
        </div>
      </div>
    </div>
  );
}