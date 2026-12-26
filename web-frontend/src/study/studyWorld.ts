import type { Point, World, WorldEdge } from '../types';
import type { Expedition, ExpeditionResult } from '../services/expedition';
import { setCompleted } from '../services/worldOps';
import { statusOf } from '../utils/world';
import { uid } from '../utils/format';

export const sourceLabel = (origin: string) => origin === 'reviewed' ? 'Reviewed catalog' : origin === 'provider' ? 'AI generated' : 'API · source unspecified';

function mapPosition(index: number, count: number): Point {
  if (index === 0) return { x: 0, y: 0 };
  const columns = Math.min(4, Math.ceil(Math.sqrt(count - 1)));
  const row = Math.floor((index - 1) / columns);
  const column = (index - 1) % columns;
  const rowSize = Math.min(columns, count - 1 - row * columns);
  return {
    x: (column - (rowSize - 1) / 2) * 192 + (row % 2 === 0 ? 30 : -30),
    y: (row + 1) * 156,
  };
}

function mapEdges(expedition: Expedition, oldEdges: WorldEdge[] = []): WorldEdge[] {
  const usedIds = new Set<string>();
  return expedition.connections.map((connection, index) => {
    const { source, target, relationship } = connection;
    const previous = oldEdges.find(edge => edge.source === source && edge.target === target
      && (edge.relationship ?? 'prerequisite') === relationship && !usedIds.has(edge.id));
    const id = previous?.id ?? 'study-edge-' + index;
    usedIds.add(id);
    return { ...connection, id };
  });
}

export function restoreStudyMap(world: World, expedition: Expedition): World {
  // Old study worlds stored a placeholder strip and only prerequisite edges.
  // Positions changed by a learner take precedence over the default layout.
  const oldLayout = world.modules.length === expedition.modules.length && world.modules.every((module, index) =>
    module.id === expedition.modules[index].key && module.position.x === index * 240 && module.position.y === index % 2 * 80,
  );
  const moduleIds = new Set(world.modules.map(module => module.id));
  const edges = mapEdges(expedition, world.edges).filter(edge => moduleIds.has(edge.source) && moduleIds.has(edge.target));
  return {
    ...world,
    modules: oldLayout ? world.modules.map((module, index) => ({ ...module, position: mapPosition(index, world.modules.length) })) : world.modules,
    edges,
  };
}

export function completeStudyModule(world: World, id: string): World {
  const module = world.modules.find(item => item.id === id);
  if (!module || statusOf(world, module) !== 'current') return world;
  const completed = setCompleted(world, id, true);
  return { ...completed, lastOpenedAt: completed.history[0].at };
}

export function makeWorld(result: ExpeditionResult, prompt: string): World {
  const { expedition } = result;
  const now = new Date().toISOString();
  const id = uid('study');
  // The world scopes the source keys. Keep original wire data for replay and validation.
  return {
    id, title: expedition.title, prompt, expedition: result, createdAt: now, lastOpenedAt: now,
    modules: expedition.modules.map((module, index) => ({
      id: module.key, title: module.title, description: expedition.description, objectives: [expedition.objective],
      minutes: 3, kind: module.type === 'minimax' ? 'project' : 'lesson', region: expedition.title, color: '#7FD6C2', terms: [],
      completed: false, position: mapPosition(index, expedition.modules.length),
    })),
    edges: mapEdges(expedition),
    history: [],
  };
}

/** Update the display title in both local representations. Keep IDs, learning data and XP stable. */
export function editStop(world: World, id: string, title: string, note: string): World {
  const clean = title.trim();
  if (!clean || clean.length > 80 || note.length > 600 || !world.expedition ||
      !world.expedition.expedition.modules.some(m=>m.key===id)) return world;
  const payload = world.expedition.expedition;
  return {
    ...world,
    modules:world.modules.map(m=>m.id===id ? {...m,title:clean,studyNote:note.trim()} : m),
    expedition:{...world.expedition, expedition:{...payload,
      modules:payload.modules.map(m=>m.key===id ? {...m,title:clean} : m)}},
  };
}
