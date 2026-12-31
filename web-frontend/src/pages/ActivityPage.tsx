import { useMemo } from 'react';
import { Link } from 'react-router-dom';

import { CheckCircle2, Flame, History, Trophy, Zap } from 'lucide-react';
import { useWorlds } from '../hooks/useWorlds';
import { ACHIEVEMENTS, DAILY_GOAL_XP, computeStats } from '../utils/stats';
import { progressOf } from '../utils/world';
import { recentWorlds } from '../dashboard/library';
import { resumePoint, shelf } from '../dashboard/shelf';
import EmptyState from '../common/EmptyState';
import ActivityList from '../world/ActivityList';
import AchievementBadge from '../common/AchievementBadge';
import ProgressRing from '../common/ProgressRing';

export default function ActivityPage() {
  const { worlds } = useWorlds();
  const s = useMemo(() => computeStats(worlds), [worlds]);
  const earned = ACHIEVEMENTS.filter((a) => a.test(s));
  const max = Math.max(DAILY_GOAL_XP, ...s.last7.map((d) => d.xp));
  const due = worlds.flatMap((w) =>
    w.modules
      .filter((m) => m.completed && m.mastery && Date.parse(m.mastery.reviewAt) <= Date.now())
      .map((m) => ({ world: w.id, stop: m })),
  );
  const ordered = recentWorlds(worlds);
  const recent = ordered.find(w => !shelf(w.id).archived && resumePoint(w).next);
  const current = recent && resumePoint(recent);
  const review = due.filter(d=>!shelf(d.world).archived);
  const evidence = ordered.filter(w=>w.expedition && (progressOf(w).done ||
    w.modules.some(m=>m.studyNote || m.mastery || m.discovery || m.practiceOf)));
  const scores = worlds.flatMap((w) =>
    w.modules.flatMap((m) =>
      m.mastery?.firstScore !== undefined
        ? [{ world: w.id, id: m.id, title: m.title, score: m.mastery.firstScore }]
        : [],
    ),
  );

  const stat = (Icon: typeof Zap, value: number | string, label: string, bg: string) => (
    <div className="wf-panel flex flex-col gap-2 p-4 md:p-5">
      <span className={'grid h-10 w-10 place-items-center rounded-xl ' + bg}>
        <Icon size={21} />
      </span>
      <strong className="font-display mt-1 text-3xl leading-none">{value}</strong>
      <p className="wf-muted">{label}</p>
    </div>
  );
  if (!s.entries.length && !s.completedModules && !evidence.length) {
    return (
      <>
        <h1 className="wf-title">Your progress</h1>
        <section className="wf-panel mt-6 max-w-2xl p-6">
          <h2 className="wf-heading">Take your first step</h2>
          <p className="wf-muted my-4">
            Finish a stop to see it in your history. Your first quiz score stays here when you practice again.
          </p>
          {current ? (
            <Link className="wf-primary" to={current.to}>
              Start {current.next?.title} →
            </Link>
          ) : (
            <Link className="wf-primary" to="/create">Create your first world →</Link>
          )}
        </section>
      </>
    );
  }
  return (
    <>
      <h1 className="wf-title">Your progress</h1>
      <p className="wf-muted mt-2">
        Across {s.worlds} {s.worlds === 1 ? 'world' : 'worlds'} saved in this browser
      </p>
      {review.length ? (
        <Link
          className="wf-link mt-2"
          to={'/world/' + review[0].world + '?stop=' + encodeURIComponent(review[0].stop.id)}
        >
          Review {review[0].stop.title} →
        </Link>
      ) : current ? (
        <Link className="wf-link mt-2" to={current.to}>
          Resume {current.next?.title} →
        </Link>
      ) : (
        <Link className="wf-link mt-2" to="/create">
          {worlds.length ? 'Start another world' : 'Create your first world'} →
        </Link>
      )}
      {!!evidence.length && <section className="wf-section">
        <h2 className="wf-heading">Your routes</h2>
        <ul className="wf-evidence">{evidence.map(world=>{
          const {done,total} = progressOf(world);
          const branches = world.modules.filter(m=>m.discovery || m.practiceOf);
          const stops = world.modules.filter(m=>m.studyNote || m.mastery || m.completed || m.discovery || m.practiceOf);
          return <li key={world.id}>
            <h3 className="text-lg font-semibold">{world.title}</h3>
            <p>{done} of {total} required stops complete{branches.length > 0 && ' · ' + branches.filter(m=>m.completed).length + ' of ' + branches.length + ' optional stops complete'}</p>
            <details>
              <summary>Activities and notes</summary>
              <ul>{stops.map(stop=><li key={stop.id}>
                <Link to={'/world/'+encodeURIComponent(world.id)+'?study=1&stop='+encodeURIComponent(stop.id)+(stop.studyNote?'&note=1':'')}>{stop.title}</Link>
                {stop.studyNote && ' · Saved note'}
                {stop.completed && ' · Complete'}
                {stop.mastery?.firstScore !== undefined && ' · First attempt '+stop.mastery.firstScore+'%'}
                {stop.mastery && Date.parse(stop.mastery.reviewAt) <= Date.now() && ' · Ready for review'}
              </li>)}</ul>
            </details>
          </li>;
        })}</ul>
      </section>}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stat(Zap, s.xp, 'Total XP', 'bg-brand-soft')}
        {stat(Flame, s.streak, 'Day streak', 'bg-coral-soft')}
        {stat(CheckCircle2, s.completedModules, 'Stops completed', 'bg-sage-soft')}
        {stat(Trophy, earned.length + '/' + ACHIEVEMENTS.length, 'Badges earned', 'bg-amber-soft')}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-[1.8fr_1fr]">
        <section className="wf-panel p-5 sm:p-6">
          <h2 className="text-2xl font-bold">Last seven days</h2>
          <p className="wf-muted mt-1">XP per day · Goal of {DAILY_GOAL_XP} XP</p>
          <div className="mt-4 flex items-end gap-2 sm:gap-4">
            {s.last7.map((d, i) => (
              <div key={d.day} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <span className="text-sm font-semibold">{d.xp}</span>
                <div className="flex h-24 w-full items-end rounded-lg bg-[#f1f2e9] sm:h-32">
                  <div
                    className={
                      'w-full rounded-lg ' + (d.xp >= DAILY_GOAL_XP ? 'bg-lime-deep' : 'bg-forest-600')
                    }
                    style={{ height: (d.xp / max) * 100 + '%' }}
                  />
                </div>
                <span className={'text-xs ' + (i === 6 ? 'font-bold' : 'text-ink-500')}>{d.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="flex flex-col items-center justify-center rounded-[22px] bg-forest p-5 text-center text-ivory">
          <ProgressRing
            pct={(s.levelXp / s.levelSize) * 100}
            size={108}
            stroke={10}
            color="#C7F36B"
            track="rgba(255,255,255,.12)"
          >
            <span className="font-display text-4xl font-bold">{s.level}</span>
          </ProgressRing>
          <h2 className="mt-3 text-2xl font-bold">Level {s.level}</h2>
          <p className="text-sm text-sage-soft">
            {s.levelSize - s.levelXp} XP to level {s.level + 1}
          </p>
          <p className="mt-3 rounded-full bg-forest-700 px-4 py-2 text-sm text-lime">
            {s.todayXp} XP today{s.goalPct === 100 ? ' · Goal reached' : ''}
          </p>
        </section>
      </div>
      {scores.length > 0 && (
        <section className="wf-section">
          <h2 className="wf-heading mb-2">First attempts</h2>
          <p className="wf-muted mb-4">Reviewing missed questions keeps your original score.</p>
          <ul className="wf-panel divide-y divide-forest/10 px-5">
            {scores.map((s) => (
              <li key={s.world + s.id} className="flex items-center justify-between gap-4 py-4">
                <Link
                  to={'/world/' + s.world + '?stop=' + encodeURIComponent(s.id)}
                  className="font-semibold underline"
                >
                  {s.title}
                </Link>
                <strong>{s.score}%</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
      <h2 className="wf-heading wf-section mb-4">Learning history</h2>
      {s.entries.length === 0 ? (
        <EmptyState
          icon={<History size={26} />}
          title="No activity yet"
          text="Complete your first stop to see it here."
        >
          <Link className="wf-link" to="/create">
            Create a world
          </Link>
        </EmptyState>
      ) : (
        <ActivityList entries={s.entries} />
      )}
      <h2 className="wf-heading wf-section mb-4">Achievements</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ACHIEVEMENTS.map((a) => (
          <AchievementBadge key={a.id} a={a} earned={earned.includes(a)} />
        ))}
      </div>
    </>
  );
}
