import type { Expedition } from '../../services/expedition';

// Topography needs a connected set of anchors, never a lesson payload.
type Network = Pick<Expedition, 'plan' | 'connections'> & { modules: { key: string }[]; wild?: boolean };

export function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
export type Cell = { q: number; r: number };
export const key = ({ q, r }: Cell) => q + ',' + r;
export const project = ({ q, r }: Cell) => ({ x: (q + r / 2) * 68, y: r * 52 });
const dirs = [
  [1, 0],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [0, -1],
  [1, -1],
];
export const neighbors = ({ q, r }: Cell) => dirs.map(([a, b]) => ({ q: q + a, r: r + b }));
const dist = (a: Cell, b: Cell) =>
  Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.q + a.r - b.q - b.r));
export type Plot = Cell & { id: string };
export type Tile = Cell & { height: number; wet: number; river: boolean; owner?: string };
export type Rift = Cell & { id: string; anchorId: string; question: string; lesson: boolean };
export type Chart = {
  rift?: Rift;
  village?: Village;
  seed: number;
  plots: Plot[];
  tiles: Tile[];
  roads: Cell[][];
  frontier: Cell[];
};

export type Village = Cell & { approach: string; seed: number; id: string };

// A settlement is a shoreline reservation, never an activity. Reserve it only
// on new charts so loading or expanding an older map cannot move any landmark.
function chooseShore(e: Network, seed: number, plots: Plot[], land: Map<string, Tile>) {
  const choices: (Village & { score: number })[] = [];
  const channel = [...land.values()].filter((t) => t.river).map(project);
  for (const plot of plots) {
    const region = e.plan?.regions.find((r) => r.conceptIds.includes(plot.id));
    if (region && ['volcano', 'desert', 'cosmic', 'machine'].includes(region.biome)) continue;
    for (const side of [-1, 1])
      for (const shift of [-2, 0, 2]) {
        const r = plot.r + shift,
          q = plot.q + side * 8 - shift / 2;
        const point = project({ q, r }),
          approach = project(plot);
        const siteSeed = hash(seed + '/shore/' + key({ q, r }));
        if (
          plots.some((p) => Math.abs(project(p).x - point.x) < 440 && Math.abs(project(p).y - point.y) < 320)
        )
          continue;
        if (channel.some((p) => Math.abs(p.x - point.x) < 335 && Math.abs(p.y - point.y) < 225)) continue;
        // Approach from the same bank, without adding an unbridged river crossing.
        if (channel.some((p) => (p.x - approach.x) * (p.x - point.x) < 0 && Math.abs(p.y - approach.y) < 110))
          continue;
        const bank = land.get(key({ q: plot.q + side * 3, r: plot.r }));
        if (!bank) continue;
        const score = bank.wet * 2 - Math.abs(bank.height) + (siteSeed % 71) / 24;
        choices.push({ q, r, approach: plot.id, seed: siteSeed, id: 'bank-' + siteSeed.toString(36), score });
      }
  }
  const best = choices.sort((a, b) => b.score - a.score)[0];
  if (!best) return;
  const { q, r, approach, seed: siteSeed, id } = best;
  return { q, r, approach, seed: siteSeed, id };
}

export function inVillage(c: Cell, village?: Village) {
  if (!village) return false;
  const a = project(c),
    b = project(village);
  return Math.abs(a.x - b.x) < 315 && Math.abs(a.y - b.y) < 202;
}

function candidates(origin: Cell, seed: number) {
  const options: Cell[] = [];
  for (let r = -6; r <= 6; r++)
    for (let q = -6; q <= 6; q++) {
      const c = { q: q + origin.q, r: r + origin.r };
      if (dist(c, origin) === 5) options.push(c);
    }
  return options.sort((a, b) => hash(key(a) + '/' + seed) - hash(key(b) + '/' + seed));
}
function free(c: Cell, plots: Plot[]) {
  const p = project(c);
  return plots.every((a) => Math.abs(project(a).x - p.x) >= 225 || Math.abs(project(a).y - p.y) >= 210);
}

/** Compare in screen space so boundaries meet how the player sees the landmarks. */
export function nearestPlot(c: Cell, plots: Plot[]): Plot {
  const point = project(c);
  let result = plots[0],
    best = Infinity;
  for (const p of plots) {
    const { x, y } = project(p);
    const distance = (point.x - x) ** 2 + (point.y - y) ** 2;
    if (distance < best) {
      result = p;
      best = distance;
    }
  }
  return result;
}

