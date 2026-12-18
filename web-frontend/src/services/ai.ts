// The single seam between the UI and "AI". Today every method is served by the
// local mock in ./generator.ts. To use a real backend, implement this interface
// with fetch() calls and export it as `ai` below — no UI code needs to change.
import type { LearningModule, World, WorldEdge } from '../types';
import * as mock from './generator';

export interface AiService {
  generateWorld(prompt: string): Promise<World>;
  expandTopic(world: World, parent: LearningModule): Promise<{ modules: LearningModule[]; edges: WorldEdge[] }>;
  regenerateModule(module: LearningModule, instruction: string): Promise<Partial<LearningModule>>;
}

export const ai: AiService = {
  generateWorld: mock.generateWorld,
  expandTopic: mock.expandTopic,
  regenerateModule: mock.regenerateModule,
};
