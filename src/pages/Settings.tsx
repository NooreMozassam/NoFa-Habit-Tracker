import { useRef } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useSettings, ThemeMode, AccentColor, WallpaperOption, IMAGE_WALLPAPERS } from '@/hooks/useSettings';
import { InterfaceSettingsSection } from '@/components/InterfaceSettingsSection';
import { Settings as SettingsIcon, Sun, Moon, Monitor, Palette, Image, Check, Sparkles, Upload, X, Layers } from 'lucide-react';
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

const patternWallpapers: { value: WallpaperOption; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'gradient-mesh', label: 'Mesh' },
  { value: 'dots', label: 'Dots' },
  { value: 'grid', label: 'Grid' },
  { value: 'waves', label: 'Waves' },
  { value: 'aurora', label: 'Aurora' },
  { value: 'starfield', label: 'Stars' },
];

const imageWallpapers: { value: WallpaperOption; label: string; emoji: string }[] = [
  { value: 'motivational-dark', label: 'Motivation', emoji: '💪' },
  { value: 'anime-warrior', label: 'Warrior', emoji: '⚔️' },
  { value: 'anime-quotes', label: 'Anime', emoji: '🎌' },
  { value: 'grind-silence', label: 'Grind', emoji: '🔥' },
  { value: 'wolf-moon', label: 'Wolf', emoji: '🐺' },
  { value: 'cyber-grid', label: 'Cyber', emoji: '💚' },
  { value: 'night-city', label: 'Night City', emoji: '🌃' },
];

const Settings = () => {
  const { settings, updateSettings } = useSettings();
  const fileRef = useRef<HTMLInputElement>(null);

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

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('Max 10MB'); return; }
    if (!file.type.startsWith('image/')) { toast.error('Images only'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      updateSettings({ wallpaper: 'custom', customWallpaperUrl: url });
      toast.success('Custom wallpaper applied!');
    };
    reader.readAsDataURL(file);
    if (fileRef.current) fileRef.current.value = '';
  };

  const removeCustomWallpaper = () => {
    updateSettings({ wallpaper: 'none', customWallpaperUrl: undefined });
    toast.success('Custom wallpaper removed');
  };

  return (
    <div className="min-h-screen pb-24">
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

        {/* Pattern Wallpapers */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
          <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
            <Image className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Pattern Wallpapers
          </h2>
          <div className="grid grid-cols-4 sm:grid-cols-4 gap-2 sm:gap-3">
            {patternWallpapers.map((wp) => {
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

        {/* Image Wallpapers */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
          <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Image Wallpapers
          </h2>
          <p className="text-xs text-muted-foreground">Motivational & aesthetic backgrounds with a transparent overlay</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3">
            {imageWallpapers.map((wp) => {
              const isActive = settings.wallpaper === wp.value;
              const imgSrc = IMAGE_WALLPAPERS[wp.value];
              return (
                <button
                  key={wp.value}
                  onClick={() => handleWallpaperChange(wp.value)}
                  className={`relative flex flex-col items-center gap-1.5 p-1.5 sm:p-2 rounded-xl border-2 transition-all duration-300 ${
                    isActive
                      ? 'border-primary shadow-lg'
                      : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                  }`}
                  style={isActive ? { boxShadow: `0 0 15px hsl(var(--primary) / 0.3)` } : undefined}
                >
                  {isActive && (
                    <div className="absolute top-1 right-1 z-10 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-primary-foreground" />
                    </div>
                  )}
                  <div className="w-full aspect-[3/4] rounded-lg overflow-hidden">
                    <img src={imgSrc} alt={wp.label} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  <span className="text-[10px] sm:text-xs font-medium text-muted-foreground">{wp.emoji} {wp.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Wallpaper Upload */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 card-hover shadow-xl">
          <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
            <Upload className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Custom Wallpaper
          </h2>
          <p className="text-xs text-muted-foreground">Upload your own image (PNG, JPG, WEBP · max 10MB)</p>

          {settings.wallpaper === 'custom' && settings.customWallpaperUrl ? (
            <div className="space-y-3">
              <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-border">
                <img src={settings.customWallpaperUrl} alt="Custom wallpaper" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-background/60" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-foreground text-sm font-semibold">Current Wallpaper Preview</p>
                </div>
              </div>
              <div className="flex gap-2">
                <label className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors bg-secondary/20">
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground font-medium">Change Image</span>
                  </div>
                  <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleCustomUpload} />
                </label>
                <button
                  onClick={removeCustomWallpaper}
                  className="flex items-center justify-center gap-2 px-4 rounded-xl border-2 border-destructive/30 hover:border-destructive/60 hover:bg-destructive/10 transition-colors"
                >
                  <X className="w-4 h-4 text-destructive" />
                </button>
              </div>
            </div>
          ) : (
            <label className="cursor-pointer block">
              <div className="flex flex-col items-center justify-center gap-3 p-6 sm:p-8 rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-all duration-300 bg-secondary/10 hover:bg-secondary/20">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Upload className="w-6 h-6 text-primary" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-foreground">Drop or tap to upload</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WEBP · Max 10MB</p>
                </div>
              </div>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleCustomUpload} />
            </label>
          )}
        </div>

        {/* Interface Customization */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <Layers className="w-5 h-5 text-primary" />
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">Interface</h2>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground px-1">Customize UI style, animations, layout & theme</p>
        </div>
        <InterfaceSettingsSection />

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