// The bridge needs extra space above a stop for the tall roof, and below for its label.
function bridgeFits(c: Cell, plots: Plot[]) {
  const p = project(c);
  return plots.every((plot) => {
    const { x, y } = project(plot);
    return Math.abs(x - p.x) >= 134 || p.y <= y - 165 || p.y >= y + 115;
  });
}

// Treat a crossing as one edge between opposite banks. This prevents paths from
// turning in the river and keeps subsequent roads aligned with a shared deck.
function road(
  land: Map<string, Tile>,
  plots: Plot[],
  a: Plot,
  b: Plot,
  spans: Map<string, number>,
  fallback = false,
): Cell[] {
  const open = new Set([key(a)]),
    cost = new Map([[key(a), 0]]),
    prev = new Map<string, { from: string; via?: Cell }>();
  while (open.size) {
    const id = [...open].reduce((l, r) => (cost.get(l)! < cost.get(r)! ? l : r));
    open.delete(id);
    if (id === key(b)) {
      const path: Cell[] = [];
      for (let i = id; i; ) {
        const { q, r } = land.get(i)!;
        path.unshift({ q, r });
        const step = prev.get(i);
        if (!step) break;
        if (step.via) path.unshift(step.via);
        i = step.from;
      }
      return path;
    }
    const cur = land.get(id)!;
    for (const c of neighbors(cur)) {
      let n = land.get(key(c));
      if (!n) continue;
      const bridge = n.river;
      let toll = 0;
      if (bridge && !fallback) {
        const angle = Math.abs(c.r - cur.r);
        const existing = spans.get(key(c));
        if (existing !== undefined && existing !== angle) continue;
        n = land.get(key({ q: 2 * c.q - cur.q, r: 2 * c.r - cur.r }));
        if (!n || n.river) continue;
        toll = (existing === undefined ? 6 : 2) + (bridgeFits(c, plots) ? 0 : 45);
      }
      const score =
        cost.get(id)! +
        1 +
        toll +
        Math.abs(n.height - cur.height) * 2 +
        (plots.some((p) => p !== a && p !== b && dist(n, p) < 2) ? 20 : 0);
      const next = key(n);
      if (score < (cost.get(next) ?? Infinity)) {
        cost.set(next, score);
        prev.set(next, { from: id, via: bridge && !fallback ? c : undefined });
        open.add(next);
      }
    }
  }
  // Keep old saves traversable even if a hand-edited coast has no straight span.
  if (!fallback) return road(land, plots, a, b, spans, true);
  throw Error('Disconnected terrain');
}

// The Unwritten is a real reservation. Use the same point for the faded gate,
// the proposal and the applied road even though each request has a fresh ID.
export function frontierGate(map: Chart, anchor: string) {
  const origin = map.plots.find((p) => p.id === anchor);
  if (!origin || map.plots.length >= 20) return;
  const water = map.tiles.find((t) => t.river);
  const spans = bridges(map);
  return map.frontier.find(
    (c) =>
      !inVillage(c, map.village) &&
      dist(c, origin) === 5 &&
      c.q !== water?.q &&
      free(c, map.plots) &&
      !map.tiles.some((t) => key(t) === key(c)) &&
      spans.every((t) => bridgeFits(t, [{ ...c, id: anchor }])),
  );
}

