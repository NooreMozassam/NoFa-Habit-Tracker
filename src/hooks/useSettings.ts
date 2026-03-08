import { useState, useEffect, useCallback } from 'react';

export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentColor = 'green' | 'blue' | 'purple' | 'orange' | 'pink' | 'red' | 'cyan' | 'amber';
export type WallpaperOption = 'none' | 'gradient-mesh' | 'dots' | 'grid' | 'waves' | 'aurora' | 'starfield'
  | 'motivational-dark' | 'anime-warrior' | 'anime-quotes' | 'grind-silence' | 'wolf-moon' | 'cyber-grid' | 'night-city' | 'custom'
  | 'anim-aurora' | 'anim-particles' | 'anim-grid-wave' | 'anim-liquid-blob' | 'anim-cosmic' | 'anim-thunderstorm';

export interface AppSettings {
  themeMode: ThemeMode;
  accentColor: AccentColor;
  wallpaper: WallpaperOption;
  customWallpaperUrl?: string;
}

const defaultSettings: AppSettings = {
  themeMode: 'dark',
  accentColor: 'green',
  wallpaper: 'none',
};

// Map image-based wallpapers to their public paths
export const IMAGE_WALLPAPERS: Record<string, string> = {
  'motivational-dark': '/wallpapers/motivational-dark.jpg',
  'anime-warrior': '/wallpapers/anime-warrior.jpg',
  'anime-quotes': '/wallpapers/anime-quotes.jpg',
  'grind-silence': '/wallpapers/grind-silence.jpg',
  'wolf-moon': '/wallpapers/wolf-moon.jpg',
  'cyber-grid': '/wallpapers/cyber-grid.jpg',
  'night-city': '/wallpapers/night-city.jpg',
};

const accentColors: Record<AccentColor, { primary: string; accent: string; ring: string; chart1: string; chart2: string; chart3: string; sidebar: string }> = {
  green: {
    primary: '142 71% 45%',
    accent: '142 71% 45%',
    ring: '142 71% 45%',
    chart1: '142 71% 45%',
    chart2: '142 60% 55%',
    chart3: '142 50% 35%',
    sidebar: '142 71% 45%',
  },
  blue: {
    primary: '217 91% 60%',
    accent: '217 91% 60%',
    ring: '217 91% 60%',
    chart1: '217 91% 60%',
    chart2: '217 80% 70%',
    chart3: '217 70% 45%',
    sidebar: '217 91% 60%',
  },
  purple: {
    primary: '263 70% 58%',
    accent: '263 70% 58%',
    ring: '263 70% 58%',
    chart1: '263 70% 58%',
    chart2: '263 60% 68%',
    chart3: '263 50% 45%',
    sidebar: '263 70% 58%',
  },
  orange: {
    primary: '25 95% 53%',
    accent: '25 95% 53%',
    ring: '25 95% 53%',
    chart1: '25 95% 53%',
    chart2: '25 85% 63%',
    chart3: '25 75% 40%',
    sidebar: '25 95% 53%',
  },
  pink: {
    primary: '330 80% 60%',
    accent: '330 80% 60%',
    ring: '330 80% 60%',
    chart1: '330 80% 60%',
    chart2: '330 70% 70%',
    chart3: '330 60% 45%',
    sidebar: '330 80% 60%',
  },
  red: {
    primary: '0 84% 60%',
    accent: '0 84% 60%',
    ring: '0 84% 60%',
    chart1: '0 84% 60%',
    chart2: '0 74% 70%',
    chart3: '0 64% 45%',
    sidebar: '0 84% 60%',
  },
  cyan: {
    primary: '185 70% 50%',
    accent: '185 70% 50%',
    ring: '185 70% 50%',
    chart1: '185 70% 50%',
    chart2: '185 60% 60%',
    chart3: '185 50% 38%',
    sidebar: '185 70% 50%',
  },
  amber: {
    primary: '45 93% 47%',
    accent: '45 93% 47%',
    ring: '45 93% 47%',
    chart1: '45 93% 47%',
    chart2: '45 83% 57%',
    chart3: '45 73% 35%',
    sidebar: '45 93% 47%',
  },
};

