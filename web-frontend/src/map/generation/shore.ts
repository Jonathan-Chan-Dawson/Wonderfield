import { hash, key, project, inVillage, type Chart } from './chart';

// Select from the saved channel, never move it. A shared seed keeps the two
// banks paired. Reserve both footprints before scattering trees or rubble.
export function riverBanks(map: Chart) {
  const land = new Set(map.tiles.map(key)),
    roads = map.roads.flat().map(project),
    stops = map.plots.map(project);
  const clear = (p: { x: number; y: number }) =>
    !roads.some((r) => Math.abs(r.x - p.x) < 78 && Math.abs(r.y - p.y) < 68) &&
    !stops.some((r) => Math.abs(r.x - p.x) < 152 && Math.abs(r.y - p.y) < 157);
  for (const t of map.tiles
    .filter((t) => t.river)
    .sort((a, b) => hash(map.seed + '/banks/' + key(a)) - hash(map.seed + '/banks/' + key(b)))) {
    if (inVillage(t, map.village) || ![-1, 1].every((d) => land.has(key({ q: t.q + d, r: t.r })))) continue;
    const { x, y } = project(t),
      water = x + 16 * Math.sin(t.r * 1.22);
    const stone = { x: water - 62, y: y - 15 },
      reed = { x: water + 39, y: y + 17 };
    if (clear(stone) && clear(reed)) return { id: key(t), stone, reed };
  }
}