// Only a new, explicitly shaped plan gets a spatial layout. Saved plots always
// win, including when a later discovery adds another region to the plan.
function topicSites(e: Network, seed: number) {
  const plan = e.plan;
  const shape = plan?.id?.match(/^w-(journey|hub|tree|archipelago)-/)?.[1];
  if (!shape || !plan || e.modules[0]?.key !== 'relay') return;
  const groups = plan.regions.filter(r => /^topic-[0-4]$/.test(r.id));
  if (!groups.length) return;
  const reserved: Plot[] = [{ id: 'relay', q: 0, r: 0 }];
  const sites = new Map<string, Cell>([['relay', { q: 0, r: 0 }]]);
  const phase = (hash('orientation/' + seed) % 360) * Math.PI / 180;
  const lobes = [[0,-9],[-8,-16],[8,-16],[-15,-23],[-2,-25]];
  function reserve(id: string, cell: Cell) {
    reserved.push({ id, ...cell });
    sites.set(id, cell);
  }
  // Express the silhouette in a flat plane, then round once to the axial grid.
  groups.forEach(({conceptIds}, i) => {
    let angle = 2 * Math.PI * i / groups.length;
    let radius = 8;
    if (shape === 'archipelago') {
      angle += (hash(seed + '/bay/' + i) % 41 - 20) / 100;
      radius = 11 + hash(seed + '/cape/' + i) % 4;
    }
    const [x,y] = shape === 'tree' ? lobes[i] :
      shape === 'journey' ? [(i+1)*9, i%2 ? -3 : 3] :
        [Math.cos(angle)*radius, Math.sin(angle)*radius];
    const r = Math.round((x*Math.sin(phase) + y*Math.cos(phase)) / .866);
    const q = Math.round(x*Math.cos(phase) - y*Math.sin(phase) - r/2);
    reserve(conceptIds[0], { q: q || 0, r: r || 0 });
  });
  for (const {conceptIds: ids} of groups) {
    const hub = sites.get(ids[0])!;
    for (const id of ids.slice(1)) {
      const parent = e.connections.find(c => c.target === id && ids.includes(c.source))?.source;
      const origin = parent && sites.get(parent) || hub;
      const score = (p: Cell) => Math.min(6,...reserved.filter(t=>t.id!==parent).map(t=>dist(p,t))) * 2
        - dist(p,hub) + dist(p,reserved[0]) * .16;
      const spot = candidates(origin, hash(seed + '/' + id))
        .filter(p => free(p,reserved) && p.q !== -2)
        .sort((a,b)=>score(b)-score(a))[0];
      // A broad topic can exhaust the first ring. Grow a second ring from
      // an existing sibling rather than taking a later topic's clearing.
      const overflow = spot ?? reserved.filter(p => ids.includes(p.id))
        .flatMap(p => candidates(p, seed))
        .filter(p => free(p, reserved) && p.q !== -2)
        .sort((a,b) => dist(a,hub)-dist(b,hub))[0];
      if (overflow) reserve(id,overflow);
    }
  }
  return sites;
}

