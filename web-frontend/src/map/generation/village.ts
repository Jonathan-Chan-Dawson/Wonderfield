import type { VillageSite } from '../../world/interaction';
import type { World } from '../../types';
import { hash, project, frontierGate, key, inVillage, type Chart, type Village } from './chart';

export type Site = VillageSite & { x: number; y: number; width: number; art: number };
export type Box = { x: number; y: number; width: number; height: number };

// All dimensions are in the chart's projected units. The shoreline varies with
// the basin, and both the rendered art and accessible targets use these anchors.
export function lake(village: Village) {
  const { x, y } = project(village);
  const { id, seed } = village;
  const rx = 140 + (seed % 33);
  const ry = 68 + ((seed >>> 7) % 24);
  const shore = Array.from({ length: 24 }, (_, i) => {
    const t = (i * Math.PI) / 12;
    const scale = 0.88 + (hash('bank/' + seed + '/' + i) % 26) / 100;
    return { x: x + Math.cos(t) * rx * scale, y: y + Math.sin(t) * ry * scale };
  });
  const point = (i: number) => shore[i % 24];
  const shape =
    shore
      .map((p, i) => {
        const n = point(i + 1);
        const end = [(p.x + n.x) / 2, (p.y + n.y) / 2];
        return i ? 'Q' + [p.x, p.y, ...end] : 'M' + end;
      })
      .join('') +
    'Q' +
    [shore[0].x, shore[0].y, (shore[0].x + shore[1].x) / 2, (shore[0].y + shore[1].y) / 2] +
    'Z';
  function site(
    kind: VillageSite['kind'],
    label: string,
    art: number,
    width: number,
    i: number,
    dx: number,
    dy: number,
  ): Site {
    return {
      kind,
      label,
      art,
      width,
      id: id + '/' + kind,
      settlementId: id,
      x: point(i).x + dx,
      y: point(i).y + dy,
    };
  }
  const bend = (seed >>> 9) % 2;
  const sites = [
    site('dock', 'Fishing dock', 2, 83, 7 + bend, 0, 18),
    site('wheel', 'Old watermill', 0, 100, 10, -48, 15),
    site('house', 'Empty cottages', 1, 118, 13, -63, -5),
    site('station', 'Research station', 3, 88, 2, 62, 19),
    site('observatory', 'Hilltop observatory', 4, 112, 22, 64, -12),
    site('wildlife', 'Watch the shallows', 6, 57, 4, 8, 45),
    site('ring', 'Inspect the lake bed', 7, 100, 6, x - point(6).x + 12, y - point(6).y + 15),
  ];
  const inlet = point(16 + bend),
    outlet = point(9);
  return { x, y, rx, ry, sites, shape, inlet, outlet, shore };
}

// The survey instrument stands on existing ground. Its sightline points
// toward the prospective expansion, which belongs to the preview only.
export function surveyPoint(map: Chart, anchor: string) {
  const plot = map.plots.find((p) => p.id === anchor);
  if (!plot || map.plots.length >= 20) return;
  const origin = project(plot),
    gate = frontierGate(map, anchor);
  const target = gate ? project(gate) : origin;
  const reserved = new Set(map.roads.flat().map(key));
  const occupied = map.plots.map(project);
  let best = Infinity,
    spot: ReturnType<typeof project> | undefined;
  for (const tile of map.tiles) {
    if (tile.river || reserved.has(key(tile)) || inVillage(tile, map.village)) continue;
    const p = project(tile);
    if (occupied.some((o) => Math.hypot(p.x - o.x, p.y - o.y) < 138)) continue;
    const distance = Math.hypot(origin.x - p.x, origin.y - p.y);
    if (distance > 260) continue;
    const score =
      Math.abs(distance - 188) + Math.hypot(target.x - p.x, target.y - p.y) * 0.3 + (p.y > origin.y ? 0 : 16);
    if (score < best) {
      best = score;
      spot = p;
    }
  }
  return spot;
}

export function bounds(map: Chart): Box {
  const points = map.tiles.map(project),
    xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const x = Math.min(...xs) - 70,
    y = Math.min(...ys) - 180;
  return { x, y, width: Math.max(...xs) - x + 70, height: Math.max(...ys) - y + 310 };
}

// A shoreline reservation is geometry, not a request to play the old
// fishing story. Only show those controls if that story has saved work.
export function lessonChart(world: World, chart: Chart) {
  return chart.village && !world.villages?.[chart.village.id] ? { ...chart, village: undefined } : chart;
}

export function safeBasin(map: Chart) {
  const v = map.village;
  return v &&
    Number.isSafeInteger(v.seed) &&
    Number.isFinite(v.q) &&
    Number.isFinite(v.r) &&
    v.id === 'bank-' + v.seed.toString(36) &&
    map.plots.some((p) => p.id === v.approach)
    ? v
    : undefined;
}
