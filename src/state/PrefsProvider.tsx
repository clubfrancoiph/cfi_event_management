import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_PREFS,
  FONT_SCALES,
  PrefsContext,
  SIDEBAR_MAX,
  SIDEBAR_MIN,
  THEMES,
  type Prefs,
} from './prefsContext';

const STORAGE_KEY = 'cfi.prefs.v1';

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) };
  } catch {
    // bỏ qua
  }
  return DEFAULT_PREFS;
}

/** Tùy chọn giao diện riêng từng người, lưu trong trình duyệt. */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // bỏ qua
    }
    const root = document.documentElement;
    const theme = THEMES.find((t) => t.key === prefs.theme) ?? THEMES[0];
    root.dataset.theme = theme.key;
    root.style.colorScheme = theme.dark ? 'dark' : 'light';
    root.style.setProperty('--font-scale', String(prefs.fontScale));
  }, [prefs]);

  const setTheme = useCallback((theme: string) => setPrefs((p) => ({ ...p, theme })), []);
  const setFontScale = useCallback(
    (fontScale: number) => setPrefs((p) => ({ ...p, fontScale })),
    [],
  );
  const stepFont = useCallback((direction: 1 | -1) => {
    setPrefs((p) => {
      const i = FONT_SCALES.indexOf(p.fontScale);
      const base = i < 0 ? FONT_SCALES.indexOf(1) : i;
      const next = FONT_SCALES[Math.min(FONT_SCALES.length - 1, Math.max(0, base + direction))];
      return { ...p, fontScale: next };
    });
  }, []);
  const setSidebarWidth = useCallback((width: number) => {
    const w = Math.round(Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, width)));
    setPrefs((p) => ({ ...p, sidebarWidth: w }));
  }, []);
  const toggleSidebar = useCallback(
    () => setPrefs((p) => ({ ...p, sidebarCollapsed: !p.sidebarCollapsed })),
    [],
  );
  const reset = useCallback(() => setPrefs(DEFAULT_PREFS), []);

  const value = useMemo(
    () => ({ ...prefs, setTheme, setFontScale, stepFont, setSidebarWidth, toggleSidebar, reset }),
    [prefs, setTheme, setFontScale, stepFont, setSidebarWidth, toggleSidebar, reset],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}
