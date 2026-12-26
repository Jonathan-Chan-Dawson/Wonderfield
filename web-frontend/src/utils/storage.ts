import type { World } from '../types';

const KEY = 'wonderfield.worlds.v1';

// Worlds saved by the first release used a different palette; map them forward.
const LEGACY: Record<string, string> = {
  '#6C4DF6': '#C7F36B', '#2EC4A6': '#FF795D', '#F5A524': '#F2C66D',
  '#F2677A': '#A8B9A0', '#4DA3FF': '#7FD6C2', '#B565F0': '#FF9E80',
};
const migrate = (w: World): World => ({ ...w, modules: w.modules.map((m) => ({ ...m, color: LEGACY[m.color] ?? m.color })) });

interface Snapshot {
  worlds: World[];
  // Only a missing key is empty. Undefined means we have no safe write baseline.
  raw: string | null | undefined;
  error: 'load' | 'save' | 'conflict' | null;
}

const isText = (value: unknown) => typeof value === 'string';

// Reject the whole collection on a bad entry. Saving a filtered subset would
// silently remove worlds that a newer or repaired client might still read.
function isWorld(w: World): boolean {
  return !!w && [w.id, w.title, w.prompt, w.createdAt, w.lastOpenedAt].every(isText)
    && Array.isArray(w.modules) && w.modules.every((m) => m
      && [m.id, m.title, m.description, m.region, m.color].every(isText)
      && (m.studyNote === undefined || isText(m.studyNote))
      && ['root', 'region', 'lesson', 'project'].includes(m.kind)
      && Number.isFinite(m.minutes) && typeof m.completed === 'boolean'
      && Number.isFinite(m.position?.x) && Number.isFinite(m.position?.y)
      && Array.isArray(m.objectives) && m.objectives.every(isText)
      && Array.isArray(m.terms) && m.terms.every((t) => t && isText(t.term) && isText(t.definition)))
    && Array.isArray(w.edges) && w.edges.every((e) => e && [e.id, e.source, e.target].every(isText))
    && Array.isArray(w.history) && w.history.every((h) => h
      && [h.id, h.moduleId, h.moduleTitle, h.detail, h.at].every(isText)
      && ['flashcards', 'quiz', 'matching', 'pomodoro', 'assessment', 'mastery', 'completed', 'created'].includes(h.type)
      && (h.xp === undefined || Number.isFinite(h.xp)) && (h.score === undefined || Number.isFinite(h.score)));
}

export function loadWorlds(): Snapshot {
  try {
    const raw = localStorage.getItem(KEY);
    const worlds: unknown = raw === null ? [] : JSON.parse(raw);
    if (Array.isArray(worlds) && worlds.every(isWorld)) {
      return { worlds: worlds.map(migrate), raw, error: null };
    }
  } catch {
    // Storage access itself can throw, even before parsing.
  }
  return { worlds: [], raw: undefined, error: 'load' };
}

export function saveWorlds(worlds: World[], previous: Snapshot): Snapshot {
  // Updates replace the array. Mounting (including Strict Mode) is read-only.
  if (worlds === previous.worlds || previous.raw === undefined) return previous;
  try {
    const raw = JSON.stringify(worlds);
    if (localStorage.getItem(KEY) !== previous.raw) {
      return { worlds, raw: undefined, error: 'conflict' };
    }
    localStorage.setItem(KEY, raw);
    return { worlds, raw, error: null };
  } catch {
    // Retry against the last persisted value on the next edit.
    return { worlds, raw: previous.raw, error: 'save' };
  }
}
