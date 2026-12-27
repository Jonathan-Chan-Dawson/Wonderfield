import { chart, hash } from './chart';
import type { World } from '../../types';

export const sizes = { small: 1, standard: 1, large: 4, massive: 36 } as const;
export type WorldSize = keyof typeof sizes;

export function areaCount(w: World) {
  const size = w.atlas?.size;
  return w.atlas?.version === 1 && size && Object.prototype.hasOwnProperty.call(sizes, size)
    ? sizes[size]
    : 1;
}
export function areaOf(w: World, id?: number) {
  return typeof id === 'number' && Number.isInteger(id) && id > 0 && id < areaCount(w) ? id : 0;
}
export function address(w: World, id: number) {
  const side = Math.sqrt(areaCount(w));
  const code = String.fromCharCode(65 + (id % side)) + (Math.floor(id / side) + 1);
  const names = ['Vale', 'Moor', 'Heights', 'Glen', 'Hollow', 'Reach'];
  const seed = hash(w.chart!.seed + '/atlas/1/' + code);
  return { id, seed, code, name: id === 0 ? 'Home' : names[seed % names.length] + ' ' + code };
}
export function readArea(w: World) {
  try {
    return areaOf(w, Number(localStorage.getItem('wf:area:' + w.id)));
  } catch {
    return 0;
  }
}

// Area zero is the original save. Only materialize the chart of the current
// address. A geographic waypoint never becomes a quiz, journal entry or score.
export function areaChart(w: World, id: number) {
  if (!areaOf(w, id)) return w.chart!;
  const { seed, code } = address(w, id);
  const modules = Array.from({ length: 5 + (seed % 4) }, (_, i) => ({ key: 'site-' + code + '-' + i }));
  const connections = modules.slice(1).map(({ key }, i) => ({
    source: modules[i].key,
    target: key,
    relationship: 'related' as const,
  }));
  return chart({ modules, connections, wild: true }, seed);
}
