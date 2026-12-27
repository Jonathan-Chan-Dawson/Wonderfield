import type { World } from '../../types';

const names = {
  yard: 'Overgrown cradles',
  refuge: 'A break in the road',
  helm: 'The hollow ridge',
  market: 'Rain at the market',
  willow: 'A window in the reeds',
  arc: 'The buried curve',
};
export type FindId = keyof typeof names;
export type FindSite = { id: FindId; label: string; anchorId: string };

// Keep the existing positions when a Beacon adds a stop. One small world
// still has a find, and the rare window is absent from most charts.
const routes: readonly FindId[][] = [
  ['yard', 'refuge', 'helm'], ['helm', 'market', 'arc'],
  ['market', 'yard', 'refuge'], ['refuge', 'arc', 'market'],
  ['yard', 'helm', 'arc'], ['refuge', 'market', 'yard'],
  ['helm', 'refuge', 'willow'], ['arc', 'willow', 'yard'],
];

export function findsFor(world: World): FindSite[] {
  const map = world.chart;
  if (world.story?.off || !map || !Number.isSafeInteger(map.seed) || !Array.isArray(map.plots)) return [];
  const original = new Set(world.modules.filter(m => !m.discovery && !m.practiceOf).map(m => m.id));
  const anchors = map.plots.filter(p => original.has(p.id));
  const route = routes[(map.seed >>> 0) % routes.length];
  return [0, 1, 3].flatMap((index, i) => {
    const id = route[i];
    const plot = anchors[index];
    return plot ? [{ id, label: names[id], anchorId: plot.id }] : [];
  });
}

export function hasFind(world: World, id: FindId): boolean {
  const saved = world.story?.finds;
  return !world.story?.off && Array.isArray(saved) && saved.includes(id);
}

// Recheck the live world and anchor in the updater. Write a desired state,
// so a replayed click never toggles a newer choice or changes study progress.
export function setFind(world: World, site: FindSite, changed: boolean): World {
  if (!findsFor(world).some(s => s.id === site.id && s.anchorId === site.anchorId)
    || hasFind(world, site.id) === changed) return world;
  const finds = (Object.keys(names) as FindId[]).filter(id =>
    id === site.id ? changed : hasFind(world, id));
  return { ...world, story: { ...world.story, finds } };
}