const lightThemeBase: Record<string, string> = {
  '--background': '0 0% 98%',
  '--foreground': '220 20% 10%',
  '--card': '0 0% 100%',
  '--card-foreground': '220 20% 10%',
  '--popover': '0 0% 100%',
  '--popover-foreground': '220 20% 10%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '220 15% 93%',
  '--secondary-foreground': '220 15% 30%',
  '--muted': '220 15% 92%',
  '--muted-foreground': '215 15% 45%',
  '--accent-foreground': '0 0% 100%',
  '--border': '220 15% 85%',
  '--input': '220 15% 88%',
  '--sidebar-background': '0 0% 96%',
  '--sidebar-foreground': '220 20% 15%',
  '--sidebar-accent': '220 15% 92%',
  '--sidebar-accent-foreground': '220 20% 15%',
  '--sidebar-border': '220 15% 88%',
};

const darkThemeBase: Record<string, string> = {
  '--background': '220 20% 10%',
  '--foreground': '210 20% 95%',
  '--card': '220 20% 13%',
  '--card-foreground': '210 20% 95%',
  '--popover': '220 20% 13%',
  '--popover-foreground': '210 20% 95%',
  '--primary-foreground': '220 20% 10%',
  '--secondary': '220 15% 18%',
  '--secondary-foreground': '210 20% 85%',
  '--muted': '220 15% 20%',
  '--muted-foreground': '215 15% 55%',
  '--accent-foreground': '220 20% 10%',
  '--border': '220 15% 22%',
  '--input': '220 15% 22%',
  '--sidebar-background': '220 20% 8%',
  '--sidebar-foreground': '240 4.8% 95.9%',
  '--sidebar-accent': '220 15% 15%',
  '--sidebar-accent-foreground': '240 4.8% 95.9%',
  '--sidebar-border': '220 15% 18%',
};

function applyTheme(settings: AppSettings) {
  const root = document.documentElement;

  // Only apply accent colors — base theme colors are handled by useInterfaceSettings
  const accent = accentColors[settings.accentColor];

  root.style.setProperty('--primary', accent.primary);
  root.style.setProperty('--accent', accent.accent);
  root.style.setProperty('--ring', accent.ring);
  root.style.setProperty('--chart-1', accent.chart1);
  root.style.setProperty('--chart-2', accent.chart2);
  root.style.setProperty('--chart-3', accent.chart3);
  root.style.setProperty('--success', accent.primary);
  root.style.setProperty('--sidebar-primary', accent.sidebar);
  root.style.setProperty('--sidebar-ring', accent.sidebar);

  // Remove all wallpaper classes
  document.body.className = document.body.className.replace(/wallpaper-\S+/g, '');
  // Remove any inline background-image from body
  document.body.style.backgroundImage = '';
  document.body.style.backgroundSize = '';
  document.body.style.backgroundPosition = '';
  document.body.style.backgroundAttachment = '';
  document.body.style.backgroundRepeat = '';

  // Determine if dark for wallpaper overlay — read from interface settings
  let isDark = true;
  try {
    const uiStored = localStorage.getItem('interface-settings');
    if (uiStored) {
      const ui = JSON.parse(uiStored);
      if (ui.theme_mode === 'light') isDark = false;
      else if (ui.theme_mode === 'system') isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  } catch {}

  const wp = settings.wallpaper;

  // Animated wallpapers are handled by React components, just clear body styles
  if (wp.startsWith('anim-')) {
    // Dispatch event for React to pick up
    window.dispatchEvent(new CustomEvent('wallpaper-change', { detail: { wallpaper: wp } }));
    return;
  }

  // Dispatch event to clear animated wallpapers
  window.dispatchEvent(new CustomEvent('wallpaper-change', { detail: { wallpaper: wp } }));

  if (wp === 'custom' && settings.customWallpaperUrl) {
    document.body.style.backgroundImage = `linear-gradient(hsl(${isDark ? '220 20% 10%' : '0 0% 98%'} / 0.75), hsl(${isDark ? '220 20% 10%' : '0 0% 98%'} / 0.75)), url(${settings.customWallpaperUrl})`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundRepeat = 'no-repeat';
  } else if (IMAGE_WALLPAPERS[wp]) {
    document.body.style.backgroundImage = `linear-gradient(hsl(${isDark ? '220 20% 10%' : '0 0% 98%'} / 0.75), hsl(${isDark ? '220 20% 10%' : '0 0% 98%'} / 0.75)), url(${IMAGE_WALLPAPERS[wp]})`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundRepeat = 'no-repeat';
  } else if (wp !== 'none') {
    document.body.classList.add(`wallpaper-${wp}`);
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const stored = localStorage.getItem('app-settings');
      return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  useEffect(() => {
    applyTheme(settings);
    localStorage.setItem('app-settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (settings.themeMode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyTheme(settings);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [settings]);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  return { settings, updateSettings };
}
