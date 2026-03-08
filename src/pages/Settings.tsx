import { useRef, useState } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useSettings, AccentColor, WallpaperOption, IMAGE_WALLPAPERS } from '@/hooks/useSettings';
import { isAnimatedWallpaper } from '@/components/wallpapers/AnimatedWallpaperRenderer';
import { useInterfaceSettings } from '@/hooks/useInterfaceSettings';
import {
  InterfaceStyle,
  AnimationLevel,
  DashboardLayout,
  InterfaceTheme,
} from '@/types/interfaceSettings';
import {
  Settings as SettingsIcon, Palette, Image, Check, Sparkles,
  Upload, X, Layers, Zap, LayoutGrid, Moon, Sun, Monitor, Eye, CloudLightning, Waves, Atom, Grid3X3, Droplets, Orbit, RotateCcw
} from 'lucide-react';
import { toast } from 'sonner';

type SettingsTab = 'appearance' | 'interface' | 'wallpaper';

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

const interfaceStyles: { value: InterfaceStyle; label: string; emoji: string; desc: string }[] = [
  { value: 'glass', label: 'Glass', emoji: '🪟', desc: 'Frosted glass cards' },
  { value: 'minimal', label: 'Minimal', emoji: '✏️', desc: 'Clean & productive' },
  { value: 'gamified', label: 'Gamified', emoji: '🎮', desc: 'XP bars & badges' },
  { value: 'analytics', label: 'Analytics', emoji: '📊', desc: 'Data-heavy view' },
  { value: 'futuristic', label: 'Futuristic', emoji: '🚀', desc: 'Glowing gradients' },
];

const animationLevels: { value: AnimationLevel; label: string; desc: string }[] = [
  { value: 'off', label: 'Off', desc: 'None' },
  { value: 'minimal', label: 'Minimal', desc: 'Subtle' },
  { value: 'smooth', label: 'Smooth', desc: 'Balanced' },
  { value: 'high', label: 'High', desc: 'Full motion' },
];

const dashboardLayouts: { value: DashboardLayout; label: string; emoji: string }[] = [
  { value: 'cards', label: 'Cards', emoji: '🃏' },
  { value: 'analytics', label: 'Analytics', emoji: '📈' },
  { value: 'compact', label: 'Compact', emoji: '📋' },
  { value: 'focus', label: 'Focus', emoji: '🎯' },
];

