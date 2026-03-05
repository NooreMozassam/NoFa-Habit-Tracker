import { NavLink, useLocation } from 'react-router-dom';
import { Home, BookOpen, FileText, Target, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppMode } from '@/hooks/useAppMode';

const navItemsGeneral = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/journal', icon: BookOpen, label: 'Journal' },
  { path: '/notes', icon: FileText, label: 'Notes' },
  { path: '/goals', icon: Target, label: 'Goals' },
  { path: '/profile', icon: User, label: 'Profile' },
];

const navItemsTrader = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/journal', icon: BookOpen, label: 'Trades' },
  { path: '/notes', icon: FileText, label: 'Strategy' },
  { path: '/goals', icon: Target, label: 'Goals' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export function BottomNav() {
  const location = useLocation();
  const { mode } = useAppMode();
  const navItems = mode === 'trader' ? navItemsTrader : navItemsGeneral;

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-border z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-around py-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center gap-1.5 px-5 py-2 rounded-xl transition-all duration-300",
                  isActive 
                    ? "text-primary bg-primary/15 scale-105" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50 hover:scale-105"
                )}
                style={isActive ? { boxShadow: '0 0 20px hsl(var(--primary) / 0.3)' } : undefined}
              >
                <item.icon className={cn(
                  "w-5 h-5 transition-transform duration-300",
                  isActive && "scale-110"
                )} />
                <span className={cn(
                  "text-xs font-semibold transition-all duration-300",
                  isActive && "text-primary"
                )}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="absolute -bottom-1 w-1 h-1 rounded-full bg-primary"></div>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
