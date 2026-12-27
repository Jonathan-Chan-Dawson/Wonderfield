import { hash } from '../map/generation/chart';
import {
  parseExpedition,
  type ExpeditionModule,
  type ExpeditionResult,
  type Plan,
} from '../services/expedition';

const headings = ['Lessons', 'Flashcards', 'Challenges'] as const;
const assets = ['hall', 'archive', 'tower'] as const;
const materials = ['marble', 'copper', 'sandstone'] as const;

function chunks<T>(items: T[], limit: number) {
  const n = Math.min(limit, items.length);
  return Array.from({ length: n }, (_, i) =>
    items.slice(Math.floor((i * items.length) / n), Math.floor(((i + 1) * items.length) / n)),
  );
}

function caption(s: string) {
  return [...s].length <= 80 ? s : [...s].slice(0, 77).join('').trim() + '…';
}

// Split only along existing content boundaries. Preserve each example, answer,
// distractor and introduction. Never pad a short response with invented stops.
function routeStops(m: ExpeditionModule, limit: number): ExpeditionModule[] {
  if (m.type === 'overview')
    return chunks(m.config.sections, limit).map((sections) => ({
      ...m,
      title: caption(sections.map((s) => s.heading).join(' · ')),
      config: { ...m.config, sections },
    }));
  if (m.type === 'flashcards')
    return chunks(m.config.cards, limit).map((cards) => ({
      ...m,
      title: caption(
        cards
          .slice(0, 2)
          .map((c) => c.front)
          .join(' · '),
      ),
      config: { cards },
    }));
  if (m.type === 'quiz')
    return chunks(m.config.questions, limit).map((questions, i) => ({
      ...m,
      title: caption((m.config.questions.length > questions.length ? i + 1 + ' · ' : '') + m.title),
      config: { questions },
    }));
  return [m];
}

/** A local layout of already validated material. Apply once at creation only.
 * Hard prerequisites and unusual payload shapes retain their supplied course. */
export function branching(result: ExpeditionResult, prompt: string): ExpeditionResult {
  const e = result.expedition;
  if (!prompt.trim() || [...prompt].length > 600) return result;
  const groups = [
    e.modules.filter((m) => m.type === 'overview'),
    e.modules.filter((m) => m.type === 'flashcards'),
    e.modules.filter((m) => m.type === 'quiz' || m.type === 'minimax'),
  ];
  if (groups.some((g) => !g.length || g.length > 5)) return result;
  const required = e.connections.filter((c) => c.relationship === 'prerequisite');
  if (groups.some((g) => required.some((c) => c.target === g[0].key))) return result;
  const piecesByKey = new Map<string, string[]>();
  const seed = e.plan?.seed ?? hash(prompt + e.title);
  const lanes = groups.map((group, lane) => {
    let slots = 5;
    let offset = 0;
    const stops = group.flatMap((m, i) => {
      const pieces = routeStops(m, Math.ceil(slots / (group.length - i)));
      slots -= pieces.length;
      const split = pieces.map((piece) => ({ ...piece, key: 'trail-' + lane + '-' + offset++ }));
      piecesByKey.set(
        m.key,
        split.map((s) => s.key),
      );
      return split;
    });
    return stops;
  });
  // Interleave the three entrances for the initial camera and keyboard order.
  const modules = Array.from({ length: 5 }, (_, i) => lanes.flatMap((l) => l.slice(i, i + 1))).flat();
  const regions = lanes.map((lane, i) => {
    const source = e.plan?.regions.find((r) => r.conceptIds.includes(groups[i][0].key));
    return {
      id: 'route-' + i,
      title: headings[i],
      guidingQuestion: source?.guidingQuestion ?? e.objective,
      conceptIds: lane.map((m) => m.key),
      material: source?.material ?? materials[i],
      biome: source?.biome ?? (['meadow', 'wilds', 'frost', 'ancient'] as const)[(seed + i) % 4],
    };
  });
  const links: Plan['links'] = [];
  function join(a: ExpeditionModule, b: ExpeditionModule, reason: string) {
    links.push({ fromId: a.key, toId: b.key, relation: 'related', required: false, reason });
  }
  join(lanes[0][0], lanes[1][0], e.objective);
  join(lanes[0][0], lanes[2][0], e.objective);
  for (const lane of lanes) lane.slice(1).forEach((m, i) => join(lane[i], m, e.objective));
  // A real shortcut where a deck and a challenge cover the same vocabulary.
  // Compare the entire term, never send or display the answer as a hint.
  for (const deck of lanes[1].slice(1)) {
    if (deck.type !== 'flashcards') continue;
    const test = lanes[2]
      .slice(1)
      .find(
        (m) =>
          m.type === 'quiz' &&
          m.config.questions.some((q) => deck.config.cards.some((c) => q.options.includes(c.front))),
      );
    if (test) {
      const earlier = modules.indexOf(deck) < modules.indexOf(test);
      join(earlier ? deck : test, earlier ? test : deck, 'Practice the same terms in a different format.');
      break;
    }
  }
  // Every part of a prerequisite must still precede each dependent part.
  for (const c of required) {
    for (const fromId of piecesByKey.get(c.source)!)
      for (const toId of piecesByKey.get(c.target)!) {
        const edge = links.find((l) => l.fromId === fromId && l.toId === toId);
        if (edge) {
          edge.relation = 'prerequisite';
          edge.required = true;
        } else links.push({ fromId, toId, relation: 'prerequisite', required: true, reason: e.objective });
      }
  }
  if (links.length > 60) return result;
  const landmarks = lanes.flatMap((lane, i) =>
    lane.map((m) => ({
      id: m.key,
      conceptId: m.key,
      activityId: m.key,
      regionId: regions[i].id,
      title: m.title,
      assetKey: m.type === 'minimax' ? 'gate' : assets[i],
      minutes: m.type === 'overview' ? 2 : 1,
    })),
  );
  const plan = {
    ...e.plan,
    id: e.plan?.id ?? 'w-' + seed,
    seed,
    originalGoal: e.plan?.originalGoal ?? prompt,
    schemaVersion: 1,
    generatorVersion: 1,
    revision: 0,
    level: 'beginner',
    scenario: e.plan?.scenario ?? 'restoration',
    regions,
    landmarks,
    links,
    timeBudget: landmarks.reduce((sum, m) => sum + m.minutes, 0),
  };
  const connections = links.map((l) => ({ source: l.fromId, target: l.toId, relationship: l.relation }));
  return { ...result, expedition: parseExpedition({ ...e, modules, connections, plan }) };
}
