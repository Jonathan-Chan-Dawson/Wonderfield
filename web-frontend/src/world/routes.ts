import { hash } from '../map/generation/chart';
import { homeBiome } from '../map/generation/regions';
import { TOPICS } from '../data/topics';
import { parseExpedition, type Expedition, type ExpeditionModule as Activity, type ExpeditionResult, type Plan, type Biome } from '../services/expedition';

export const shapes = {
  archipelago: 'Archipelago', journey: 'Journey', hub: 'Central hub', tree: 'Branching tree',
};
export type WorldOptions = {
  shape: keyof typeof shapes;
  branches: number;
  biome: Biome | 'auto';
  sequential: boolean;
  story: boolean;
};
export const defaults: WorldOptions = {
  shape: 'archipelago', branches: 0, biome: 'auto', sequential: false, story: true,
};
const caption = (title: string) => [...title].length <= 80 ? title : [...title].slice(0, 78).join('').trimEnd() + '…';
type Group = { title: string; items: Activity[]; region?: Plan['regions'][number] };

// Split only with an authored lesson-to-card mapping. Each quiz and its
// answer indexes travel together. Never infer an association from position
// in a provider response.
function lessons(e: Expedition, requested: number): Group[] | undefined {
  const source = TOPICS.find(t => t.title === e.title);
  if (!source || e.plan || e.connections.some(c => c.relationship !== 'practice')) return;
  const units = source.regions.slice(0, 2).flatMap((r, i) =>
    r.lessons.slice(0, i === 0 ? 3 : 2).map(lesson => ({ lesson, region: r })));
  const sections = e.modules.flatMap(m => m.type === 'overview' ? m.config.sections : []);
  const cards = e.modules.flatMap(m => m.type === 'flashcards' ? m.config.cards : []);
  const checks = e.modules.flatMap(m => m.type === 'quiz' ? m.config.questions : []);
  if (units.length !== sections.length || units.length !== checks.length ||
      units.some(({ lesson }, i) => lesson[0] !== sections[i].heading) ||
      units.flatMap(u => u.lesson[3]).length !== cards.length) return;
  const count = Math.max(1, Math.min(requested || 2, units.length, 5));
  let cursor = 0;
  return Array.from({ length: count }, (_, index) => {
    const start = Math.ceil(index * units.length / count);
    const end = Math.ceil((index + 1) * units.length / count);
    const slice = units.slice(start, end);
    const title = caption(slice.length === 1 ? sections[start].heading :
      slice.length === units.length ? e.title :
      slice.every(u => u.region === slice[0].region) ? slice[0].region.title :
      sections[start].heading + ' & ' + sections[end - 1].heading);
    const size = slice.reduce((n,u) => n + u.lesson[3].length, 0);
    const deck = cards.slice(cursor, cursor + size);
    cursor += size;
    return { title, items: [
      { key: 'idea-' + index, title, type: 'overview', config: {
        introduction: slice[0].region.description, sections: sections.slice(start, end),
        ...(slice.some(u => u.lesson[0] === 'The Planets') ? {lab: 'orbit' as const} :
          slice.some(u => u.lesson[0] === 'Linear Regression') ? {lab: 'line' as const} : {}) } },
      { key: 'cards-' + index, title: caption('Recall · ' + title), type: 'flashcards', config: { cards: deck } },
      { key: 'check-' + index, title: caption('Check · ' + title), type: 'quiz', config: { questions: checks.slice(start, end) } },
    ] };
  });
}

function groupsFor(result: ExpeditionResult, count: number): Group[] {
  const e = result.expedition;
  const split = result.origin === 'reviewed' && lessons(e, count);
  if (split) return split;
  const groups: Group[] = [];
  const owners = new Map<string, Group>();
  for (const m of e.modules) {
    const region = e.plan?.regions.find(r => r.conceptIds.includes(m.key));
    const parent = e.connections.find(c => c.target === m.key && owners.has(c.source));
    // A single imported region may contain several lessons. Its practice belongs
    // with the most recent one, not the first overview in that region.
    const same = region && [...groups].reverse().find(g => g.region?.id === region.id);
    let group = m.type === 'overview' ? undefined : same ?? (parent && owners.get(parent.source)) ?? groups[groups.length-1];
    if (!group) {
      group = { title: m.type === 'overview' ? m.title : region?.title ?? m.title, items: [], region };
      groups.push(group);
    }
    group.items.push(m);
    owners.set(m.key, group);
  }
  const n = Math.max(1, Math.min(count || 5, 5, groups.length));
  if (groups.length <= n) return groups;
  return Array.from({ length: n }, (_, i) => {
    const parts = groups.slice(Math.floor(i * groups.length / n), Math.floor((i+1) * groups.length / n));
    return { title: caption(parts.map(g => g.title).join(' & ')), region: parts[0].region,
      items: parts.flatMap(g => g.items) };
  });
}

/** Compile the preview once. Saving and reopening use this exact validated graph.
 * A custom layout never erases authored prerequisite edges or generates extra lessons. */
