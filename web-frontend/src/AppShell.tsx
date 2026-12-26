import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Flame, History, Home, PlusCircle, Zap } from 'lucide-react';
import ByteGuide from './common/ByteGuide';
import Logo from './common/Logo';
import { useWorlds } from './hooks/useWorlds';
import { computeStats } from './utils/stats';
import { progressOf } from './utils/world';

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/library', label: 'My worlds', icon: Compass, end: true },
  { to: '/create', label: 'Create', icon: PlusCircle, end: false },
  { to: '/activity', label: 'Progress', icon: History, end: false },
];

export default function AppShell() {
  const { worlds } = useWorlds();
  const { pathname } = useLocation();
  const s = computeStats(worlds);
  const recent = [...worlds].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt)).slice(0, 4);

  return (
    <div className="flex h-full flex-col md:flex-row">
      <aside className="hidden w-60 shrink-0 flex-col bg-forest p-5 text-ivory md:flex">
        <Link to="/" className="mb-8 px-1 text-ivory"><Logo dark /></Link>
        <nav className="space-y-1.5">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${isActive ? 'bg-lime text-forest shadow-[0_3px_0_#0E2A21]' : 'text-sage hover:bg-forest-700 hover:text-ivory'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-8 min-h-0 flex-1 overflow-y-auto">
          <p className="mb-2 px-4 text-sm text-sage">Jump back in</p>
          {recent.length === 0 && <p className="px-4 text-sm text-sage/70">Your worlds will appear here.</p>}
          {recent.map((w) => (
            <Link key={w.id} to={`/world/${w.id}`} className="block rounded-2xl px-4 py-2.5 text-sm text-ivory/80 transition-colors hover:bg-forest-700 hover:text-ivory">
              <span className="block truncate font-medium">{w.title}</span>
              <span className="text-xs text-sage">{progressOf(w).pct}% complete</span>
            </Link>
          ))}
        </div>
        <ByteGuide world={recent[0]} />
        <Link to="/activity" className="mt-4 block rounded-3xl bg-forest-700 p-4 transition-colors hover:bg-forest-600">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 font-semibold"><span className="grid h-6 w-6 place-items-center rounded-lg bg-lime text-xs font-bold text-forest">{s.level}</span> Level {s.level}</span>
            <span className="flex items-center gap-1 text-amber"><Flame size={15} className={s.streak ? 'animate-flame' : ''} /> {s.streak}</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-forest-900"><motion.div className="h-full rounded-full bg-lime" initial={{ width: 0 }} animate={{ width: `${(s.levelXp / s.levelSize) * 100}%` }} /></div>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-sage"><Zap size={12} /> {s.levelXp}/{s.levelSize} XP to level {s.level + 1}</p>
        </Link>
      </aside>

      <header className="flex items-center justify-between bg-forest px-4 py-3 text-ivory md:hidden">
        <Link to="/" className="text-ivory"><Logo dark /></Link>
        <ByteGuide world={recent[0]} compact />
        <Link to="/activity" className="flex items-center gap-3 rounded-full bg-forest-700 px-3 py-1.5 text-sm font-semibold">
          <span className="flex items-center gap-1 text-amber"><Flame size={14} /> {s.streak}</span>
          <span className="flex items-center gap-1 text-lime"><Zap size={14} /> {s.xp}</span>
        </Link>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto pb-24 md:pb-0">
        <motion.div className="h-full" key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}><Outlet /></motion.div>
      </main>

      <nav className="fixed inset-x-3 bottom-3 z-30 flex rounded-3xl bg-forest p-1.5 shadow-lift md:hidden">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-xs font-semibold ${isActive ? 'bg-lime text-forest' : 'text-sage'}`}>
            <Icon size={19} /> {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

