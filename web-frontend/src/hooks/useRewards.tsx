import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PartyPopper, Unlock } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { layout } from '../map/ui/layout';
import { useWorlds } from './useWorlds';
import { ACHIEVEMENTS, computeStats, type Achievement } from '../utils/stats';
import { uid } from '../utils/format';
import Confetti from '../common/Confetti';
import { BadgeIcon } from '../common/AchievementBadge';
import Button from '../common/Button';

export interface Celebration { title: string; subtitle: string; xp?: number; unlocked?: string[]; badge?: Achievement }
interface Toast { id: string; xp: number; label: string }
interface Api { awardXp: (xp: number, label: string) => void; celebrate: (c: Celebration) => void }

const Ctx = createContext<Api | null>(null);
const SEEN_KEY = 'wonderfield.seen.v1';

export function RewardsProvider({ children }: { children: ReactNode }) {
  const { worlds } = useWorlds();
  const { pathname } = useLocation();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [queue, setQueue] = useState<Celebration[]>([]);
  const checked = useRef(false);

  const awardXp = useCallback((xp: number, label: string) => {
    const t = { id: uid('t'), xp, label };
    setToasts((p) => [...p, t]);
    setTimeout(() => setToasts((p) => p.filter((x) => x.id !== t.id)), 2800);
  }, []);
  const celebrate = useCallback((c: Celebration) => setQueue((q) => [...q, c]), []);

  // Unlock achievements. On first run with existing data, mark what is already earned as seen.
  useEffect(() => {
    // Opening the comparison fixture is not a learner achievement.
    if (layout) return;
    const earned = ACHIEVEMENTS.filter((a) => a.test(computeStats(worlds)));
    let seen: string[] | null = null;
    try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) ?? 'null'); } catch { /* ignore */ }
    const ids = earned.map((a) => a.id);
    if (!Array.isArray(seen)) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(ids)); } catch { /* private browsing */ } checked.current = true; return; }
    const fresh = earned.filter((a) => !seen!.includes(a.id));
    if (fresh.length) {
      try { localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...seen, ...ids])])); } catch { return; }
      // Keep the first accepted study activity usable while recording badges in Progress.
      if (worlds.some(w => pathname === '/world/' + w.id)) return;
      setQueue((q) => [...q, ...fresh.map((badge) => ({ title: `Badge unlocked: ${badge.title}`, subtitle: badge.description, badge }))]);
    }
  }, [worlds, pathname]);

  const current = queue[0];
  const value = useMemo(() => ({ awardXp, celebrate }), [awardXp, celebrate]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex flex-col items-center gap-2 md:bottom-8" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ y: 24, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -10, opacity: 0 }}
              className="flex items-center gap-3 rounded-full bg-forest py-2 pl-2 pr-5 text-ivory shadow-lift">
              <span className="grid h-8 min-w-8 place-items-center rounded-full bg-lime px-2 text-sm font-bold text-forest">+{t.xp}</span>
              <span className="text-sm font-medium">XP · {t.label}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {current && (
          <motion.div key={current.title} className="fixed inset-0 z-[95] grid place-items-center bg-forest-900/70 p-5 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label={current.title}>
            <motion.div initial={{ scale: 0.8, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', damping: 14 }}
              className="relative w-full max-w-sm overflow-hidden rounded-[32px] bg-ivory p-8 text-center shadow-lift">
              <Confetti />
              <div className="relative">
                <div className="mx-auto mb-4 grid place-items-center">
                  {current.badge ? <BadgeIcon a={current.badge} size={92} /> : <span className="grid h-20 w-20 place-items-center rounded-[34%] bg-lime text-forest shadow-pop"><PartyPopper size={38} /></span>}
                </div>
                <h2 className="text-2xl font-bold">{current.title}</h2>
                <p className="mt-1 text-ink-500">{current.subtitle}</p>
                {current.xp ? <p className="mx-auto mt-4 w-fit rounded-full bg-lime px-4 py-1.5 text-sm font-bold text-forest">+{current.xp} XP</p> : null}
                {current.unlocked?.length ? (
                  <div className="mt-5 rounded-2xl bg-forest p-4 text-left text-ivory">
                    <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-lime"><Unlock size={15} /> Newly unlocked</p>
                    <ul className="space-y-1 text-sm">{current.unlocked.slice(0, 4).map((u) => <li key={u}>{u}</li>)}</ul>
                  </div>
                ) : null}
                <Button className="mt-6 w-full" size="lg" onClick={() => setQueue((q) => q.slice(1))}>{queue.length > 1 ? 'Next' : 'Keep exploring'}</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}

export function useRewards() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useRewards must be used inside <RewardsProvider>');
  return c;
}
