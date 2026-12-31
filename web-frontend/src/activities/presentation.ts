import { BookOpen, Copy, GitFork, Trophy, type LucideIcon } from 'lucide-react';
import type { ExpeditionModule } from '../services/expedition';

// Keep the same vocabulary from the creation preview through the map and list.
export const activities = {
  overview: { label: 'Lesson', icon: BookOpen },
  flashcards: { label: 'Flashcards', icon: Copy },
  quiz: { label: 'Quiz', icon: Trophy },
  minimax: { label: 'Practice', icon: GitFork },
} satisfies Record<ExpeditionModule['type'], { label: string; icon: LucideIcon }>;

// Display families are views of the same validated activity and progress ID.
export function familyLabel(m: ExpeditionModule) {
  if (m.type === 'minimax' || (m.type === 'overview' && m.config.lab && m.config.lab !== 'none')) return 'Experiment';
  return m.type === 'overview' ? 'Learn' : 'Practice';
}
