// JSON-serialisable module content. AI-generated JSON can replace the mock builders after parseQuestions().
import type { LearningModule, World } from '../types';
import { shuffle } from '../utils/format';

export interface Question { prompt: string; options: string[]; answer: string; explanation: string; group: string }

export function parseQuestions(json: unknown): Question[] | null {
  const ok = Array.isArray(json) && json.length > 0 && json.every((q) => q &&
    [q.prompt, q.answer, q.explanation, q.group].every((s) => typeof s === 'string') &&
    Array.isArray(q.options) && q.options.length > 1 && q.options.every((o: unknown) => typeof o === 'string') &&
    new Set(q.options).size === q.options.length && q.options.includes(q.answer));
  return ok ? (json as Question[]) : null;
}

const WORDS = ['Algorithm', 'Protocol', 'Catalyst', 'Ledger'];
const lessons = (w: World) => w.modules.filter((m) => m.kind !== 'root');

/** Definition → term questions, so recall is tested in the opposite direction to the quiz. */
function recall(w: World, m: LearningModule, i: number, group: string): Question {
  const t = m.terms[i];
  const pool = [...new Set(lessons(w).flatMap((x) => x.terms.map((y) => y.term)))].filter((x) => x !== t.term);
  return { group, prompt: `Which term means: “${t.definition}”?`, answer: t.term,
    options: shuffle([t.term, ...[...shuffle(pool), ...WORDS.filter((x) => x !== t.term)].slice(0, 3)]),
    explanation: `${t.term}: ${t.definition}.` };
}

export const buildAssessment = (w: World, m: LearningModule): Question[] =>
  shuffle(m.terms.map((t, i) => recall(w, m, i, t.term)));

export const masteryPool = (w: World) => lessons(w).filter((m) => m.completed && m.terms.length);
export const masteryNeeded = (w: World) => Math.min(3, lessons(w).length);

/** Round-robin over completed modules so each one is represented (up to 10 questions). */
export function buildMastery(w: World): Question[] {
  const mods = shuffle(masteryPool(w)).map((m) => ({ m, order: shuffle(m.terms.map((_, i) => i)) }));
  const out: Question[] = [];
  for (let r = 0; out.length < 10 && mods.some((x) => r < x.order.length); r++)
    for (const { m, order } of mods) if (r < order.length && out.length < 10) out.push(recall(w, m, order[r], m.title));
  return out;
}

/** Flashcards and matching count once finished; quiz and assessment count only when passed. */
export const activityDone = (w: World, moduleId: string, type: string) =>
  w.history.some((h) => h.moduleId === moduleId && h.type === type && (type === 'quiz' || type === 'assessment' ? (h.score ?? 0) >= 70 : true));