export function chart(e: Network, seed: number, prior?: Chart, anchor?: string): Chart {
  const plots = [...(prior?.plots ?? [])],
    roads = [...(prior?.roads ?? [])];
  const land = new Map<string, Tile>();
  if (prior) {
    for (const t of prior.tiles) {
      land.set(key(t), t.owner ? t : { ...t, owner: nearestPlot(t, prior.plots).id });
    }
  }
  const oldBridges = prior ? bridges(prior) : [];
  const oldChannel = prior?.tiles.find((t) => t.river);
  const tile = ({ q, r }: Cell): Tile => ({
    q,
    r,
    height: Math.sin(q * 0.34 + seed) + Math.cos(r * 0.41 + seed),
    wet: Math.cos((q + r) * 0.31 - seed),
    river: false,
  });
  const noise = (c: Cell) => hash(key(c) + '/' + seed) / 4294967296;
  // Grow overlapping disks. Their solid cores have radius three and adjacent centers are five apart.
  const grow = (p: Cell) => {
    for (let r = p.r - 6; r <= p.r + 6; r++)
      for (let q = p.q - 6; q <= p.q + 6; q++) {
        const c = { q, r };
        if (land.has(key(c)) || dist(c, p) > 4 + noise(c) * 2 + Math.sin(q * 0.8 + seed) * 0.8) continue;
        land.set(key(c), tile(c));
      }
  };
  const sites = prior ? undefined : topicSites(e, seed);
  const links: [Plot, Plot][] = [];
  for (const m of e.modules) {
    if (plots.some((p) => p.id === m.key)) continue;
    const related = e.connections
      .filter((c) => c.target === m.key)
      .map((c) => plots.find((p) => p.id === c.source))
      .filter((p): p is Plot => !!p);
    const group = e.plan?.regions.find((r) => r.conceptIds.includes(m.key));
    const root =
      (prior && plots.length === prior.plots.length ? plots.find((p) => p.id === anchor) : undefined) ??
      related.find((p) => group?.conceptIds.includes(p.id)) ??
      related[0] ??
      plots[0];
    const assigned = sites?.get(m.key);
    const choices = assigned ? [assigned] : root
      ? [root, ...plots.filter((p) => p !== root)].flatMap((p) =>
          candidates(p, hash(m.key + seed)).filter(
            (c) => free(c, plots) && !inVillage(c, prior?.village) && !land.get(key(c))?.river,
          ),
        )
      : [{ q: 0, r: 0 }];
    // Prefer a portrait-friendly opening triangle even on desktop so saved coordinates stay portable.
    const compact =
      plots.length < 3 && !prior
        ? choices.filter((c) => {
            const xs = [...plots, c].map((p) => project(p).x);
            return Math.max(...xs) - Math.min(...xs) <= 272;
          })
        : [];
    const frontier = prior ? choices.filter((c) => !land.has(key(c)) && c.q !== oldChannel?.q) : [];
    // A regional practice stop grows from its own lesson, never a distant arm.
    const local =
      prior && plots.length > prior.plots.length
        ? choices.find(
            (c) =>
              dist(c, root) === 5 &&
              c.q !== oldChannel?.q &&
              oldBridges.every((t) => bridgeFits(t, [{ ...c, id: m.key }])),
          )
        : undefined;
    // The first three entrances share a junction. Subsequent stops fan
    // out along their own road, biased by heading and the local relief.
    const lane =
      group && !prior && /^route-[012]$/.test(group.id) && m.key.startsWith('trail-')
        ? Number(group.id.slice(-1))
        : -1;
    const entrance = [
      { q: 0, r: 0 },
      { q: -5, r: 5 },
      { q: 0, r: 5 },
    ];
    const turn = (noise(root ?? { q: 0, r: 0 }) - 0.5) * 1.55;
    const angle = [-Math.PI / 2, Math.PI * 0.82, Math.PI * 0.18][lane] + turn;
    const heading = (c: Cell) => {
      const p = project(c);
      return p.x * Math.cos(angle) + p.y * Math.sin(angle) + noise(c) * 64;
    };
    const branch =
      lane < 0
        ? undefined
        : plots.length < 3
          ? entrance[lane]
          : choices
              .filter((c) => dist(c, root) === 5 && c.q !== -2)
              .sort((a, b) => heading(b) - heading(a))[0];
    // Keep later activities near their own topic, on gentler slopes and
    // away from other clusters. An expansion always uses its saved frontier.
    const cluster = !prior && !e.wild && group && plots.length >= 3 && lane < 0
      ? plots.filter((p) => group.conceptIds.includes(p.id))
      : [];
    const fit = (c: Cell) => {
      const relatedDistance = Math.min(...cluster.map((p) => dist(p, c)));
      const gap = Math.min(...plots.map((p) => dist(p, c)));
      return Math.abs(tile(c).height) + relatedDistance * 2 - Math.min(5, gap) + noise(c) * .5;
    };
    const nearby = cluster.length
      ? choices.filter((c) => dist(c, root) === 5).sort((a, b) => fit(a) - fit(b))[0]
      : undefined;
    const pos =
      assigned ??
      local ??
      branch ??
      nearby ??
      (prior && anchor && plots.length === prior.plots.length ? frontierGate(prior, anchor) : undefined) ??
      compact[0] ??
      frontier.find((c) => oldBridges.every((t) => bridgeFits(t, [{ ...c, id: m.key }]))) ??
      frontier[0] ??
      choices[0];
    const plot = { ...pos, id: m.key };
    plots.push(plot);
    grow(plot);
    if (root) for (const parent of new Set([root, ...related])) links.push([parent, plot]);
  }
  // Join the inner valleys with unoccupied foothills. This creates space for
  // off-road travel without spending activity slots or requesting content.
  if (!prior && plots[0].id === 'trail-0-0' && e.plan?.regions[0]?.id === 'route-0') {
    const tips = e.plan.regions
      .slice(0, 3)
      .map((r) => plots.find((p) => p.id === r.conceptIds[r.conceptIds.length - 1])!);
    for (let i = 0; i < tips.length; i++) {
      const a = tips[i],
        b = tips[(i + 1) % tips.length];
      for (const fraction of [0.17, 0.29, 0.38]) {
        grow({ q: Math.round((a.q + b.q) * fraction), r: Math.round((a.r + b.r) * fraction) });
      }
    }
  }
  // An imported prerequisite may point back to an earlier row in the list.
  if (sites) for (const {source,target} of e.connections) {
    const a = plots.find(p=>p.id===source), b = plots.find(p=>p.id===target);
    if (a && b && a !== b && !links.some(([u,v])=>(u===a && v===b)||(u===b && v===a))) links.push([a,b]);
  }
  // Give long crossings a narrow, continuous saddle before drainage and
  // routing. No terrain or road from a previous save is rebuilt here.
  if (sites) for (const [a,b] of links) {
    let p: Cell = a;
    while (dist(p,b) > 0) {
      p = neighbors(p).filter(n=>dist(n,b)<dist(p,b))
        .sort((u,v)=>Math.abs((u.q-a.q)*(b.r-a.r)-(u.r-a.r)*(b.q-a.q))
          - Math.abs((v.q-a.q)*(b.r-a.r)-(v.r-a.r)*(b.q-a.q)))[0];
      for (const c of [p,...neighbors(p)]) if (!land.has(key(c))) land.set(key(c),tile(c));
    }
  }
  // Remove disconnected coast specks. Overlapping solid cores guarantee all plots survive.
  const queue: Cell[] = [plots[0]],
    visited = new Set([key(plots[0])]);
  for (const c of queue)
    for (const n of neighbors(c)) {
      if (land.has(key(n)) && !visited.has(key(n))) {
        visited.add(key(n));
        queue.push(n);
      }
    }
  for (const id of land.keys()) if (!visited.has(id)) land.delete(id);
  // Close isolated one- and two-cell holes. Larger pools and open bays are intentional.
  const gaps = new Map<string, Cell>();
  for (const t of land.values())
    for (const n of neighbors(t)) {
      if (!land.has(key(n))) gaps.set(key(n), n);
    }
  for (const t of gaps.values()) {
    const others = neighbors(t).filter((n) => !land.has(key(n)));
    if (
      !others.length ||
      (others.length === 1 && neighbors(others[0]).every((n) => key(n) === key(t) || land.has(key(n))))
    ) {
      land.set(key(t), tile(t));
    }
  }
  // Save ownership before adding the next chunk. Otherwise Voronoi boundaries
  // shift across existing clearings every time a new region appears.
  for (const [id, t] of land) {
    if (!t.owner) land.set(id, { ...t, owner: nearestPlot(t, plots).id });
  }

  const bed = (t: Tile) => land.set(key(t), { ...t, river: true, height: -2 - t.r * 0.05 });
  if (!prior) {
    // Prefer channels which divide the route and leave room on both banks.
    // Give equal alternatives stable but seed-dependent priority.
    const channels: { run: Tile[]; score: number }[] = [];
    for (const q of [2, -2, 3, -3, 4, -4]) {
      if (plots.some((p) => p.q === q)) continue;
      const run: Tile[] = [];
      for (let r = 0; land.has(key({ q, r })); r++) run.push(land.get(key({ q, r }))!);
      for (let r = -1; land.has(key({ q, r })); r--) run.unshift(land.get(key({ q, r }))!);
      if (run.length < 6) continue;
      const sides = new Set(plots.map((p) => p.q < q));
      const room = plots.every((p) => Math.abs(p.q - q) >= 2);
      const score =
        (room ? 12 : 0) + (sides.size > 1 ? 8 : 0) + Math.min(run.length, 15) * 0.25 + noise(run[0]);
      channels.push({ run, score });
    }
    channels.sort((a, b) => b.score - a.score)[0]?.run.forEach(bed);
  } else {
    // Extend the outlet as fresh terrain reaches it. Never flood a previous
    // road or plot. Old saves may have an inlet followed by another headland.
    const channel = prior.tiles.filter((t) => t.river).sort((a, b) => b.r - a.r);
    const end = channel[0];
    if (end) {
      const old = new Set(prior.tiles.map(key));
      const extra: Tile[] = [];
      for (let r = end.r + 1; ; r++) {
        const id = key({ q: end.q, r }),
          cell = land.get(id);
        if (!cell) break;
        if (old.has(id) || plots.some((p) => key(p) === id)) {
          // Retain a pocket of water between the channel and existing land.
          const mouth = extra.pop();
          if (mouth) land.delete(key(mouth));
          break;
        }
        extra.push(cell);
      }
      extra.forEach(bed);
    }
  }
  const spans = new Map<string, number>();
  function reserve(path: Cell[]) {
    for (let i = 1; i < path.length; i++) {
      if (land.get(key(path[i]))?.river) spans.set(key(path[i]), Math.abs(path[i - 1].r - path[i].r));
    }
  }
  roads.forEach(reserve);
  for (const [a, b] of links) {
    const route = road(land, plots, a, b, spans);
    roads.push(route);
    reserve(route);
  }
  const village = prior ? prior.village : e.wild ? undefined : chooseShore(e, seed, plots, land);
  if (village && !prior) {
    const source = plots.find((p) => p.id === village.approach)!;
    // Grow a broad shelf with a saddle that touches the parent region.
    grow(village);
    const mid = { q: Math.round((source.q + village.q) / 2), r: (source.r + village.r) / 2 };
    for (let i = -4; i <= 4; i++)
      for (let j = -3; j <= 3; j++) {
        const c = { q: village.q + i - Math.floor(j / 2), r: village.r + j };
        if (!land.has(key(c))) land.set(key(c), tile(c));
      }
    for (const c of [mid, ...neighbors(mid)]) if (!land.has(key(c))) land.set(key(c), tile(c));
    // Keep the main river mouth open. Feed the lake from its own upland catchment.
    const outlet = [...land.values()].filter((t) => t.river).sort((a, b) => b.r - a.r)[0];
    if (outlet) land.delete(key({ q: outlet.q, r: outlet.r + 1 }));
    // A warped edge can introduce a detached rock. Never save a tile which
    // would be lost by the connectivity check on a later expansion.
    const reach = new Set([key(source)]),
      open: Cell[] = [source];
    for (const p of open)
      for (const n of neighbors(p)) {
        if (land.has(key(n)) && !reach.has(key(n))) {
          reach.add(key(n));
          open.push(n);
        }
      }
    for (const [id, t] of land) {
      if (!reach.has(id)) land.delete(id);
      else if (!t.owner) t.owner = nearestPlot(t, plots).id;
    }
  }
  return {
    ...(prior?.rift ? { rift: prior.rift } : {}),
    ...(village ? { village } : {}),
    seed,
    plots,
    tiles: [...land.values()],
    roads,
    frontier: plots.flatMap((p) =>
      candidates(p, seed)
        .filter((c) => free(c, plots) && !land.has(key(c)))
        .slice(0, 2),
    ),
  };
}

