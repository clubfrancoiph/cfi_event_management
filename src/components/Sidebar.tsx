import {
  CalendarDays,
  CalendarRange,
  LayoutDashboard,
  ListChecks,
  Palette,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useMemo, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { NavLink } from 'react-router-dom';
import { swatch } from '@/lib/constants';
import { formatShortDate, today } from '@/lib/date';
import { useData } from '@/state/dataContext';
import { SIDEBAR_MAX, SIDEBAR_MIN, usePrefs } from '@/state/prefsContext';
import { sortEvents } from '@/state/selectors';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV: NavItem[] = [
  { to: '/', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/su-kien', label: 'Sự kiện', icon: CalendarRange },
  { to: '/cong-viec', label: 'Công việc', icon: ListChecks },
  { to: '/lich-nam', label: 'Lịch năm', icon: CalendarDays },
  { to: '/cac-ban', label: 'Các ban', icon: Users },
];

interface Props {
  collapsed: boolean;
  resizable: boolean;
}

export function Sidebar({ collapsed, resizable }: Props) {
  const { events, mode } = useData();
  const prefs = usePrefs();
  const dragStart = useRef<{ x: number; width: number } | null>(null);

  const upcoming = useMemo(() => {
    const t = today();
    return sortEvents(events)
      .filter((e) => e.end_date >= t && e.status !== 'cancelled')
      .slice(0, 5);
  }, [events]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStart.current = { x: e.clientX, width: prefs.sidebarWidth };
    e.currentTarget.setPointerCapture(e.pointerId);
    document.body.classList.add('is-resizing');
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    prefs.setSidebarWidth(dragStart.current.width + e.clientX - dragStart.current.x);
  };
  const onPointerUp = () => {
    dragStart.current = null;
    document.body.classList.remove('is-resizing');
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') prefs.setSidebarWidth(prefs.sidebarWidth - 16);
    if (e.key === 'ArrowRight') prefs.setSidebarWidth(prefs.sidebarWidth + 16);
  };

  return (
    <aside className="sidebar" aria-label="Menu chính">
      <div className="brand">
        <span className="brand__flag" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {!collapsed && (
          <span className="brand__text">
            <strong>Sổ tay CFI</strong>
            <span>CLB Tiếng Pháp Bách khoa</span>
          </span>
        )}
      </div>

      <nav className="nav">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className="nav__link"
            title={collapsed ? item.label : undefined}
          >
            <item.icon size={18} strokeWidth={1.8} aria-hidden="true" />
            <span className="nav__label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {!collapsed && upcoming.length > 0 && (
        <div className="sidebar__section">
          <p className="sidebar__heading">Sắp diễn ra</p>
          <ul className="sidebar__events">
            {upcoming.map((e) => (
              <li key={e.id}>
                <NavLink to={`/su-kien/${e.id}`} className="sidebar__event">
                  <span className="dot" style={{ background: swatch(e.color).solid }} />
                  <span className="sidebar__event-name">{e.name}</span>
                  <span className="sidebar__event-date">{formatShortDate(e.start_date)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="sidebar__footer">
        <NavLink to="/giao-dien" className="nav__link" title={collapsed ? 'Giao diện' : undefined}>
          <Palette size={18} strokeWidth={1.8} aria-hidden="true" />
          <span className="nav__label">Giao diện</span>
        </NavLink>
        {!collapsed && (
          <p className="sidebar__mode">
            {mode === 'supabase' ? 'Đang đồng bộ với Supabase' : 'Chế độ demo, lưu trên máy này'}
          </p>
        )}
      </div>

      {resizable && (
        <div
          className="sidebar__resizer"
          role="separator"
          aria-orientation="vertical"
          aria-label="Kéo để đổi độ rộng menu"
          aria-valuemin={SIDEBAR_MIN}
          aria-valuemax={SIDEBAR_MAX}
          aria-valuenow={prefs.sidebarWidth}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          onDoubleClick={() => prefs.setSidebarWidth(248)}
        />
      )}
    </aside>
  );
}
