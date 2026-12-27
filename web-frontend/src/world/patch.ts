import type { World } from '../types';
import { parseExpedition, type Expedition, type Plan } from '../services/expedition';
import { chart, type Chart } from '../map/generation/chart';

export type Change =
  | { kind: 'expand'; addition: Expedition; question: string }
  | { kind: 'intro'; body: string }
  | { kind: 'activity'; title: string }
  | { kind: 'region'; biome: Plan['regions'][number]['biome'] }
  | { kind: 'world'; title: string };
export type Patch = {
  requestId: string;
  baseRevision: number;
  anchorId: string;
  worldId: string;
  change: Change;
};
export type Undo = {
  intro?: string;
  edited?: boolean;
  before: Plan;
  chart: Chart;
  title: string;
  added?: string;
  anchorId: string;
  oldTitle: string;
};
export const revision = (w: World) => w.expedition?.expedition.plan?.revision ?? 0;

// A reviewed path needs no provider to acquire region metadata.
export function planFor(w: World): Plan {
  const e = w.expedition!.expedition;
  const keys = e.modules.map((m) => m.key);
  return (
    e.plan ?? {
      id: 'w-' + w.chart!.seed,
      schemaVersion: 1,
      generatorVersion: 1,
      seed: w.chart!.seed,
      revision: 0,
      originalGoal: w.prompt,
      level: 'beginner',
      timeBudget: keys.length * 3,
      scenario: 'restoration',
      regions: [
        {
          id: 'home',
          title: w.title,
          guidingQuestion: e.objective,
          conceptIds: keys,
          biome: (['meadow', 'frost', 'basalt'] as const)[w.chart!.seed % 3],
          material: 'marble',
        },
      ],
      landmarks: e.modules.map((m, index) => ({
        id: m.key,
        activityId: m.key,
        conceptId: m.key,
        regionId: 'home',
        title: m.title,
        minutes: 3,
        assetKey:
          m.type === 'quiz'
            ? 'tower'
            : m.type === 'overview' && index === 0
              ? 'hall'
              : m.type === 'minimax'
                ? 'gate'
                : 'archive',
      })),
      links: e.connections.map((c) => ({
        fromId: c.source,
        toId: c.target,
        relation: c.relationship,
        required: c.relationship === 'prerequisite',
        reason: e.objective,
      })),
    }
  );
}

export function applyPatch(w: World, p: Patch): World {
  const e = w.expedition?.expedition,
    anchor = w.modules.find((m) => m.id === p.anchorId);
  if (
    !e ||
    !anchor ||
    !w.chart ||
    w.id !== p.worldId ||
    revision(w) !== p.baseRevision ||
    !/^b-[a-z0-9-]{1,32}$/.test(p.requestId) ||
    w.requests?.includes(p.requestId)
  )
    return w;
  const before = planFor(w);
  let plan = { ...before, revision: before.revision + 1 };
  const change = p.change;
  let modules = w.modules,
    edges = w.edges,
    map = w.chart,
    title = w.title,
    items = e.modules,
    connections = e.connections;
  const undo: Undo = { before, chart: map, title, anchorId: anchor.id, oldTitle: anchor.title };
  if (change.kind === 'expand') {
    if (modules.length >= 20 || connections.length >= 60) return w;
    const a = parseExpedition(change.addition);
    const id = p.requestId,
      stop = a.modules[0],
      region = a.plan?.regions[0],
      role = a.plan?.landmarks[0];
    if (
      !region ||
      !role ||
      a.modules.length !== 1 ||
      modules.some((m) => m.id === id || m.title.toLowerCase() === stop.title.toLowerCase())
    )
      return w;
    const link = { source: anchor.id, target: id, relationship: 'related' as const };
    connections = [...connections, link];
    edges = [...edges, { ...link, id: 'edge-' + id }];
    items = [...items, { ...stop, key: id }];
    modules = [
      ...modules,
      {
        ...anchor,
        id,
        title: stop.title,
        description: a.description,
        objectives: [a.objective],
        studyNote: undefined,
        mastery: undefined,
        edited: undefined,
        region: region.title,
        kind: 'lesson',
        minutes: role.minutes,
        completed: false,
        position: { x: 0, y: 0 },
        discovery: change.question,
      },
    ];
    plan = {
      ...plan,
      timeBudget: plan.timeBudget + role.minutes,
      regions: [...plan.regions, { ...region, id, conceptIds: [id] }],
      landmarks: [...plan.landmarks, { ...role, id, activityId: id, conceptId: id, regionId: id }],
      links: [
        ...plan.links,
        { fromId: anchor.id, toId: id, relation: 'related', required: false, reason: a.description },
      ],
    };
    undo.added = id;
  } else if (change.kind === 'intro') {
    const m = items.find((m) => m.key === anchor.id);
    if (m?.type !== 'overview') return w;
    undo.intro = m.config.introduction;
    undo.edited = anchor.edited;
    modules = modules.map((item) => (item.id === anchor.id ? { ...item, edited: true } : item));
    items = items.map((item) =>
      item === m ? { ...m, config: { ...m.config, introduction: change.body } } : item,
    );
  } else if (change.kind === 'activity') {
    items = items.map((m) => (m.key === anchor.id ? { ...m, title: change.title } : m));
    modules = modules.map((m) => (m.id === anchor.id ? { ...m, title: change.title } : m));
    plan.landmarks = plan.landmarks.map((l) => (l.id === anchor.id ? { ...l, title: change.title } : l));
  } else if (change.kind === 'region') {
    plan.regions = plan.regions.map((r) =>
      r.conceptIds.includes(anchor.id) ? { ...r, biome: change.biome } : r,
    );
  } else title = change.title;
  const expedition = parseExpedition({ ...e, title, modules: items, connections, plan });
  if (undo.added) map = chart(expedition, map.seed, map, anchor.id);
  return {
    ...w,
    title,
    modules,
    edges,
    chart: map,
    undo,
    requests: [...(w.requests ?? []), p.requestId],
    expedition: { ...w.expedition!, expedition },
  };
}

// Only roll back the last structural change. Never rewind another stop's score or notes.
export function undoPatch(w: World): World {
  const u = w.undo,
    e = w.expedition?.expedition;
  if (!u || !e) return w;
  const plan = { ...u.before, revision: revision(w) + 1 };
  const expedition = parseExpedition({
    ...e,
    title: u.title,
    plan,
    modules: e.modules
      .filter((m) => m.key !== u.added)
      .map((m) =>
        m.key === u.anchorId
          ? u.intro && m.type === 'overview'
            ? { ...m, config: { ...m.config, introduction: u.intro } }
            : { ...m, title: u.oldTitle }
          : m,
      ),
    connections: e.connections.filter((c) => c.target !== u.added),
  });
  return {
    ...w,
    undo: undefined,
    title: u.title,
    chart: u.chart,
    modules: w.modules
      .filter((m) => m.id !== u.added)
      .map((m) =>
        m.id === u.anchorId ? { ...m, title: u.oldTitle, ...(u.intro ? { edited: u.edited } : {}) } : m,
      ),
    edges: w.edges.filter((c) => c.target !== u.added),
    history: w.history.filter((h) => h.moduleId !== u.added),
    expedition: { ...w.expedition!, expedition },
  };
}
