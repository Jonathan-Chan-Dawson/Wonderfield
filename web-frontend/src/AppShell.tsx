import Settings from './common/Settings';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChartSpline, House, Orbit, PanelLeft, PanelLeftClose, PanelLeftOpen, WandSparkles, Zap } from 'lucide-react';
import ByteGuide from './common/ByteGuide';
import { usePreferences } from './hooks/usePreferences';
import { useWorlds } from './hooks/useWorlds';
import { computeStats } from './utils/stats';
import { recentWorlds, resumeWorld } from './dashboard/library';
import './dashboard/hub.css';
import './dashboard/navigationLayout.css';

const NAV = [
  { to: '/', label: 'Home', icon: House },
  { to: '/?view=library', label: 'My worlds', icon: Orbit },
  { to: '/create', label: 'Create', icon: WandSparkles },
  { to: '/activity', label: 'Progress', icon: ChartSpline },
];

const layoutKey = 'wonderfield-navigation-layout';

const collapsedKey = 'wonderfield-sidebar-collapsed';

function readPreference(key: string, value: string) {
  try {
    return localStorage.getItem(key) === value;
  } catch {
    return false;
  }
}

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The layout still works for this visit when browser storage is blocked.
  }
}

export default function AppShell() {
  const { worlds } = useWorlds();
  const { mapTheme } = usePreferences();
  const [sidebar, setSidebar] = useState(() => readPreference(layoutKey, 'sidebar'));
  const [collapsed, setCollapsed] = useState(() => readPreference(collapsedKey, 'true'));
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  function switchLayout() {
    setSidebar(!sidebar);
    savePreference(layoutKey, sidebar ? 'top' : 'sidebar');
  }

  function toggleSidebar() {
    setCollapsed(!collapsed);
    savePreference(collapsedKey, String(!collapsed));
  }

  const { pathname, search } = useLocation();
  const { xp } = useMemo(() => computeStats(worlds), [worlds]);
  const recent = useMemo(() => resumeWorld(recentWorlds(worlds)), [worlds]);
  const main = useRef<HTMLElement>(null);
  const active = pathname === '/library' || pathname === '/' && new URLSearchParams(search).get('view') === 'library'
    ? '/?view=library' : pathname;
  const previous = useRef(active);
  useEffect(() => {
    const title = document.title;
    document.title = NAV.find(({ to }) => to === active)?.label + ' · Wonderfield';
    if (previous.current !== active) {
      main.current?.scrollTo({ top: 0 });
      main.current?.focus({ preventScroll: true });
      previous.current = active;
    }
    return () => { document.title = title; };
  }, [active]);
  return (
    <div className="wf-hub" data-map-theme={mapTheme} data-navigation={sidebar ? 'sidebar' : 'top'} data-collapsed={collapsed}>
      <button className="wf-skip" onClick={() => main.current?.focus()}>Skip to content</button>
      <header className="wf-header" role="banner">
        <div className="wf-wrap wf-header-inner">
          <Link className="wf-brand font-display" aria-label="Wonderfield" to="/">
            <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
              <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path fill="currentColor" d="m20 0 4.2 15.8L40 20l-15.8 4.2L20 40l-4.2-15.8L0 20l15.8-4.2z" />
              <circle cx="20" cy="20" r="3" fill="var(--night)" />
              <circle cx="31" cy="10" r="3.5" fill="currentColor" stroke="var(--night)" strokeWidth="2" />
            </svg>
            <span>Wonderfield</span>
          </Link>
          <nav aria-label="Main">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} aria-label={label} aria-current={to === active ? 'page' : undefined}>
                <Icon size={20} strokeWidth={1.8} aria-hidden />
                <span>{label}</span>
              </Link>
            ))}
            {sidebar && (
              <button type="button" className="wf-sidebar-toggle" aria-expanded={!collapsed}
                aria-label={toggleLabel} title={toggleLabel} onClick={toggleSidebar}>
                <ToggleIcon size={20} aria-hidden />
                <span>{toggleLabel}</span>
              </button>
            )}
          </nav>
          <div className="wf-guide">
            {xp > 0 && <Link to="/activity" className="wf-xp">
              <Zap size={16} fill="currentColor" aria-hidden />{xp} XP
            </Link>}
            <button type="button" className="wf-layout-toggle" aria-pressed={sidebar}
              title={sidebar ? 'Switch to top header' : 'Switch to left sidebar'} onClick={switchLayout}>
              <PanelLeft size={18} aria-hidden />
              Layout
            </button>
            <Settings />
            <ByteGuide world={recent} />
          </div>
        </div>
      </header>
      <main ref={main} tabIndex={-1}>
        <div className="wf-wrap wf-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
