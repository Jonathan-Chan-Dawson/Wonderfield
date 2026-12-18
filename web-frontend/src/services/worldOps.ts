// Pure functions that take a world and return an updated copy.
import type { ActivityType, LearningModule, World, WorldEdge } from '../types';
import { uid } from '../utils/format';
import { makeModule, placeNear } from './generator';
import { XP } from '../utils/stats';

export const logHistory = (w: World, m: LearningModule, type: ActivityType, detail: string, extra: { xp?: number; score?: number } = {}): World => ({
  ...w, history: [{ id: uid('h'), moduleId: m.id, moduleTitle: m.title, type, detail, at: new Date().toISOString(), ...extra }, ...w.history],
});

export const patchModule = (w: World, id: string, patch: Partial<LearningModule>): World => ({
  ...w, modules: w.modules.map((m) => (m.id === id ? { ...m, ...patch } : m)),
});

export function setCompleted(w: World, id: string, completed: boolean): World {
  const m = w.modules.find((x) => x.id === id);
  const next = patchModule(w, id, { completed });
  return m && completed ? logHistory(next, m, 'completed', 'Marked as complete', { xp: XP.completed }) : next;
}

/** Removes a module and reconnects its children to its parents so nothing is orphaned. */
export function deleteModule(w: World, id: string): World {
  const parents = w.edges.filter((e) => e.target === id).map((e) => e.source);
  const children = w.edges.filter((e) => e.source === id).map((e) => e.target);
  const kept = w.edges.filter((e) => e.source !== id && e.target !== id);
  const bridged: WorldEdge[] = parents.flatMap((p) => children.map((c) => ({ id: uid('e'), source: p, target: c })));
  return { ...w, modules: w.modules.filter((m) => m.id !== id), edges: [...kept, ...bridged] };
}

export function addConnectedModule(w: World, parent: LearningModule, title: string, description: string): { world: World; module: LearningModule } {
  const existing = w.edges.filter((e) => e.source === parent.id).length;
  const [position] = placeNear(parent, existing, 1, w.modules.map((m) => m.position));
  const module = makeModule({
    title, kind: parent.kind === 'root' ? 'region' : 'lesson', region: parent.kind === 'root' ? title : parent.region,
    color: parent.color, position, description: description || `A custom module about ${title}.`,
  });
  return { world: { ...w, modules: [...w.modules, module], edges: [...w.edges, { id: uid('e'), source: parent.id, target: module.id }] }, module };
}

export const addModules = (w: World, modules: LearningModule[], edges: WorldEdge[]): World => ({
  ...w, modules: [...w.modules, ...modules], edges: [...w.edges, ...edges],
});
