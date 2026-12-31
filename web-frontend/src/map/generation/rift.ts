import type { Point } from '../../types';
import {
  hash,
  inVillage,
  key,
  neighbors,
  project,
  type Cell,
  type Chart,
  type Plot,
  type Rift,
  type Tile,
} from './chart';

type Reach = { cell: Cell; anchor: Plot; route: Cell[] };
const offset = (c: Cell, d: Cell, scale: number) => ({ q: c.q + scale * d.q, r: c.r + scale * d.r });
const directions = neighbors({ q: 0, r: 0 });
const radius = (c: Cell) => Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(c.q + c.r));
const apron = directions.flatMap((d, i) => [d, offset(d, d, 1), offset(d, directions[(i + 1) % 6], 1)]);

/** Grow only from reachable dry shoreline. Project the cursor to a clear adjacent
 * shelf, never through a river mouth, settlement, reserved road or saved Beacon. */
export function volcanicSite(map: Chart, point: Point, protectedPoints: Point[] = []) {
  if (map.rift || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
  const land = new Set(map.tiles.map(key));
  const channels = new Set(map.tiles.filter((t) => t.river).map((t) => t.q));
  const dry = new Set(map.tiles.filter((t) => !t.river && !inVillage(t, map.village)).map(key));
  const queue: Reach[] = map.plots
    .filter((p) => dry.has(key(p)))
    .map((anchor) => ({
      cell: anchor,
      anchor,
      route: [{ q: anchor.q, r: anchor.r }],
    }));
  const seen = new Set(queue.map((x) => key(x.cell)));
  const sites = new Set<string>();
  let best: (Reach & { distance: number; tiles: Cell[] }) | undefined;
  for (const { cell, anchor, route } of queue) {
    for (const d of directions) {
      const next = offset(cell, d, 1);
      if (dry.has(key(next)) && !seen.has(key(next))) {
        seen.add(key(next));
        queue.push({ cell: next, anchor, route: [...route, next] });
      }
      if (land.has(key(next))) continue;
      const centre = offset(cell, d, 3);
      if (sites.has(key(centre))) continue;
      sites.add(key(centre));
      const p = project(centre);
      const distance = Math.hypot(p.x - point.x, p.y - point.y);
      if (best && distance >= best.distance) continue;
      const tiles = [centre, ...apron.map((a) => offset(centre, a, 1))];
      const free = (c: Cell) =>
        !land.has(key(c)) &&
        !channels.has(c.q) &&
        !inVillage(c, map.village) &&
        protectedPoints.every((b) => Math.hypot(project(c).x - b.x, project(c).y - b.y) > 85);
      if (!tiles.every(free)) continue;
      // A few irregular lobes break up the outline without changing existing land.
      for (const a of apron) {
        if (radius(a) !== 2) continue;
        const lip = offset(offset(centre, a, 1), directions.find((v) => radius(offset(a, v, 1)) === 3)!, 1);
        if (
          free(lip) &&
          hash(map.seed + '/rift/' + key(lip)) % 3 === 0 &&
          !tiles.some((t) => key(t) === key(lip))
        )
          tiles.push(lip);
      }
      best = { cell: centre, anchor, distance, tiles, route: [...route, next, offset(cell, d, 2), centre] };
    }
  }
  return best;
}

export function growRift(map: Chart, site: NonNullable<ReturnType<typeof volcanicSite>>, rift: Rift): Chart {
  const tiles: Tile[] = site.tiles.map((c) => ({
    ...c,
    owner: rift.id,
    wet: -0.8,
    height: 1.6 - radius({ q: c.q - rift.q, r: c.r - rift.r }) * 0.45,
    river: false,
  }));
  const added = new Set(tiles.map(key));
  return {
    ...map,
    rift,
    tiles: [...map.tiles, ...tiles],
    plots: rift.lesson ? [...map.plots, { q: rift.q, r: rift.r, id: rift.id }] : map.plots,
    roads: [...map.roads, site.route],
    frontier: map.frontier.filter((c) => !added.has(key(c))),
  };
}
