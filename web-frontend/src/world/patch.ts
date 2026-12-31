import { preparedSeed, seedLesson } from '../services/wonderseed';
import { inquiry } from './localStudy';
import type { Point, World } from '../types';
import { parseExpedition, type Expedition, type Plan } from '../services/expedition';
import { areaOf } from '../map/generation/atlas';
import { regionsFor } from '../map/generation/regions';
import { chart, type Chart } from '../map/generation/chart';

import { growRift } from '../map/generation/rift';
import { landing, localAddition, supported, type VolcanicChange } from './volcanicPatch';

export type Change =
  | VolcanicChange
  | {
      kind: 'expand';
      addition: Expedition;
      authored?: boolean;
      question: string;
      beacon?: Point;
      area?: number;
      practice?: boolean;
    }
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
  riftId?: string;
  appliedRevision?: number;
  intro?: string;
  edited?: boolean;
  before: Plan;
  chart: Chart;
  title: string;
  added?: string;
  practice?: string;
  anchorId: string;
  oldTitle: string;
};
// World units, independent of zoom or device. Reject corrupt positions before
// including them in camera extents, without removing an otherwise valid save.
export const validBeacon = (p?: Point): p is Point =>
  !!p && [p.x, p.y].every((n) => Number.isFinite(n) && Math.abs(n) <= 1000000);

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
      level: e.difficulty,
      timeBudget: keys.length * 3,
      scenario: 'restoration',
      regions: regionsFor(e, w.chart!.seed),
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
  let change: Change = p.change;
  let modules = w.modules,
    edges = w.edges,
    map = w.chart,
    title = w.title,
    items = e.modules,
    connections = e.connections;
  const undo: Undo = { before, chart: map, title, anchorId: anchor.id, oldTitle: anchor.title };
  if (change.kind === 'volcano') {
    if (!supported(w, change) || modules.some((m) => m.id === p.requestId)) return w;
    const site = landing(w, change.point);
    if (!site || site.anchor.id !== anchor.id) return w;
    undo.riftId = p.requestId;
    undo.appliedRevision = plan.revision;
    map = growRift(map, site, {
      ...site.cell,
      id: p.requestId,
      question: change.question,
      lesson: change.lesson,
      anchorId: anchor.id,
    });
    if (change.lesson) change = localAddition(w, change, site.cell);
  }
  if (change.kind === 'expand') {
    const room = change.practice ? 2 : 1;
    if (
      modules.length + room > 20 ||
      connections.length + room > 60 ||
      !change.question.trim() ||
      [...change.question].length > 600
    )
      return w;
    const point = change.beacon;
    const area = areaOf(w, change.area);
    if (change.area !== undefined && (change.area !== area || !point)) return w;
    if (point !== undefined && !validBeacon(point)) return w;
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
    // Provenance belongs to the local catalog. Never trust a provider-supplied label.
    if (change.authored) {
      const item = preparedSeed(change.question) ?? inquiry(change.question);
      if (!item || stop.type !== 'overview') return w;
      const expected = seedLesson(item);
      if (stop.key !== expected.key || stop.title !== expected.title || stop.config.lab !== expected.config.lab ||
          stop.config.introduction !== item.answer || stop.config.sections.length !== 1) return w;
      const section = stop.config.sections[0];
      if (section.heading !== item.question || section.body !== item.hint || section.example !== item.example) return w;
    }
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
        description: a.objective,
        objectives: [a.objective],
        studyNote: undefined,
        mastery: undefined,
        edited: undefined,
        regenerated: undefined,
        region: region.title,
        kind: 'lesson',
        minutes: role.minutes,
        completed: false,
        position: { x: 0, y: 0 },
        discovery: change.question,
        discoveryOrigin: undo.riftId || change.authored ? 'authored' : 'provider',
        practiceOf: undefined,
        area: area || undefined,
        beacon: point && { x: point.x, y: point.y },
      },
    ];
    // A planted stop is built of the same materials as its parent. Explicit terrain
    // extensions (including the volcanic rift) retain their own environment.
    const parent = point && !area && !undo.riftId && plan.regions.find(r=>r.conceptIds.includes(anchor.id));
    const district = parent ? {...region, biome:parent.biome, material:parent.material} : region;
    plan = {
      ...plan,
      timeBudget: plan.timeBudget + role.minutes,
      regions: [...plan.regions, { ...district, id, conceptIds: [id] }],
      landmarks: [...plan.landmarks, { ...role, id, activityId: id, conceptId: id, regionId: id }],
      links: [
        ...plan.links,
        { fromId: anchor.id, toId: id, relation: 'related', required: false, reason: a.objective },
      ],
    };
    undo.added = id;
    // Optional second stop reuses the exact worked explanation as a recall
    // card. One provider answer, one journal entry, one atomic undo.
    if (change.practice) {
      if (stop.type !== 'overview') return w;
      const deck = id + '-deck',
        deckTitle = [...stop.title].slice(0, 65).join('') + ' · Recall';
      if (modules.some((m) => m.id === deck)) return w;
      const cards = stop.config.sections.map((s) => ({
        front: s.heading,
        back: change.authored ? stop.config.introduction : s.body,
        explanation: s.example,
      }));
      const entry = { key: deck, title: deckTitle, type: 'flashcards' as const, config: { cards } };
      const follow = { source: id, target: deck, relationship: 'practice' as const };
      items = [...items, entry];
      modules = [
        ...modules,
        {
          ...modules[modules.length - 1],
          id: deck,
          title: deckTitle,
          minutes: 2,
          practiceOf: id,
          discovery: undefined,
          beacon: undefined,
        },
      ];
      edges = [...edges, { ...follow, id: 'edge-' + deck }];
      connections = [...connections, follow];
      plan = {
        ...plan,
        timeBudget: plan.timeBudget + 2,
        regions: plan.regions.map((r) => (r.id === id ? { ...r, conceptIds: [id, deck] } : r)),
        landmarks: [
          ...plan.landmarks,
          {
            ...role,
            id: deck,
            activityId: deck,
            conceptId: deck,
            regionId: id,
            title: deckTitle,
            minutes: 2,
            assetKey: 'archive',
          },
        ],
        links: [
          ...plan.links,
          { fromId: id, toId: deck, relation: 'practice', required: false, reason: a.objective },
        ],
      };
      undo.practice = deck;
    }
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
  } else if (change.kind === 'world') title = change.title;
  const expedition = parseExpedition({ ...e, title, modules: items, connections, plan });
  if (!undo.riftId && undo.added && !(change.kind === 'expand' && change.area)) {
    const local = new Set(modules.filter((m) => !m.area).map((m) => m.id));
    map = chart({ ...expedition, modules: items.filter((m) => local.has(m.key)) }, map.seed, map, anchor.id);
  }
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

