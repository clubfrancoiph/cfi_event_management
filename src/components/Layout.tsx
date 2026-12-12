import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { usePrefs } from '@/state/prefsContext';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

const MOBILE_QUERY = '(max-width: 860px)';

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = () => setMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return mobile;
}

export function Layout() {
  const prefs = usePrefs();
  const isMobile = useIsMobile();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Đóng menu trên điện thoại sau khi chuyển trang.
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    if (mobileOpen) setMobileOpen(false);
  }

  const collapsed = isMobile ? false : prefs.sidebarCollapsed;
  const open = isMobile ? mobileOpen : !collapsed;

  const onToggle = () => (isMobile ? setMobileOpen((v) => !v) : prefs.toggleSidebar());

  return (
    <div
      className="app"
      data-collapsed={collapsed || undefined}
      data-mobile={isMobile || undefined}
      data-mobile-open={(isMobile && mobileOpen) || undefined}
      style={{ ['--sidebar-w' as string]: `${prefs.sidebarWidth}px` }}
    >
      <a className="skip-link" href="#noi-dung">
        Bỏ qua menu
      </a>
      <Sidebar collapsed={collapsed} resizable={!isMobile && !collapsed} />
      {isMobile && mobileOpen && (
        <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />
      )}
      <div className="main">
        <Topbar menuOpen={open} onToggleMenu={onToggle} />
        <main id="noi-dung" className="content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
