import { contour, hash, inVillage, key, neighbors, project, type Cell, type Chart, type Tile } from '../generation/chart';
import type { Biome, Plan } from '../../services/expedition';

export type ReliefProps = { map: Chart; regions?: Plan['regions'] };
type Point = ReturnType<typeof project>;
export type Fragment = Point & { width: number; height: number; art: number };

// Flood only the one-cell band bordering the connected chart. Cells facing
// enclosed lakes must never grow a hanging cliff or a fall into space.
function exterior(tiles: Tile[]) {
  const land = new Set(tiles.map(key));
  const border = new Map<string, Cell>();
  for (const t of tiles) {
    for (const n of neighbors(t)) if (!land.has(key(n))) border.set(key(n), n);
  }
  const north = [...border.values()].sort((a, b) => a.r - b.r)[0];
  const outside = new Set<string>();
  const queue = north ? [north] : [];
  for (const c of queue) {
    if (outside.has(key(c))) continue;
    outside.add(key(c));
    border.delete(key(c));
    for (const n of neighbors(c)) if (border.has(key(n))) queue.push(n);
  }
  return { outside, pools: contour([...border.values()]) };
}

export function spring(map: Chart) {
  const head = map.tiles.filter((t) => t.river).sort((a, b) => a.r - b.r)[0];
  if (!head || inVillage(head, map.village)) return;
  const x = project(head).x - 17 + 13 * Math.sin((head.r - 0.5) * 1.22);
  const y = project(head).y - 24;
  const busy = map.plots.map(project).some((p) =>
    Math.abs(p.x - x) < 182 && p.y > y - 228 && p.y < y + 124,
  );
  if (busy || map.roads.flat().map(project).some((p) =>
    Math.abs(p.x - x) < 97 && p.y > y - 135 && p.y < y + 46,
  )) return;
  const compact = map.frontier.map(project).some((p) => Math.abs(p.x - x) < 171 && Math.abs(p.y - y) < 145);
  return { x, y, compact };
}

export function waterfall({ seed, tiles }: Pick<Chart, 'seed' | 'tiles'>, outside = exterior(tiles).outside) {
  const mouth = tiles.filter((t) => t.river).sort((a, b) => b.r - a.r)[0];
  return mouth && outside.has(key({ q: mouth.q, r: mouth.r + 1 }))
    ? {
        // The surface river bends in x as it descends along the axial r direction.
        x: project(mouth).x + 17 + 13 * Math.sin((mouth.r + 0.5) * 1.22),
        y: project(mouth).y + 24,
        height: 222 + (seed % 76),
      }
    : undefined;
}

export function cliffFaces({ seed, tiles }: Chart) {
  const { outside, pools } = exterior(tiles);
  const curtain: string[] = [];
  const walls: string[] = [];
  const strata: string[] = [];
  const faces: Fragment[] = [];
  const bank = tiles.filter((t) => neighbors(t).slice(1, 3).some((n) => outside.has(key(n))));
  const falls = waterfall({ seed, tiles }, outside);
  // Each shell extends a little into the surface to meet the rounded top.
  // Vary width independently of drop so the rim has no repeating cadence.
  for (const t of bank) {
    const { x, y } = project(t);
    const s = hash('cliff/' + seed + '/' + key(t));
    const depth = 28 + (s % 14);
    for (const direction of [1, 2]) {
      if (!outside.has(key(neighbors(t)[direction]))) continue;
      const sign = direction === 1 ? 1 : -1;
      const edge = x + sign * 34;
      const base = y + depth;
      // Project just the southern edge down, so painted cliff tops cannot
      // stick out into bays on either side of a steep headland.
      const left = Math.min(edge, x);
      curtain.push(`M${left - 1} ${y + 7}h36l8 285 -19 32 -29 -20Z`);
      walls.push(`M${x} ${y}L${edge} ${y}V${base}l${-sign * 14} 18 -3 13 -6 -12L${x} ${base + 14}Z`);
      strata.push(`M${edge - sign * 6} ${y + 17}l${-sign * 5} 17 -1 8m${sign * 3} -21v12`);
    }
    if (falls && Math.abs(falls.x - x) < 60 && Math.abs(falls.y - y) < 82) continue;
    const width = 115 + ((s >>> 9) % 74);
    const ridge = 0.5 + 0.5 * Math.sin((x + seed) * 0.013);
    const height = Math.round(110 + ridge * 94) + ((s >>> 16) % 112);
    faces.push({ x, y: y + 30 - height * 0.26, width, height, art: (s >>> 5) % 9 === 0 ? 8 : 6 });
  }
  faces.sort((a, b) => a.y - b.y);
  return { curtain: curtain.join(''), walls: walls.join(''), strata: strata.join(''), faces, pools, falls };
}

