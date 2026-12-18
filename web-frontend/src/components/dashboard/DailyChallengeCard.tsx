import { Link } from 'react-router-dom';
import { Check, Target } from 'lucide-react';
import type { Stats } from '../../utils/stats';
import { DAILY_GOAL_XP } from '../../utils/stats';
import ProgressBar from '../common/ProgressBar';

export function dailyChallenge(s: Stats) {
  const day = Math.floor(Date.now() / 86400000) % 3;
  if (day === 0) return { title: `Earn ${DAILY_GOAL_XP} XP today`, hint: 'Any activity counts: flashcards, quizzes, matching or focus time.', progress: s.todayXp, target: DAILY_GOAL_XP };
  if (day === 1) return { title: 'Pass a quiz today', hint: 'Score 70% or higher on any module quiz.', progress: s.todayQuizzes, target: 1 };
  return { title: 'Complete 2 modules today', hint: 'Finish a module with a quiz or mark it done.', progress: s.todayCompleted, target: 2 };
}

export default function DailyChallengeCard({ stats, worldId }: { stats: Stats; worldId?: string }) {
  const c = dailyChallenge(stats);
  const done = c.progress >= c.target;
  const pct = Math.min(100, (c.progress / c.target) * 100);
  return (
    <div className="relative overflow-hidden rounded-[32px] bg-coral p-6 text-forest shadow-card">
      <span className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-forest/10" />
      <div className="relative">
        <p className="flex items-center gap-2 text-sm font-semibold"><span className="grid h-8 w-8 place-items-center rounded-xl bg-forest text-lime">{done ? <Check size={16} /> : <Target size={16} />}</span> Daily challenge</p>
        <h3 className="mt-3 font-display text-2xl font-bold leading-tight">{done ? 'Challenge complete!' : c.title}</h3>
        <p className="mt-1 text-sm opacity-80">{done ? `${c.title} — nicely done. A new challenge arrives tomorrow.` : c.hint}</p>
        <div className="mt-4"><ProgressBar pct={pct} className="!bg-forest/20" /></div>
        <div className="mt-2 flex items-center justify-between text-sm font-semibold">
          <span>{Math.min(c.progress, c.target)} / {c.target}</span>
          {worldId && !done && <Link to={`/world/${worldId}?continue=1`} className="rounded-xl bg-forest px-3 py-1.5 text-ivory hover:bg-forest-700">Go</Link>}
        </div>
      </div>
    </div>
  );
}
