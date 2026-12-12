import { Minus, PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react';
import { FONT_SCALES, THEMES, usePrefs } from '@/state/prefsContext';

interface Props {
  menuOpen: boolean;
  onToggleMenu(): void;
}

export function Topbar({ menuOpen, onToggleMenu }: Props) {
  const prefs = usePrefs();
  const minScale = FONT_SCALES[0];
  const maxScale = FONT_SCALES[FONT_SCALES.length - 1];

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn"
        onClick={onToggleMenu}
        aria-label={menuOpen ? 'Thu gọn menu' : 'Mở menu'}
        aria-expanded={menuOpen}
        title={menuOpen ? 'Thu gọn menu' : 'Mở menu'}
      >
        {menuOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
      </button>

      <div className="topbar__spacer" />

      <div className="font-control" role="group" aria-label="Cỡ chữ">
        <button
          type="button"
          className="icon-btn icon-btn--sm"
          onClick={() => prefs.stepFont(-1)}
          disabled={prefs.fontScale <= minScale}
          aria-label="Giảm cỡ chữ"
          title="Giảm cỡ chữ"
        >
          <Minus size={16} />
        </button>
        <button
          type="button"
          className="font-control__value"
          onClick={() => prefs.setFontScale(1)}
          title="Về cỡ chữ mặc định"
        >
          <span aria-hidden="true">Aa</span> {Math.round(prefs.fontScale * 100)}%
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--sm"
          onClick={() => prefs.stepFont(1)}
          disabled={prefs.fontScale >= maxScale}
          aria-label="Tăng cỡ chữ"
          title="Tăng cỡ chữ"
        >
          <Plus size={16} />
        </button>
      </div>

      <label className="theme-select">
        <span className="sr-only">Theme màu</span>
        <span
          className="theme-select__swatch"
          aria-hidden="true"
          style={{
            background: (THEMES.find((t) => t.key === prefs.theme) ?? THEMES[0]).preview[2],
          }}
        />
        <select value={prefs.theme} onChange={(e) => prefs.setTheme(e.target.value)}>
          {THEMES.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}
