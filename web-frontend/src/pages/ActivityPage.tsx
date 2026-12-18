import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Flame, History, Trophy, Zap } from 'lucide-react';
import { useWorlds } from '../hooks/useWorlds';
import { ACHIEVEMENTS, DAILY_GOAL_XP, computeStats } from '../utils/stats';
import EmptyState from '../components/common/EmptyState';
import ActivityList from '../components/world/ActivityList';
import AchievementBadge from '../components/common/AchievementBadge';
import ProgressRing from '../components/common/ProgressRing';
import Button from '../components/common/Button';

export default function ActivityPage() {
  const { worlds } = useWorlds();
  const s = useMemo(() => computeStats(worlds), [worlds]);
  const earned = ACHIEVEMENTS.filter((a) => a.test(s));
  const max = Math.max(DAILY_GOAL_XP, ...s.last7.map((d) => d.xp));
  const wins = s.entries.filter((e) => e.type === 'completed').slice(0, 3);

  const stat = (icon: React.ReactNode, value: string | number, label: string, cls: string) => (
    <motion.div whileHover={{ y: -4 }} className={`rounded-[28px] p-5 ${cls}`}>{icon}<p className="mt-3 font-display text-4xl font-bold leading-none">{value}</p><p className="mt-1 text-sm opacity-80">{label}</p></motion.div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-10 md:py-12">
      <h1 className="text-4xl font-bold md:text-5xl">Your progress</h1>
      <p className="mt-1 text-ink-500">Every flashcard, quiz and focus session adds up.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stat(<Zap size={22} />, s.xp, `XP · level ${s.level}`, 'bg-lime text-forest')}
        {stat(<Flame size={22} className={s.streak ? 'animate-flame' : ''} />, s.streak, s.streak === 1 ? 'day streak' : 'day streak', 'bg-coral text-forest')}
        {stat(<CheckCircle2 size={22} />, s.completedModules, 'modules completed', 'bg-forest text-ivory')}
        {stat(<Trophy size={22} />, `${earned.length}/${ACHIEVEMENTS.length}`, 'badges earned', 'bg-amber text-forest')}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-[32px] bg-white p-6 shadow-card">
          <h2 className="text-xl font-bold">This week</h2>
          <p className="text-sm text-ink-500">XP per day · daily goal {DAILY_GOAL_XP}</p>
          <div className="mt-5 flex h-40 items-end gap-3">
            {s.last7.map((d, i) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                <div className="relative flex h-32 w-full items-end overflow-hidden rounded-xl bg-ivory-deep">
                  <motion.div className={`w-full rounded-xl ${d.xp >= DAILY_GOAL_XP ? 'bg-lime' : 'bg-forest'}`} initial={{ height: 0 }} animate={{ height: `${(d.xp / max) * 100}%` }} transition={{ delay: i * 0.06, duration: 0.6 }} />
                </div>
                <span className="text-xs text-ink-500">{d.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="flex flex-col items-center justify-center rounded-[32px] bg-forest p-6 text-center text-ivory">
          <ProgressRing pct={(s.levelXp / s.levelSize) * 100} size={130} stroke={12} color="#C7F36B" track="rgba(255,255,255,.12)"><span className="font-display text-4xl font-bold">{s.level}</span></ProgressRing>
          <p className="mt-3 font-display text-xl font-bold">Level {s.level}</p>
          <p className="text-sm text-sage">{s.levelSize - s.levelXp} XP to level {s.level + 1}</p>
          <p className="mt-3 rounded-full bg-forest-700 px-3 py-1 text-xs">{s.goalPct >= 100 ? 'Daily goal reached' : `${s.todayXp}/${DAILY_GOAL_XP} XP toward today’s goal`}</p>
        </section>
      </div>

      <h2 className="mb-4 mt-12 text-2xl font-bold">Achievements</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{ACHIEVEMENTS.map((a) => <AchievementBadge key={a.id} a={a} earned={earned.includes(a)} />)}</div>

      {wins.length > 0 && (<>
        <h2 className="mb-4 mt-12 text-2xl font-bold">Recent accomplishments</h2>
        <div className="grid gap-3 sm:grid-cols-3">{wins.map((w) => (
          <div key={w.id} className="rounded-3xl bg-amber-soft p-4"><CheckCircle2 className="text-forest" size={20} /><p className="mt-2 font-display text-lg font-bold leading-tight">{w.moduleTitle}</p><p className="text-xs text-ink-500">{w.worldTitle}</p></div>
        ))}</div>
      </>)}

      <h2 className="mb-4 mt-12 text-2xl font-bold">Learning history</h2>
      {s.entries.length === 0
        ? <EmptyState icon={<History size={26} />} title="No activity yet" text="Open a module and try flashcards, a quiz or a focus session. It will show up here."><Link to="/create"><Button>Create a world</Button></Link></EmptyState>
        : <ActivityList entries={s.entries} />}
    </div>
  );
}
