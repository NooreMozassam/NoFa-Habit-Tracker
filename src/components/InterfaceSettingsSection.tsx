import { Check, Layers, Zap, LayoutGrid, Moon, Sun, Monitor } from 'lucide-react';
import { useInterfaceSettings } from '@/hooks/useInterfaceSettings';
import {
  InterfaceStyle,
  AnimationLevel,
  DashboardLayout,
  InterfaceTheme,
} from '@/types/interfaceSettings';
import { toast } from 'sonner';

const interfaceStyles: { value: InterfaceStyle; label: string; emoji: string; description: string }[] = [
  { value: 'glass', label: 'Glassmorphism', emoji: '🪟', description: 'Frosted glass cards' },
  { value: 'minimal', label: 'Minimal', emoji: '✏️', description: 'Clean & productive' },
  { value: 'gamified', label: 'Gamified', emoji: '🎮', description: 'XP bars & badges' },
  { value: 'analytics', label: 'Analytics', emoji: '📊', description: 'Data-heavy view' },
  { value: 'futuristic', label: 'Futuristic', emoji: '🚀', description: 'Glowing gradients' },
];

const animationLevels: { value: AnimationLevel; label: string; description: string }[] = [
  { value: 'off', label: 'Off', description: 'No animations' },
  { value: 'minimal', label: 'Minimal', description: 'Subtle transitions' },
  { value: 'smooth', label: 'Smooth', description: 'Balanced motion' },
  { value: 'high', label: 'High Motion', description: 'Full experience' },
];

const dashboardLayouts: { value: DashboardLayout; label: string; emoji: string; description: string }[] = [
  { value: 'cards', label: 'Cards', emoji: '🃏', description: 'Card-based grid' },
  { value: 'analytics', label: 'Analytics', emoji: '📈', description: 'Charts focused' },
  { value: 'compact', label: 'Compact', emoji: '📋', description: 'Dense info' },
  { value: 'focus', label: 'Focus Mode', emoji: '🎯', description: 'Single task' },
];

const themeOptions: { value: InterfaceTheme; label: string; icon: typeof Moon; color: string }[] = [
  { value: 'dark', label: 'Dark', icon: Moon, color: '220 20% 13%' },
  { value: 'light', label: 'Light', icon: Sun, color: '0 0% 95%' },
  { value: 'system', label: 'System', icon: Monitor, color: '220 15% 50%' },
  { value: 'neon', label: 'Neon', icon: Zap, color: '280 100% 60%' },
  { value: 'midnight', label: 'Midnight', icon: Moon, color: '230 60% 30%' },
];

export function InterfaceSettingsSection() {
  const { settings, updateSettings } = useInterfaceSettings();

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Interface Style */}
      <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
        <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
          <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Interface Style
        </h2>
        <p className="text-xs text-muted-foreground">Choose how your app looks and feels</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
          {interfaceStyles.map((style) => {
            const isActive = settings.interface_style === style.value;
            return (
              <button
                key={style.value}
                onClick={() => {
                  updateSettings({ interface_style: style.value });
                  toast.success(`Style: ${style.label}`);
                }}
                className={`relative flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 ${
                  isActive
                    ? 'border-primary bg-primary/10 shadow-lg'
                    : 'border-border bg-secondary/30 hover:border-muted-foreground/40 hover:bg-secondary/50'
                }`}
                style={isActive ? { boxShadow: '0 0 20px hsl(var(--primary) / 0.3)' } : undefined}
              >
                {isActive && (
                  <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </div>
                )}
                <span className="text-2xl">{style.emoji}</span>
                <span className={`text-xs sm:text-sm font-semibold ${isActive ? 'text-primary' : 'text-foreground'}`}>
                  {style.label}
                </span>
                <span className="text-[10px] text-muted-foreground">{style.description}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animation Level */}
      <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
        <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
          <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Animation Level
        </h2>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {animationLevels.map((level) => {
            const isActive = settings.animation_level === level.value;
            return (
              <button
                key={level.value}
                onClick={() => {
                  updateSettings({ animation_level: level.value });
                  toast.success(`Animations: ${level.label}`);
                }}
                className={`relative flex flex-col items-center gap-1.5 p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-300 ${
                  isActive
                    ? 'border-primary bg-primary/10 shadow-lg'
                    : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                }`}
                style={isActive ? { boxShadow: '0 0 15px hsl(var(--primary) / 0.3)' } : undefined}
              >
                {isActive && (
                  <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-primary-foreground" />
                  </div>
                )}
                <span className={`text-xs sm:text-sm font-semibold ${isActive ? 'text-primary' : 'text-foreground'}`}>
                  {level.label}
                </span>
                <span className="text-[10px] text-muted-foreground hidden sm:block">{level.description}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dashboard Layout */}
      <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
        <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
          <LayoutGrid className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Dashboard Layout
        </h2>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {dashboardLayouts.map((layout) => {
            const isActive = settings.dashboard_layout === layout.value;
            return (
              <button
                key={layout.value}
                onClick={() => {
                  updateSettings({ dashboard_layout: layout.value });
                  toast.success(`Layout: ${layout.label}`);
                }}
                className={`relative flex flex-col items-center gap-1.5 p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-300 ${
                  isActive
                    ? 'border-primary bg-primary/10 shadow-lg'
                    : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                }`}
                style={isActive ? { boxShadow: '0 0 15px hsl(var(--primary) / 0.3)' } : undefined}
              >
                {isActive && (
                  <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-primary-foreground" />
                  </div>
                )}
                <span className="text-xl">{layout.emoji}</span>
                <span className={`text-xs sm:text-sm font-semibold ${isActive ? 'text-primary' : 'text-foreground'}`}>
                  {layout.label}
                </span>
                <span className="text-[10px] text-muted-foreground hidden sm:block">{layout.description}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Theme */}
      <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
        <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
          <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Theme
        </h2>
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {themeOptions.map((theme) => {
            const isActive = settings.theme_mode === theme.value;
            return (
              <button
                key={theme.value}
                onClick={() => {
                  updateSettings({ theme_mode: theme.value });
                  toast.success(`Theme: ${theme.label}`);
                }}
                className={`relative flex flex-col items-center gap-2 p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-300 ${
                  isActive
                    ? 'border-primary bg-primary/10 shadow-lg'
                    : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                }`}
                style={isActive ? { boxShadow: '0 0 15px hsl(var(--primary) / 0.3)' } : undefined}
              >
                {isActive && (
                  <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-primary-foreground" />
                  </div>
                )}
                <div
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-border"
                  style={{ background: `hsl(${theme.color})` }}
                />
                <span className={`text-[10px] sm:text-xs font-semibold ${isActive ? 'text-primary' : 'text-foreground'}`}>
                  {theme.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
