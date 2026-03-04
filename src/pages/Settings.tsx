import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useSettings, ThemeMode, AccentColor, WallpaperOption } from '@/hooks/useSettings';
import { Settings as SettingsIcon, Sun, Moon, Monitor, Palette, Image, Check, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const themeModes: { value: ThemeMode; label: string; icon: typeof Sun; description: string }[] = [
  { value: 'light', label: 'Light', icon: Sun, description: 'Bright & clean' },
  { value: 'dark', label: 'Dark', icon: Moon, description: 'Easy on the eyes' },
  { value: 'system', label: 'System', icon: Monitor, description: 'Match your device' },
];

const accentOptions: { value: AccentColor; label: string; hsl: string }[] = [
  { value: 'green', label: 'Emerald', hsl: '142 71% 45%' },
  { value: 'blue', label: 'Sapphire', hsl: '217 91% 60%' },
  { value: 'purple', label: 'Amethyst', hsl: '263 70% 58%' },
  { value: 'orange', label: 'Tangerine', hsl: '25 95% 53%' },
  { value: 'pink', label: 'Rose', hsl: '330 80% 60%' },
  { value: 'red', label: 'Ruby', hsl: '0 84% 60%' },
  { value: 'cyan', label: 'Aqua', hsl: '185 70% 50%' },
  { value: 'amber', label: 'Gold', hsl: '45 93% 47%' },
];

const wallpaperOptions: { value: WallpaperOption; label: string; preview: string }[] = [
  { value: 'none', label: 'None', preview: 'bg-background' },
  { value: 'gradient-mesh', label: 'Mesh', preview: '' },
  { value: 'dots', label: 'Dots', preview: '' },
  { value: 'grid', label: 'Grid', preview: '' },
  { value: 'waves', label: 'Waves', preview: '' },
  { value: 'aurora', label: 'Aurora', preview: '' },
  { value: 'starfield', label: 'Stars', preview: '' },
];

const Settings = () => {
  const { settings, updateSettings } = useSettings();

  const handleThemeChange = (mode: ThemeMode) => {
    updateSettings({ themeMode: mode });
    toast.success(`Theme set to ${mode}`);
  };

  const handleAccentChange = (color: AccentColor) => {
    updateSettings({ accentColor: color });
    toast.success(`Accent color updated`);
  };

  const handleWallpaperChange = (wallpaper: WallpaperOption) => {
    updateSettings({ wallpaper });
    toast.success(`Wallpaper ${wallpaper === 'none' ? 'removed' : 'applied'}`);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header />

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8 space-y-4 sm:space-y-6 md:space-y-8 max-w-2xl page-enter">
        {/* Page Header */}
        <div className="text-center space-y-1 sm:space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/15 mb-2">
            <SettingsIcon className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg">Customize your experience ⚙️</p>
        </div>

        {/* Theme Mode */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
          <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
            <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Theme Mode
          </h2>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {themeModes.map((mode) => {
              const isActive = settings.themeMode === mode.value;
              return (
                <button
                  key={mode.value}
                  onClick={() => handleThemeChange(mode.value)}
                  className={`relative flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 ${
                    isActive
                      ? 'border-primary bg-primary/10 shadow-lg'
                      : 'border-border bg-secondary/30 hover:border-muted-foreground/40 hover:bg-secondary/50'
                  }`}
                  style={isActive ? { boxShadow: `0 0 20px hsl(var(--primary) / 0.3)` } : undefined}
                >
                  {isActive && (
                    <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-3 h-3 text-primary-foreground" />
                    </div>
                  )}
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${
                    isActive ? 'bg-primary/20' : 'bg-muted'
                  }`}>
                    <mode.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <span className={`text-xs sm:text-sm font-semibold ${isActive ? 'text-primary' : 'text-foreground'}`}>
                    {mode.label}
                  </span>
                  <span className="text-[10px] sm:text-xs text-muted-foreground">{mode.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accent Color */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
          <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
            <Palette className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Accent Color
          </h2>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {accentOptions.map((color) => {
              const isActive = settings.accentColor === color.value;
              return (
                <button
                  key={color.value}
                  onClick={() => handleAccentChange(color.value)}
                  className={`relative flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border-2 transition-all duration-300 ${
                    isActive
                      ? 'border-primary shadow-lg'
                      : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                  }`}
                  style={isActive ? { 
                    borderColor: `hsl(${color.hsl})`,
                    boxShadow: `0 0 20px hsl(${color.hsl} / 0.3)`,
                    background: `hsl(${color.hsl} / 0.08)`,
                  } : undefined}
                >
                  {isActive && (
                    <div 
                      className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center"
                      style={{ background: `hsl(${color.hsl})` }}
                    >
                      <Check className="w-2.5 h-2.5 text-white" />
                    </div>
                  )}
                  <div
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-full transition-transform duration-300 hover:scale-110"
                    style={{
                      background: `hsl(${color.hsl})`,
                      boxShadow: `0 0 15px hsl(${color.hsl} / 0.4)`,
                    }}
                  />
                  <span className="text-[10px] sm:text-xs font-medium text-muted-foreground">{color.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wallpaper */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
          <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
            <Image className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Wallpaper
          </h2>
          <div className="grid grid-cols-4 sm:grid-cols-4 gap-2 sm:gap-3">
            {wallpaperOptions.map((wp) => {
              const isActive = settings.wallpaper === wp.value;
              return (
                <button
                  key={wp.value}
                  onClick={() => handleWallpaperChange(wp.value)}
                  className={`relative flex flex-col items-center gap-1.5 p-2 sm:p-3 rounded-xl border-2 transition-all duration-300 ${
                    isActive
                      ? 'border-primary bg-primary/10 shadow-lg'
                      : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                  }`}
                  style={isActive ? { boxShadow: `0 0 15px hsl(var(--primary) / 0.3)` } : undefined}
                >
                  {isActive && (
                    <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-primary-foreground" />
                    </div>
                  )}
                  <WallpaperPreview type={wp.value} />
                  <span className="text-[10px] sm:text-xs font-medium text-muted-foreground">{wp.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* App Info */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 card-hover shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">NoFa v1.0</p>
              <p className="text-xs text-muted-foreground">Master your habits, shape your life</p>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

function WallpaperPreview({ type }: { type: WallpaperOption }) {
  const base = "w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden";

  switch (type) {
    case 'none':
      return <div className={`${base} bg-background border border-border flex items-center justify-center`}>
        <span className="text-muted-foreground text-lg">∅</span>
      </div>;
    case 'gradient-mesh':
      return <div className={`${base}`} style={{
        background: 'linear-gradient(135deg, hsl(var(--primary) / 0.3) 0%, hsl(263 70% 58% / 0.2) 50%, hsl(330 80% 60% / 0.3) 100%)',
      }} />;
    case 'dots':
      return <div className={`${base} bg-background`} style={{
        backgroundImage: 'radial-gradient(circle, hsl(var(--primary) / 0.15) 1px, transparent 1px)',
        backgroundSize: '6px 6px',
      }} />;
    case 'grid':
      return <div className={`${base} bg-background`} style={{
        backgroundImage: `linear-gradient(hsl(var(--primary) / 0.08) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary) / 0.08) 1px, transparent 1px)`,
        backgroundSize: '8px 8px',
      }} />;
    case 'waves':
      return <div className={`${base}`} style={{
        background: `linear-gradient(180deg, hsl(var(--primary) / 0.05) 0%, hsl(var(--primary) / 0.15) 40%, hsl(var(--primary) / 0.05) 60%, hsl(var(--primary) / 0.1) 100%)`,
      }} />;
    case 'aurora':
      return <div className={`${base}`} style={{
        background: `linear-gradient(135deg, hsl(185 70% 50% / 0.2) 0%, hsl(142 71% 45% / 0.15) 30%, hsl(263 70% 58% / 0.2) 60%, hsl(330 80% 60% / 0.15) 100%)`,
      }} />;
    case 'starfield':
      return <div className={`${base} bg-[hsl(220,20%,8%)]`} style={{
        backgroundImage: 'radial-gradient(circle, hsl(0 0% 100% / 0.4) 0.5px, transparent 0.5px)',
        backgroundSize: '5px 5px',
      }} />;
    default:
      return <div className={`${base} bg-background`} />;
  }
}

export default Settings;
