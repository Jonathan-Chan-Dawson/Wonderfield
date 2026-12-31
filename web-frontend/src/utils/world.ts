import type { LearningModule, Status, World } from '../types';

export const prereqsOf = (w: World, m: LearningModule) =>
  w.edges
    // Unlabelled edges in existing worlds were always prerequisites.
    .filter((e) => e.target === m.id && (!e.relationship || e.relationship === 'prerequisite'))
    .map((e) => w.modules.find((x) => x.id === e.source))
    .filter((x): x is LearningModule => !!x);

export const childrenOf = (w: World, m: LearningModule) =>
  w.edges
    .filter((e) => e.source === m.id)
    .map((e) => w.modules.find((x) => x.id === e.target))
    .filter((x): x is LearningModule => !!x);

export function statusOf(w: World, m: LearningModule): Status {
  if (m.kind === 'root' || m.completed) return 'completed';
  return prereqsOf(w, m).every((p) => p.kind === 'root' || p.completed) ? 'current' : 'locked';
}

export function progressOf(w: World) {
  // Optional questions and their recall decks never reopen a finished course.
  const mods = w.modules.filter((m) => m.kind !== 'root' && !m.discovery && !m.practiceOf);
  const done = mods.filter((m) => m.completed).length;
  return { done, total: mods.length, pct: mods.length ? Math.round((done / mods.length) * 100) : 0 };
}

/** First available module, following creation order so the path stays natural. */
export const nextModule = (w: World) =>
  w.modules.find((m) => m.kind !== 'root' && statusOf(w, m) === 'current');