// Rendering and validation use the same set of required crossings, including shared road segments.
export function bridges(map: Chart) {
  const wet = new Set(map.tiles.filter((t) => t.river).map(key));
  return [
    ...new Map(
      map.roads
        .flat()
        .filter((c) => wet.has(key(c)))
        .map((c) => [key(c), c]),
    ).values(),
  ];
}

// Trace the outside of a set of pointy-top cells, rounding each corner into the next midpoint.
export function contour(tiles: Cell[]) {
  const group = new Set(tiles.map(key)),
    edges = new Map<string, string>();
  for (const t of tiles) {
    const { x, y } = project(t);
    const corners = [
      [34, -17],
      [34, 17],
      [0, 35],
      [-34, 17],
      [-34, -17],
      [0, -35],
    ].map(([a, b]) => [x + a, y + b].join(','));
    neighbors(t).forEach((n, i) => {
      if (!group.has(key(n))) edges.set(corners[i], corners[(i + 1) % 6]);
    });
  }
  let d = '';
  while (edges.size) {
    let a = [...edges.keys()][0];
    const points: string[] = [];
    while (edges.has(a)) {
      points.push(a);
      const b = edges.get(a)!;
      edges.delete(a);
      a = b;
    }
    // Round every vertex, including the closing edge. Shared region edges
    // use the same symmetric smoothing regardless of traversal direction.
    const vertices = points.map((p) => p.split(',').map(Number));
    const smoothed = vertices.map(([x,y], i) => {
      const [a,b] = vertices[(i + vertices.length - 1) % vertices.length];
      const [u,v] = vertices[(i + 1) % vertices.length];
      return [(a + x * 2 + u) / 4, (b + y * 2 + v) / 4];
    });
    const mid = (i: number) => {
      const [x,y] = smoothed[i];
      const [u,v] = smoothed[(i + 1) % smoothed.length];
      return [(x + u) / 2, (y + v) / 2].join(',');
    };
    d += 'M' + mid(smoothed.length - 1);
    smoothed.forEach((point,i) => { d += 'Q' + point.join(',') + ' ' + mid(i); });
    d += 'Z';
  }
  return d;
}
