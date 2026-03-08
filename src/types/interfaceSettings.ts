export type InterfaceStyle = 'glass' | 'minimal' | 'gamified' | 'analytics' | 'futuristic';
export type AnimationLevel = 'off' | 'minimal' | 'smooth' | 'high';
export type DashboardLayout = 'cards' | 'analytics' | 'compact' | 'focus';
export type InterfaceTheme = 'dark' | 'light' | 'system' | 'neon' | 'midnight';

export interface InterfaceSettings {
  interface_style: InterfaceStyle;
  animation_level: AnimationLevel;
  dashboard_layout: DashboardLayout;
  theme_mode: InterfaceTheme;
}

export const DEFAULT_INTERFACE_SETTINGS: InterfaceSettings = {
  interface_style: 'glass',
  animation_level: 'smooth',
  dashboard_layout: 'cards',
  theme_mode: 'dark',
};