// A studied or annotated branch is no longer disposable. An old preview or
// previous tab must never remove a later edit or an unrelated coastline.
export function blockedRiftUndo(w: World) {
  const u = w.undo;
  if (!u?.riftId) return;
  if (
    w.chart?.rift?.id !== u.riftId ||
    revision(w) !== u.appliedRevision ||
    w.requests?.[w.requests.length - 1] !== u.riftId
  )
    return 'The map has changed. This extension cannot be undone.';
  const stop = w.modules.find((m) => m.id === u.added);
  if (
    u.added &&
    (!stop ||
      stop.edited ||
      stop.studyNote ||
      stop.completed ||
      stop.mastery ||
      w.history.some((entry) => entry.moduleId === u.added))
  )
    return 'This extension contains saved work. It is protected from undo.';
}

export function blockedUndo(w: World) {
  const u = w.undo;
  if (!u || u.riftId) return blockedRiftUndo(w);
  for (const id of [u.added, u.practice]) {
    if (!id) continue;
    const stop = w.modules.find(m => m.id === id);
    if (!stop || stop.completed || stop.mastery || stop.studyNote || stop.edited ||
        w.history.some(event => event.moduleId === id)) {
      return 'This branch has saved work. Undo would remove it.';
    }
  }
}

// Recheck the latest snapshot at commit time. Legacy story rollback uses
// undoPatch directly to unwind the encounter and its temporary branch.
export function undoDiscovery(w: World): World {
  return blockedUndo(w) ? w : undoPatch(w);
}

// Only roll back the last structural change. Never rewind another stop's score or notes.
export function undoPatch(w: World): World {
  const u = w.undo,
    e = w.expedition?.expedition;
  if (!u || !e || blockedRiftUndo(w)) return w;
  const keep = (id: string) => id !== u.added && id !== u.practice;
  const plan = { ...u.before, revision: revision(w) + 1 };
  const expedition = parseExpedition({
    ...e,
    title: u.title,
    plan,
    modules: e.modules
      .filter((m) => keep(m.key))
      .map((m) =>
        m.key === u.anchorId
          ? u.intro && m.type === 'overview'
            ? { ...m, config: { ...m.config, introduction: u.intro } }
            : { ...m, title: u.oldTitle }
          : m,
      ),
    connections: e.connections.filter((c) => keep(c.target) && keep(c.source)),
  });
  return {
    ...w,
    undo: undefined,
    title: u.title,
    chart: u.chart,
    modules: w.modules
      .filter((m) => keep(m.id))
      .map((m) =>
        !u.riftId && m.id === u.anchorId
          ? { ...m, title: u.oldTitle, ...(u.intro ? { edited: u.edited } : {}) }
          : m,
      ),
    edges: w.edges.filter((c) => keep(c.target) && keep(c.source)),
    history: w.history.filter((h) => keep(h.moduleId)),
    expedition: { ...w.expedition!, expedition },
  };
}
