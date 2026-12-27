import Settings from './common/Settings';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { ChartNoAxesCombined, Home, PlusCircle, Zap } from 'lucide-react';
import ByteGuide from './common/ByteGuide';
import Logo from './common/Logo';
import { useWorlds } from './hooks/useWorlds';
import { computeStats } from './utils/stats';
import './dashboard/hub.css';

const NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/create', label: 'Create world', icon: PlusCircle },
  { to: '/activity', label: 'Progress', icon: ChartNoAxesCombined },
];

export default function AppShell() {
  const { worlds } = useWorlds();
  const { pathname } = useLocation();
  const { xp } = computeStats(worlds);
  const recent = [...worlds].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt))[0];
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    main.current?.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="wf-hub">
      <header className="wf-header">
        <div className="wf-wrap wf-header-inner">
          <Link to="/">
            <Logo />
          </Link>
          <nav aria-label="Main">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end>
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="wf-guide">
            <Link to="/activity" className="wf-xp">
              <Zap size={16} fill="#f2c66d" />
              {xp} XP
            </Link>
            <Settings />
            <ByteGuide world={recent} />
          </div>
        </div>
      </header>
      <main ref={main}>
        <div className="wf-wrap wf-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
