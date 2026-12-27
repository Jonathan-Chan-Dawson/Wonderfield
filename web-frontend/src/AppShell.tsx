import Settings from './common/Settings';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useRef } from 'react';
import { ChartNoAxesCombined, Compass, Map, PlusCircle, Zap } from 'lucide-react';
import ByteGuide from './common/ByteGuide';
import { useWorlds } from './hooks/useWorlds';
import { computeStats } from './utils/stats';
import { recentWorlds, resumeWorld } from './dashboard/library';
import './dashboard/hub.css';

const NAV = [
  { to: '/', label: 'Home', icon: Compass },
  { to: '/?view=library', label: 'My worlds', icon: Map },
  { to: '/create', label: 'Create', icon: PlusCircle },
  { to: '/activity', label: 'Progress', icon: ChartNoAxesCombined },
];

export default function AppShell() {
  const { worlds } = useWorlds();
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
    <div className="wf-hub">
      <button className="wf-skip" onClick={() => main.current?.focus()}>Skip to content</button>
      <header className="wf-header">
        <div className="wf-wrap wf-header-inner">
          <Link className="wf-brand font-display" to="/">
            <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
              <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path fill="currentColor" d="m20 0 4.2 15.8L40 20l-15.8 4.2L20 40l-4.2-15.8L0 20l15.8-4.2z" />
              <circle cx="20" cy="20" r="3" fill="#0e2830" />
              <circle cx="31" cy="10" r="3.5" fill="currentColor" stroke="#0e2830" strokeWidth="2" />
            </svg>
            Wonderfield
          </Link>
          <nav aria-label="Main">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} aria-current={to === active ? 'page' : undefined}>
                <Icon size={18} aria-hidden />
                {label}
              </Link>
            ))}
          </nav>
          <div className="wf-guide">
            {xp > 0 && <Link to="/activity" className="wf-xp">
              <Zap size={16} fill="currentColor" aria-hidden />{xp} XP
            </Link>}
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
