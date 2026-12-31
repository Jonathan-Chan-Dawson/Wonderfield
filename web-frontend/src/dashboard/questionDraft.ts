// Transient across route changes. Never put a personal prompt in persistent settings.
import type { WorldSize } from '../map/generation/atlas';
import type { Move } from '../common/Thinking';

export const questionDraft: {
  text: string; cursor: number; size: WorldSize; single: boolean; study: boolean;
  move?: Move; comparison: string; source?: 'catalog' | 'sample' | 'ai';
} = { text: '', cursor: 0, size: 'small', single: false, study: false, comparison: '' };
