// Builds flashcards, quizzes and matching rounds from a module's terms.
import type { LearningModule, World } from '../types';
import { shuffle } from '../utils/format';

export interface QuizQuestion { prompt: string; options: string[]; answer: string; explanation: string }

const FILLER = ['A way of formatting printed documents', 'A hardware part inside a computer', 'A type of financial report', 'A rule for writing formal letters'];

export function buildQuiz(world: World, module: LearningModule): QuizQuestion[] {
  const pool = world.modules.filter((m) => m.id !== module.id).flatMap((m) => m.terms.map((t) => t.definition));
  return shuffle(module.terms).map((t) => {
    const own = module.terms.filter((x) => x.term !== t.term).map((x) => x.definition);
    const distractors = shuffle([...new Set([...pool, ...own])].filter((d) => d !== t.definition));
    const options = shuffle([t.definition, ...[...distractors, ...FILLER].slice(0, 3)]);
    return { prompt: `Which statement best describes “${t.term}”?`, options, answer: t.definition, explanation: `${t.term} means: ${t.definition}.` };
  });
}
