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
      "rounded-xl p-5 border transition-all duration-300 hover:scale-[1.02]",
      variant === 'default' && "bg-card border-border",
      variant === 'success' && "bg-success/10 border-success/30",
      variant === 'warning' && "bg-warning/10 border-warning/30"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className={cn(
            "text-3xl font-bold mt-1",
            variant === 'success' && "text-success",
            variant === 'warning' && "text-warning"
          )}>
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        <div className={cn(
          "p-3 rounded-lg",
          variant === 'default' && "bg-secondary",
          variant === 'success' && "bg-success/20",
          variant === 'warning' && "bg-warning/20"
        )}>
          <Icon className={cn(
            "w-5 h-5",
            variant === 'success' && "text-success",
            variant === 'warning' && "text-warning"
          )} />
        </div>
      </div>
    </div>
  );
}
