export type ModuleKind = 'root' | 'region' | 'lesson' | 'project';
export type ActivityType =
  | 'flashcards'
  | 'quiz'
  | 'matching'
  | 'pomodoro'
  | 'assessment'
  | 'mastery'
  | 'completed'
  | 'created';
export type Status = 'completed' | 'current' | 'locked';

export interface Term {
  term: string;
  definition: string;
}
export interface Point {
  x: number;
  y: number;
}

export interface LearningModule {
  mastery?: { firstScore?: number; independent?: boolean; reviewAt: string };
  edited?: boolean;
  regenerated?: boolean;
  discovery?: string;
  discoveryOrigin?: 'authored' | 'provider';
  /** Exact foot of the lantern in the world's local projected coordinates. */
  beacon?: Point;
  area?: number;
  practiceOf?: string;
  studyNote?: string;
  id: string;
  title: string;
  description: string;
  objectives: string[];
  minutes: number;
  kind: ModuleKind;
  region: string;
  color: string;
  terms: Term[];
  completed: boolean;
  /** Centre of the node on the canvas. */
  position: Point;
}

export interface WorldEdge {
  id: string;
  source: string;
  target: string;
  relationship?: 'prerequisite' | 'related' | 'practice';
}

export interface HistoryEntry {
  id: string;
  moduleId: string;
  moduleTitle: string;
  type: ActivityType;
  detail: string;
  at: string;
  /** XP awarded; older saved data may not have it. */
  xp?: number;
  /** Quiz score as a percentage. */
  score?: number;
}

export interface World {
  atlas?: {version:1;size:import('./map/generation/atlas').WorldSize};
  villages?: Record<string, import('./world/interaction').VillageState>;
  event?: import('./world/events').EventState;
  scenario?: 'restoration' | 'expedition';
  story?: import('./world/story').Story;
  requests?: string[];
  undo?: import('./world/patch').Undo;
  chart?: import('./map/generation/chart').Chart;
  expedition?: import('./services/expedition').ExpeditionResult;
  id: string;
  title: string;
  prompt: string;
  createdAt: string;
  lastOpenedAt: string;
  modules: LearningModule[];
  edges: WorldEdge[];
  history: HistoryEntry[];
}
