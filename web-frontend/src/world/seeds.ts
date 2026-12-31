import type { World, Point } from '../types';
import { inVillage, project } from '../map/generation/chart';
import { questionIdeas } from './questionIdeas';
import { preparedSeed, seeds } from '../services/wonderseed';
import { investigations } from '../data/investigations';

export function suggestion(world: World, id: string) {
  const activity = world.expedition?.expedition.modules.find(m => m.key === id);
  const known = (title: string) => world.modules.some(m => m.title.toLowerCase() === title.toLowerCase());
  const topic = investigations.find(i => i.title === world.title);
  const choices = topic ? [topic.question] : questionIdeas('', activity, world.title);
  return choices.map(preparedSeed).find(s => s && !known(s.title)) ??
    seeds.find(s => s.title === 'Testing a prediction' && !known(s.title));
}

/** Prefer dry land by the selected stop. Never move a saved site to make room. */
export function seedSite(world: World, id: string): Point | undefined {
  const map = world.chart;
  const plot = map?.plots.find(p => p.id === id);
  if (!map || !plot) return;
  const origin = project(plot);
  const occupied = [...map.plots.map(project), ...world.modules.flatMap(m => m.beacon && !m.area ? [m.beacon] : [])];
  const distance = (p: Point) => Math.hypot(p.x - origin.x, p.y - origin.y);
  return map.tiles.filter(t => !t.river && !inVillage(t, map.village)).map(project)
    .filter(p => distance(p) <= 230 && occupied.every(q => Math.hypot(q.x - p.x, q.y - p.y) >= 120))
    .sort((a,b) => (a.y - b.y) * .24 + distance(a) - distance(b))[0];
}