export function highlandFeatures({ map, regions }: ReliefProps) {
  const { seed, tiles, plots } = map;
  const land = new Set(tiles.map(key));
  const origins = new Map(plots.map((plot) => [plot.id, project(plot)]));
  const roads = new Set([...map.roads.flat(), ...tiles.filter((t) => t.river)].map(key));
  const clearings = [...plots, ...map.frontier].map(project);
  const reserved = ({ x, y }: Point) =>
    clearings.some((p) => Math.abs(p.x - x) < 146 && y > p.y - 145 && y < p.y + 159);
  const climate = new Map<string, Biome>();
  for (const r of regions ?? []) for (const id of r.conceptIds) climate.set(id, r.biome);
  const fallback = (['meadow', 'frost', 'basalt'] as const)[seed % 3];
  const pieces: Fragment[] = [];
  // Use the saved owner as a local datum. A new northern branch may alter
  // the world bounds but it must not relocate an existing mountain range.
  // Anchor ridges along high northern slopes. Groves follow pockets of moisture
  // in the foothills. Keep each road and its shoulders clear of the treeline.
  for (const t of tiles) {
    if(map.rift && t.owner===map.rift.id)continue;
    const { x, y } = project(t);
    const near = neighbors(t);
    if (inVillage(t, map.village) || reserved({ x, y }) || roads.has(key(t)) || near.some((c) => roads.has(key(c)))) continue;
    const s = hash('ridge/' + seed + '/' + key(t));
    const biome = climate.get(t.owner ?? '') ?? fallback;
    const dark = ['basalt', 'arcane', 'cosmic', 'fungal', 'mirror'].includes(biome);
    const dry = ['desert', 'ancient', 'machine', 'volcano'].includes(biome);
    const origin = origins.get(t.owner ?? '') ?? project(plots[0]);
    const rise = origin.y - y;
    if (rise >= 208 && Math.abs(x - origin.x) < 355) {
      const summit = origin.x + (hash(t.owner + '/peak/' + seed) % 285) - 142;
      const alpine = !dry && (rise >= 260 || Math.abs(x - summit) < 112);
      const terrace = near.every((c) => land.has(key(c)));
      const art = dry ? (terrace ? 2 : 5) : alpine ? 0 : terrace && s % 5 === 0 ? 2 : 1;
      const width = (alpine ? 168 : 122) + ((s >>> 8) % (terrace || alpine ? 82 : 40));
      const height = width * (0.49 + (s % 31) / 100) + (alpine && Math.abs(x - summit) < 90 ? 41 : 0);
      pieces.push({ x, y: y + 35, width, height, art });
    } else if (s % 100 < 35 + t.wet * 10 && (rise > 140 || t.height > 0.25 || dark)) {
      const width = 66 + ((s >>> 7) % 51);
      const blueGlen = biome === 'meadow' && t.height > 0.7 && t.wet > 0.35;
      const art = dark || blueGlen ? 4 : dry || t.wet < -0.6 ? 5 : 3;
      pieces.push({ x: x + (s % 27) - 13, y: y + 28, width, height: width * 0.86, art });
    }
  }
  return pieces.sort((a, b) => a.y - b.y);
}
