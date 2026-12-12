import { createContext, useContext } from 'react';

export interface ThemeInfo {
  key: string;
  label: string;
  /** Ba màu để vẽ ô xem trước trong trang Giao diện. */
  preview: [string, string, string];
  dark?: boolean;
}

/** Màu chi tiết nằm trong src/styles/themes.css (data-theme="..."). */
export const THEMES: ThemeInfo[] = [
  { key: 'giay', label: 'Giấy kem', preview: ['#fbf7f0', '#ffffff', '#8c3b2e'] },
  { key: 'hong', label: 'Hồng phấn', preview: ['#fbf0f2', '#ffffff', '#9c2f4f'] },
  { key: 'bacha', label: 'Bạc hà', preview: ['#eef7f3', '#ffffff', '#1f6b55'] },
  { key: 'oaihuong', label: 'Oải hương', preview: ['#f3f0fa', '#ffffff', '#5a3d9a'] },
  { key: 'bautroi', label: 'Bầu trời', preview: ['#eef4fb', '#ffffff', '#24578f'] },
  { key: 'dao', label: 'Đào', preview: ['#fdf2ea', '#ffffff', '#9a4318'] },
  { key: 'dem', label: 'Đêm dịu', preview: ['#22232e', '#2c2e3b', '#f0b8c8'], dark: true },
];

export const FONT_SCALES = [0.875, 0.9375, 1, 1.0625, 1.125, 1.25, 1.375];

export interface Prefs {
  theme: string;
  fontScale: number;
  sidebarWidth: number;
  sidebarCollapsed: boolean;
}

export const SIDEBAR_MIN = 200;
export const SIDEBAR_MAX = 380;

export const DEFAULT_PREFS: Prefs = {
  theme: 'giay',
  fontScale: 1,
  sidebarWidth: 248,
  sidebarCollapsed: false,
};

export interface PrefsContextValue extends Prefs {
  setTheme(theme: string): void;
  setFontScale(scale: number): void;
  stepFont(direction: 1 | -1): void;
  setSidebarWidth(width: number): void;
  toggleSidebar(): void;
  reset(): void;
}

export const PrefsContext = createContext<PrefsContextValue | null>(null);

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs phải nằm trong <PrefsProvider>.');
  return ctx;
}
