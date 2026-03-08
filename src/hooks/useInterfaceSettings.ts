import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import {
  InterfaceSettings,
  InterfaceStyle,
  AnimationLevel,
  DashboardLayout,
  InterfaceTheme,
  DEFAULT_INTERFACE_SETTINGS,
} from '@/types/interfaceSettings';

const LOCAL_KEY = 'interface-settings';

function loadLocal(): InterfaceSettings {
  try {
    const stored = localStorage.getItem(LOCAL_KEY);
    if (stored) return { ...DEFAULT_INTERFACE_SETTINGS, ...JSON.parse(stored) };
  } catch {}
  return DEFAULT_INTERFACE_SETTINGS;
}

function saveLocal(s: InterfaceSettings) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(s));
}

// Apply interface styles to the DOM
export function applyInterfaceStyles(settings: InterfaceSettings) {
  const root = document.documentElement;
  const body = document.body;

  // Remove all interface style classes
  body.classList.remove(
    'ui-glass', 'ui-minimal', 'ui-gamified', 'ui-analytics', 'ui-futuristic',
    'anim-off', 'anim-minimal', 'anim-smooth', 'anim-high',
    'layout-cards', 'layout-analytics', 'layout-compact', 'layout-focus',
    'theme-dark', 'theme-light', 'theme-neon', 'theme-midnight'
  );

  // Apply interface style
  body.classList.add(`ui-${settings.interface_style}`);

  // Apply animation level
  body.classList.add(`anim-${settings.animation_level}`);

  // Apply dashboard layout
  body.classList.add(`layout-${settings.dashboard_layout}`);

  // Apply theme
  const theme = settings.theme_mode;
  if (theme === 'system') {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyThemeVars(isDark ? 'dark' : 'light');
  } else {
    applyThemeVars(theme);
  }
}

function applyThemeVars(theme: string) {
  const root = document.documentElement;

  // Base dark values
  const themes: Record<string, Record<string, string>> = {
    dark: {
      '--background': '220 20% 10%',
      '--foreground': '210 20% 95%',
      '--card': '220 20% 13%',
      '--card-foreground': '210 20% 95%',
      '--popover': '220 20% 13%',
      '--popover-foreground': '210 20% 95%',
      '--secondary': '220 15% 18%',
      '--secondary-foreground': '210 20% 85%',
      '--muted': '220 15% 20%',
      '--muted-foreground': '215 15% 55%',
      '--border': '220 15% 22%',
      '--input': '220 15% 22%',
    },
    light: {
      '--background': '0 0% 98%',
      '--foreground': '220 20% 10%',
      '--card': '0 0% 100%',
      '--card-foreground': '220 20% 10%',
      '--popover': '0 0% 100%',
      '--popover-foreground': '220 20% 10%',
      '--secondary': '220 15% 93%',
      '--secondary-foreground': '220 15% 30%',
      '--muted': '220 15% 92%',
      '--muted-foreground': '215 15% 45%',
      '--border': '220 15% 85%',
      '--input': '220 15% 88%',
    },
    neon: {
      '--background': '260 20% 6%',
      '--foreground': '280 100% 95%',
      '--card': '260 25% 10%',
      '--card-foreground': '280 100% 95%',
      '--popover': '260 25% 10%',
      '--popover-foreground': '280 100% 95%',
      '--secondary': '260 20% 14%',
      '--secondary-foreground': '280 80% 85%',
      '--muted': '260 20% 16%',
      '--muted-foreground': '270 30% 55%',
      '--border': '280 60% 30%',
      '--input': '260 20% 16%',
    },
    midnight: {
      '--background': '230 25% 7%',
      '--foreground': '215 80% 90%',
      '--card': '230 25% 10%',
      '--card-foreground': '215 80% 90%',
      '--popover': '230 25% 10%',
      '--popover-foreground': '215 80% 90%',
      '--secondary': '230 20% 14%',
      '--secondary-foreground': '215 60% 80%',
      '--muted': '230 20% 16%',
      '--muted-foreground': '220 20% 50%',
      '--border': '230 20% 18%',
      '--input': '230 20% 16%',
    },
  };

  const vars = themes[theme] || themes.dark;
  Object.entries(vars).forEach(([prop, val]) => {
    root.style.setProperty(prop, val);
  });
}

export function useInterfaceSettings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<InterfaceSettings>(loadLocal);
  const [loading, setLoading] = useState(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();

  // Load from DB on auth
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const load = async () => {
      const { data } = await supabase
        .from('user_interface_settings')
        .select('interface_style, animation_level, dashboard_layout, theme_mode')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data) {
        const s: InterfaceSettings = {
          interface_style: (data.interface_style as InterfaceStyle) || DEFAULT_INTERFACE_SETTINGS.interface_style,
          animation_level: (data.animation_level as AnimationLevel) || DEFAULT_INTERFACE_SETTINGS.animation_level,
          dashboard_layout: (data.dashboard_layout as DashboardLayout) || DEFAULT_INTERFACE_SETTINGS.dashboard_layout,
          theme_mode: (data.theme_mode as InterfaceTheme) || DEFAULT_INTERFACE_SETTINGS.theme_mode,
        };
        setSettings(s);
        saveLocal(s);
      }
      setLoading(false);
    };

    load();
  }, [user]);

  // Apply styles whenever settings change
  useEffect(() => {
    applyInterfaceStyles(settings);
  }, [settings]);

  // System theme listener
  useEffect(() => {
    if (settings.theme_mode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyInterfaceStyles(settings);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [settings]);

  const updateSettings = useCallback(
    (updates: Partial<InterfaceSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...updates };
        saveLocal(next);

        // Debounced DB save
        if (user) {
          clearTimeout(saveTimer.current);
          saveTimer.current = setTimeout(async () => {
            const { error } = await supabase
              .from('user_interface_settings')
              .upsert(
                { user_id: user.id, ...next },
                { onConflict: 'user_id' }
              );
            if (error) console.error('Failed to save interface settings:', error);
          }, 500);
        }

        return next;
      });
    },
    [user]
  );

  return { settings, updateSettings, loading };
}
