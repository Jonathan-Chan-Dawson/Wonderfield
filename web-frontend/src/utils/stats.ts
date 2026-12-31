// XP, level, streak and achievements are all derived from saved history, so
// there is no separate score to get out of sync.
import type { ActivityType, HistoryEntry, World } from '../types';
import { progressOf } from './world';

export const DAILY_GOAL_XP = 50;
export const XP_PER_LEVEL = 120;
export const XP = { completed: 30, pomodoro: 25, created: 10 } as const;
const LEGACY_XP: Record<ActivityType, number> = {
  flashcards: 15,
  quiz: 25,
  matching: 20,
  pomodoro: 25,
  assessment: 25,
  mastery: 40,
  completed: 30,
  created: 10,
};

export const dayKey = (d: string | Date) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
export const xpOf = (h: HistoryEntry) => h.xp ?? LEGACY_XP[h.type];

export type Entry = HistoryEntry & { worldId: string; worldTitle: string };

export interface Stats {
  xp: number;
  level: number;
  levelXp: number;
  levelSize: number;
  streak: number;
  todayXp: number;
  goalPct: number;
  todayQuizzes: number;
  todayCompleted: number;
  completedModules: number;
  worlds: number;
  finishedWorlds: number;
  perfectQuiz: boolean;
  focusSessions: number;
  last7: { day: string; label: string; xp: number }[];
  entries: Entry[];
}

export function computeStats(worlds: World[]): Stats {
  const entries: Entry[] = worlds
    .flatMap((w) => w.history.map((h) => ({ ...h, worldId: w.id, worldTitle: w.title })))
    .sort((a, b) => b.at.localeCompare(a.at));
  // A study quiz logs one scored completion. Match keys within their world since other
  // worlds may use the same key for a different activity, including a scored practice.
  const quizzes = worlds.flatMap((world) => {
    const modules = world.expedition?.expedition?.modules;
    const keys = new Set(
      Array.isArray(modules) ? modules.filter((m) => m?.type === 'quiz').map((m) => m.key) : [],
    );
    return world.history.filter(
      (h) => h.type === 'quiz' || (h.type === 'completed' && h.score !== undefined && keys.has(h.moduleId)),
    );
  });
  const xp = entries.reduce((s, e) => s + xpOf(e), 0);
  const today = dayKey(new Date());
  const active = new Set(entries.filter((e) => e.type !== 'created').map((e) => dayKey(e.at)));

  let streak = 0;
  const cursor = new Date();
  if (!active.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (active.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const todays = entries.filter((e) => dayKey(e.at) === today);
  const todayXp = todays.reduce((s, e) => s + xpOf(e), 0);
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = dayKey(d);
    return {
      day: k,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      xp: entries.filter((e) => dayKey(e.at) === k).reduce((s, e) => s + xpOf(e), 0),
    };
  });
  const levelSize = XP_PER_LEVEL;
  return {
    xp,
    level: Math.floor(xp / levelSize) + 1,
    levelXp: xp % levelSize,
    levelSize,
    streak,
    todayXp,
    goalPct: Math.min(100, Math.round((todayXp / DAILY_GOAL_XP) * 100)),
    todayQuizzes: quizzes.filter((e) => dayKey(e.at) === today && (e.score ?? 0) >= 70).length,
    todayCompleted: todays.filter((e) => e.type === 'completed').length,
    completedModules: worlds.reduce((s, w) => s + progressOf(w).done, 0),
    worlds: worlds.length,
    finishedWorlds: worlds.filter((w) => progressOf(w).total > 0 && progressOf(w).pct === 100).length,
    perfectQuiz: quizzes.some((e) => e.score === 100),
    focusSessions: entries.filter((e) => e.type === 'pomodoro').length,
    last7,
    entries,
  };
}

export type Tone = 'lime' | 'coral' | 'amber' | 'sage';
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  tone: Tone;
  test: (s: Stats) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'cartographer',
    title: 'Cartographer',
    description: 'Create your first learning world',
    icon: 'map',
    tone: 'sage',
    test: (s) => s.worlds >= 1,
  },
  {
    id: 'first-spark',
    title: 'First Spark',
    description: 'Complete your first module',
    icon: 'sparkles',
    tone: 'lime',
    test: (s) => s.completedModules >= 1,
  },
  {
    id: 'trailblazer',
    title: 'Trailblazer',
    description: 'Complete 5 modules',
    icon: 'flag',
    tone: 'coral',
    test: (s) => s.completedModules >= 5,
  },
  {
    id: 'sharp-mind',
    title: 'Sharp Mind',
    description: 'Score 100% on a quiz',
    icon: 'brain',
    tone: 'amber',
    test: (s) => s.perfectQuiz,
  },
  {
    id: 'deep-focus',
    title: 'Deep Focus',
    description: 'Finish a 25-minute focus session',
    icon: 'timer',
    tone: 'sage',
    test: (s) => s.focusSessions >= 1,
  },
  {
    id: 'on-a-roll',
    title: 'On a Roll',
    description: 'Learn three days in a row',
    icon: 'flame',
    tone: 'coral',
    test: (s) => s.streak >= 3,
  },
  {
    id: 'rising-star',
    title: 'Rising Star',
    description: 'Reach level 3',
    icon: 'star',
    tone: 'amber',
    test: (s) => s.level >= 3,
  },
  {
    id: 'world-master',
    title: 'World Master',
    description: 'Complete every module in a world',
    icon: 'trophy',
    tone: 'lime',
    test: (s) => s.finishedWorlds >= 1,
  },
];
