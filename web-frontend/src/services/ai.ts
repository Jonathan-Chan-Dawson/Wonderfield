// Vite owns learner progress. Map validated API content into the web World type here.
// Preserve existing module IDs when refining a branch so completed activities stay linked.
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