const themeOptions: { value: InterfaceTheme; label: string; color: string; icon: typeof Moon }[] = [
  { value: 'dark', label: 'Dark', color: '220 20% 13%', icon: Moon },
  { value: 'light', label: 'Light', color: '0 0% 95%', icon: Sun },
  { value: 'system', label: 'System', color: '220 15% 50%', icon: Monitor },
  { value: 'neon', label: 'Neon', color: '280 100% 60%', icon: Zap },
  { value: 'midnight', label: 'Midnight', color: '230 60% 30%', icon: Moon },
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

const animatedWallpapers: { value: WallpaperOption; label: string; emoji: string; desc: string; colors: string[] }[] = [
  { value: 'anim-aurora', label: 'Aurora', emoji: '🌌', desc: 'Flowing gradient waves', colors: ['hsl(280,70%,50%)', 'hsl(200,80%,50%)', 'hsl(185,70%,45%)'] },
  { value: 'anim-particles', label: 'Particles', emoji: '✨', desc: 'Floating glow particles', colors: ['hsl(185,70%,50%)', 'hsl(185,60%,60%)', 'hsl(200,70%,55%)'] },
  { value: 'anim-grid-wave', label: 'Grid Wave', emoji: '🔲', desc: 'Tech grid motion', colors: ['hsl(200,80%,50%)', 'hsl(185,80%,55%)', 'hsl(220,70%,50%)'] },
  { value: 'anim-liquid-blob', label: 'Liquid', emoji: '💧', desc: 'Morphing blobs', colors: ['hsl(280,70%,50%)', 'hsl(185,70%,45%)', 'hsl(260,60%,55%)'] },
  { value: 'anim-cosmic', label: 'Cosmic', emoji: '🌠', desc: 'Space nebula & stars', colors: ['hsl(260,60%,40%)', 'hsl(200,50%,35%)', 'hsl(300,50%,40%)'] },
  { value: 'anim-thunderstorm', label: 'Thunder', emoji: '⚡', desc: 'Lightning & rain', colors: ['hsl(230,20%,15%)', 'hsl(240,80%,70%)', 'hsl(210,50%,50%)'] },
];

const tabs: { value: SettingsTab; label: string; icon: typeof Palette }[] = [
  { value: 'appearance', label: 'Theme', icon: Palette },
  { value: 'interface', label: 'Interface', icon: Layers },
  { value: 'wallpaper', label: 'Wallpaper', icon: Image },
];

const Settings = () => {
  const { settings: appSettings, updateSettings: updateAppSettings } = useSettings();
  const { settings: uiSettings, updateSettings: updateUISettings } = useInterfaceSettings();
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('Max 10MB'); return; }
    if (!file.type.startsWith('image/')) { toast.error('Images only'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      updateAppSettings({ wallpaper: 'custom', customWallpaperUrl: reader.result as string });
      toast.success('Custom wallpaper applied!');
    };
    reader.readAsDataURL(file);
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="min-h-screen pb-24">
      <Header />

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8 max-w-2xl page-enter">
        {/* Page Header */}
        <div className="text-center space-y-1 sm:space-y-2 mb-5 sm:mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/15 mb-2">
            <SettingsIcon className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Customize your experience ⚙️</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1.5 p-1 bg-secondary/40 rounded-xl mb-5 sm:mb-6">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-300 ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="space-y-4 sm:space-y-5">
          {activeTab === 'appearance' && (
            <>
              {/* Theme Mode */}
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 space-y-4 card-hover shadow-xl">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Moon className="w-4 h-4 text-primary" />
                  Theme
                </h2>
                <div className="grid grid-cols-5 gap-2">
                  {themeOptions.map((theme) => {
                    const isActive = uiSettings.theme_mode === theme.value;
                    return (
                      <button
                        key={theme.value}
                        onClick={() => {
                          updateUISettings({ theme_mode: theme.value });
                          toast.success(`Theme: ${theme.label}`);
                        }}
                        className={`relative flex flex-col items-center gap-1.5 p-2 sm:p-3 rounded-xl border-2 transition-all duration-300 ${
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
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-border"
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

              {/* Accent Color */}
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 space-y-4 card-hover shadow-xl">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Palette className="w-4 h-4 text-primary" />
                  Accent Color
                </h2>
                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {accentOptions.map((color) => {
                    const isActive = appSettings.accentColor === color.value;
                    return (
                      <button
                        key={color.value}
                        onClick={() => {
                          updateAppSettings({ accentColor: color.value });
                          toast.success('Accent color updated');
                        }}
                        className={`relative flex flex-col items-center gap-2 p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-300 ${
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
                          <div className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center"
                            style={{ background: `hsl(${color.hsl})` }}>
                            <Check className="w-2.5 h-2.5 text-white" />
                          </div>
                        )}
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full transition-transform duration-300 hover:scale-110"
                          style={{ background: `hsl(${color.hsl})`, boxShadow: `0 0 12px hsl(${color.hsl} / 0.4)` }} />
                        <span className="text-[10px] sm:text-xs font-medium text-muted-foreground">{color.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'interface' && (
            <>
              {/* Interface Style */}
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 space-y-4 card-hover shadow-xl">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Eye className="w-4 h-4 text-primary" />
                  UI Style
                </h2>
                <p className="text-xs text-muted-foreground">Choose how your app looks and feels</p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {interfaceStyles.map((style) => {
                    const isActive = uiSettings.interface_style === style.value;
                    return (
                      <button
                        key={style.value}
                        onClick={() => {
                          updateUISettings({ interface_style: style.value });
                          toast.success(`Style: ${style.label}`);
                        }}
                        className={`relative flex flex-col items-center gap-1.5 p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-300 ${
                          isActive
                            ? 'border-primary bg-primary/10 shadow-lg'
                            : 'border-border bg-secondary/30 hover:border-muted-foreground/40 hover:bg-secondary/50'
                        }`}
                        style={isActive ? { boxShadow: '0 0 15px hsl(var(--primary) / 0.3)' } : undefined}
                      >
                        {isActive && (
                          <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 text-primary-foreground" />
                          </div>
                        )}
                        <span className="text-xl sm:text-2xl">{style.emoji}</span>
                        <span className={`text-[10px] sm:text-xs font-semibold leading-tight ${isActive ? 'text-primary' : 'text-foreground'}`}>
                          {style.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animation Level */}
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 space-y-4 card-hover shadow-xl">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary" />
                  Animations
                </h2>
                <div className="grid grid-cols-4 gap-2">
                  {animationLevels.map((level) => {
                    const isActive = uiSettings.animation_level === level.value;
                    return (
                      <button
                        key={level.value}
                        onClick={() => {
                          updateUISettings({ animation_level: level.value });
                          toast.success(`Animations: ${level.label}`);
                        }}
                        className={`relative flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all duration-300 ${
                          isActive
                            ? 'border-primary bg-primary/10 shadow-lg'
                            : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                        }`}
                        style={isActive ? { boxShadow: '0 0 12px hsl(var(--primary) / 0.3)' } : undefined}
                      >
                        {isActive && (
                          <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-2 h-2 text-primary-foreground" />
                          </div>
                        )}
                        <span className={`text-xs font-semibold ${isActive ? 'text-primary' : 'text-foreground'}`}>
                          {level.label}
                        </span>
                        <span className="text-[9px] text-muted-foreground">{level.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dashboard Layout */}
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 space-y-4 card-hover shadow-xl">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-primary" />
                  Dashboard Layout
                </h2>
                <div className="grid grid-cols-4 gap-2">
                  {dashboardLayouts.map((layout) => {
                    const isActive = uiSettings.dashboard_layout === layout.value;
                    return (
                      <button
                        key={layout.value}
                        onClick={() => {
                          updateUISettings({ dashboard_layout: layout.value });
                          toast.success(`Layout: ${layout.label}`);
                        }}
                        className={`relative flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all duration-300 ${
                          isActive
                            ? 'border-primary bg-primary/10 shadow-lg'
                            : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                        }`}
                        style={isActive ? { boxShadow: '0 0 12px hsl(var(--primary) / 0.3)' } : undefined}
                      >
                        {isActive && (
                          <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-2 h-2 text-primary-foreground" />
                          </div>
                        )}
                        <span className="text-lg">{layout.emoji}</span>
                        <span className={`text-[10px] sm:text-xs font-semibold ${isActive ? 'text-primary' : 'text-foreground'}`}>
                          {layout.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'wallpaper' && (
            <>
              {/* Pattern Wallpapers */}
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 space-y-4 card-hover shadow-xl">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Image className="w-4 h-4 text-primary" />
                  Patterns
                </h2>
                <div className="grid grid-cols-4 gap-2">
                  {patternWallpapers.map((wp) => {
                    const isActive = appSettings.wallpaper === wp.value;
                    return (
                      <button
                        key={wp.value}
                        onClick={() => {
                          updateAppSettings({ wallpaper: wp.value });
                          toast.success(wp.value === 'none' ? 'Wallpaper removed' : 'Wallpaper applied');
                        }}
                        className={`relative flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all duration-300 ${
                          isActive
                            ? 'border-primary bg-primary/10 shadow-lg'
                            : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                        }`}
                        style={isActive ? { boxShadow: '0 0 12px hsl(var(--primary) / 0.3)' } : undefined}
                      >
                        {isActive && (
                          <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-2 h-2 text-primary-foreground" />
                          </div>
                        )}
                        <WallpaperPreview type={wp.value} />
                        <span className="text-[10px] font-medium text-muted-foreground">{wp.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated Wallpapers */}
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 space-y-4 card-hover shadow-xl">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary" />
                  Animated Backgrounds
                </h2>
                <p className="text-xs text-muted-foreground">Living wallpapers with smooth animations</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {animatedWallpapers.map((wp) => {
                    const isActive = appSettings.wallpaper === wp.value;
                    return (
                      <button
                        key={wp.value}
                        onClick={() => {
                          updateAppSettings({ wallpaper: wp.value });
                          toast.success(`${wp.label} wallpaper activated!`);
                        }}
                        className={`relative flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all duration-300 ${
                          isActive
                            ? 'border-primary bg-primary/10 shadow-lg'
                            : 'border-border bg-secondary/30 hover:border-muted-foreground/40 hover:bg-secondary/50'
                        }`}
                        style={isActive ? { boxShadow: '0 0 15px hsl(var(--primary) / 0.3)' } : undefined}
                      >
                        {isActive && (
                          <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center z-10">
                            <Check className="w-2.5 h-2.5 text-primary-foreground" />
                          </div>
                        )}
                        <div className="w-full aspect-[4/3] rounded-lg overflow-hidden relative" style={{
                          background: `linear-gradient(135deg, ${wp.colors[0]}, ${wp.colors[1]}, ${wp.colors[2]})`,
                        }}>
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                            <span className="text-2xl">{wp.emoji}</span>
                          </div>
                        </div>
                        <span className={`text-[10px] sm:text-xs font-semibold ${isActive ? 'text-primary' : 'text-foreground'}`}>
                          {wp.label}
                        </span>
                        <span className="text-[9px] text-muted-foreground leading-tight">{wp.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 space-y-4 card-hover shadow-xl">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Image Backgrounds
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {imageWallpapers.map((wp) => {
                    const isActive = appSettings.wallpaper === wp.value;
                    const imgSrc = IMAGE_WALLPAPERS[wp.value];
                    return (
                      <button
                        key={wp.value}
                        onClick={() => {
                          updateAppSettings({ wallpaper: wp.value });
                          toast.success('Wallpaper applied');
                        }}
                        className={`relative flex flex-col items-center gap-1.5 p-1.5 rounded-xl border-2 transition-all duration-300 ${
                          isActive
                            ? 'border-primary shadow-lg'
                            : 'border-border bg-secondary/30 hover:border-muted-foreground/40'
                        }`}
                        style={isActive ? { boxShadow: '0 0 12px hsl(var(--primary) / 0.3)' } : undefined}
                      >
                        {isActive && (
                          <div className="absolute top-1 right-1 z-10 w-3.5 h-3.5 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-2 h-2 text-primary-foreground" />
                          </div>
                        )}
                        <div className="w-full aspect-[3/4] rounded-lg overflow-hidden">
                          <img src={imgSrc} alt={wp.label} className="w-full h-full object-cover" loading="lazy" />
                        </div>
                        <span className="text-[10px] font-medium text-muted-foreground">{wp.emoji} {wp.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Upload */}
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 space-y-4 card-hover shadow-xl">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <Upload className="w-4 h-4 text-primary" />
                  Custom Upload
                </h2>
                {appSettings.wallpaper === 'custom' && appSettings.customWallpaperUrl ? (
                  <div className="space-y-3">
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-border">
                      <img src={appSettings.customWallpaperUrl} alt="Custom" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-background/60" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <p className="text-foreground text-sm font-semibold">Current Wallpaper</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <label className="flex-1 cursor-pointer">
                        <div className="flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors bg-secondary/20">
                          <Upload className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground font-medium">Change</span>
                        </div>
                        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleCustomUpload} />
                      </label>
                      <button
                        onClick={() => {
                          updateAppSettings({ wallpaper: 'none', customWallpaperUrl: undefined });
                          toast.success('Wallpaper removed');
                        }}
                        className="flex items-center justify-center gap-2 px-4 rounded-xl border-2 border-destructive/30 hover:border-destructive/60 hover:bg-destructive/10 transition-colors"
                      >
                        <X className="w-4 h-4 text-destructive" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                    <div className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-all bg-secondary/10 hover:bg-secondary/20">
                      <Upload className="w-5 h-5 text-primary" />
                      <p className="text-xs font-semibold text-foreground">Tap to upload</p>
                      <p className="text-[10px] text-muted-foreground">PNG, JPG, WEBP · Max 10MB</p>
                    </div>
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleCustomUpload} />
                  </label>
                )}
              </div>
            </>
          )}
        </div>

        {/* Reset Settings */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-destructive/20 p-4 sm:p-5 card-hover shadow-xl mt-5 sm:mt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/15 flex items-center justify-center">
                <RotateCcw className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Reset All Settings</p>
                <p className="text-xs text-muted-foreground">Restore theme, interface, and wallpaper to defaults</p>
              </div>
            </div>
            <button
              onClick={() => {
                updateAppSettings({ accentColor: 'green', wallpaper: 'none', customWallpaperUrl: undefined });
                updateUISettings({ interface_style: 'glass', animation_level: 'smooth', dashboard_layout: 'cards', theme_mode: 'dark' });
                toast.success('All settings reset to defaults');
              }}
              className="px-4 py-2 rounded-xl border-2 border-destructive/30 hover:border-destructive/60 hover:bg-destructive/10 text-destructive text-xs font-semibold transition-all duration-300"
            >
              Reset
            </button>
          </div>
        </div>

        {/* App Info */}
        <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-5 card-hover shadow-xl mt-3">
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
  const base = "w-11 h-11 sm:w-12 sm:h-12 rounded-lg overflow-hidden";

  switch (type) {
    case 'none':
      return <div className={`${base} bg-background border border-border flex items-center justify-center`}>
        <span className="text-muted-foreground text-sm">∅</span>
      </div>;
    case 'gradient-mesh':
      return <div className={base} style={{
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
      return <div className={base} style={{
        background: `linear-gradient(180deg, hsl(var(--primary) / 0.05) 0%, hsl(var(--primary) / 0.15) 40%, hsl(var(--primary) / 0.05) 60%, hsl(var(--primary) / 0.1) 100%)`,
      }} />;
    case 'aurora':
      return <div className={base} style={{
        background: `linear-gradient(135deg, hsl(185 70% 50% / 0.2) 0%, hsl(142 71% 45% / 0.15) 30%, hsl(263 70% 58% / 0.2) 60%, hsl(330 80% 60% / 0.15) 100%)`,
      }} />;
    case 'starfield':
      return <div className={`${base} bg-[hsl(220,20%,8%)]`} style={{
        backgroundImage: 'radial-gradient(circle, hsl(0 0% 100% / 0.4) 0.5px, transparent 0.5px)',
        backgroundSize: '5px 5px',
      }} />;
    default:
      return <div className={`${base} bg-muted`} />;
  }
}

export default Settings;