export function branching(result: ExpeditionResult, prompt: string, options = defaults, compact = false): ExpeditionResult {
  const e = result.expedition;
  if (!prompt.trim() || [...prompt].length > 600 || e.modules.length < 2 ||
      e.modules.length >= 20 || e.modules.some(m => m.key === 'relay') || e.plan?.revision) return result;
  if (compact && options.biome === 'auto' && !options.sequential) return result;
  const groups = compact ? [{ title: e.title, items: e.modules, region: e.plan?.regions[0] }] :
    groupsFor(result, options.branches);
  const seed = e.plan?.seed ?? hash(prompt + e.title);
  const base = options.biome === 'auto' ? e.plan?.regions[0]?.biome ?? homeBiome(e.title, seed) : options.biome;
  const pieces = groups.flatMap(g => g.items);
  const relay: Activity = {
    key: 'relay', title: 'Overview', type: 'overview', config: {
      introduction: e.objective,
      sections: groups.map(g => {
        const lead = g.items[0];
        const section = lead.type === 'overview' ? lead.config.sections[0] : undefined;
        return { heading: g.title, body: section?.body ?? e.description,
          example: section?.example ?? e.objective };
      }),
    },
  };
  const modules = compact ? pieces : [relay, ...pieces];
  const regions: Plan['regions'] = compact ? [] : [{ id: 'home', title: e.title, guidingQuestion: e.objective,
    biome: base, material: 'marble', conceptIds: ['relay'] }];
  const connections: Expedition['connections'] = [];
  const add = (source: string, target: string, relationship: Expedition['connections'][number]['relationship']) => {
    const existing = connections.find(c => c.source === source && c.target === target);
    if (!existing) connections.push({ source, target, relationship });
    else if (relationship === 'prerequisite') existing.relationship = relationship;
  };
  groups.forEach((g, i) => {
    const ids = g.items.map(m => m.key);
    regions.push({ id: compact ? 'home' : 'topic-' + i, title: g.title, conceptIds: ids,
      guidingQuestion: g.region?.guidingQuestion ?? e.objective, material: g.region?.material ?? 'marble',
      biome: options.biome === 'auto' ? g.region?.biome ?? base : base });
    if (!compact) {
      const prev = groups[i-1];
      const from = !i || options.shape === 'archipelago' || options.shape === 'hub' ? 'relay' :
        options.shape === 'tree' ? groups[Math.floor((i-1)/2)].items[0].key : prev.items[prev.items.length-1].key;
      add(from, ids[0], 'related');
    }
    for (let j = 1; j < ids.length; j++)
      add(options.shape === 'journey' || compact ? ids[j-1] : ids[0], ids[j], 'practice');
  });
  const keys = new Set(modules.map(m => m.key));
  for (const c of e.connections) {
    if (!keys.has(c.source) || !keys.has(c.target)) continue;
    if (c.relationship === 'prerequisite' || e.plan || e.modules.some(m => m.type === 'minimax'))
      add(c.source, c.target, c.relationship);
  }
  if (options.sequential) {
    // Stable topological order prevents a backwards dependency in an imported course from forming a cycle.
    const pending = [...modules];
    const ordered: Activity[] = [];
    while (pending.length) {
      const i = pending.findIndex(m => !connections.some(c => c.target === m.key &&
        c.relationship === 'prerequisite' && pending.some(p => p.key === c.source)));
      if (i < 0) return result;
      const [next] = pending.splice(i, 1);
      if (ordered.length) add(ordered[ordered.length-1].key, next.key, 'prerequisite');
      ordered.push(next);
    }
    modules.splice(0, modules.length, ...ordered);
  }
  if (connections.length > 60 || modules.length > 20) return result;
  const landmarks = modules.map(m => ({
    id: m.key, conceptId: m.key, activityId: m.key, title: m.title,
    regionId: regions.find(r => r.conceptIds.includes(m.key))!.id,
    assetKey: m.key === 'relay' ? 'relay' : m.type === 'quiz' ? 'tower' :
      m.type === 'minimax' ? 'gate' : m.type === 'overview' ? 'hall' : 'archive',
    minutes: e.plan?.landmarks.find(l => l.id === m.key)?.minutes ??
      (m.key === 'relay' ? 1 : m.type === 'overview' ? 2 : 1),
  }));
  const plan = {
    id: 'w-' + (compact ? 'quick' : options.shape) + '-' + seed, seed,
    originalGoal: prompt.trim(), schemaVersion: 1, generatorVersion: 1, revision: 0, level: e.difficulty,
    scenario: e.plan?.scenario ?? 'expedition', regions, landmarks,
    timeBudget: landmarks.reduce((n,l) => n + l.minutes, 0),
    links: connections.map(c => ({
      fromId: c.source, toId: c.target, relation: c.relationship, required: c.relationship === 'prerequisite',
      reason: e.plan?.links.find(l => l.fromId === c.source && l.toId === c.target)?.reason ??
        (c.source === 'relay' ? e.objective : 'Apply the idea from ' + modules.find(m => m.key === c.source)!.title),
    })),
  };
  return { ...result, expedition: parseExpedition({ ...e, modules, connections, plan }) };
}
