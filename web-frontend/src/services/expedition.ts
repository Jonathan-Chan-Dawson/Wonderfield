/// <reference types="vite/client" />

import type { Guide } from './guide';

export type ExpeditionPath = 'quick' | 'full';

type Section = { heading: string; body: string; example: string };
type Card = { front: string; back: string; explanation?: string };
type Question = { prompt: string; options: string[]; answer: number; explanation: string };
type Node = { key: string; title: string };

export type ExpeditionModule = Node &
  (
    | { type: 'overview'; config: { introduction: string; sections: Section[] } }
    | { type: 'flashcards'; config: { cards: Card[] } }
    | { type: 'quiz'; config: { questions: Question[] } }
    | { type: 'minimax'; config: { scores: [number, number, number, number] } }
  );

type Relationship = 'related' | 'practice' | 'prerequisite';
type Connection = { source: string; target: string; relationship: Relationship };

// Stable wire keys shared by newly generated regions, discoveries and v1 saves.
export const BIOME_KEYS = [
  'meadow',
  'frost',
  'basalt',
  'ancient',
  'volcano',
  'desert',
  'cosmic',
  'fungal',
  'machine',
  'sunken',
  'arcane',
  'sky',
  'wilds',
  'mirror',
] as const;
export type Biome = (typeof BIOME_KEYS)[number];

export type Plan = ReturnType<typeof parsePlan>;
function cosmetic<T extends string>(v: unknown, choices: readonly T[]): T {
  if (typeof v !== 'string') invalid();
  return choices.find((c) => c === v) ?? choices[0];
}
function parsePlan(value: unknown, modules: ExpeditionModule[], edges: Connection[]) {
  const p = fields(value, [
    'id',
    'schemaVersion',
    'generatorVersion',
    'seed',
    'revision',
    'originalGoal',
    'level',
    'timeBudget',
    'scenario',
    'regions',
    'landmarks',
    'links',
  ]);
  if (
    p.schemaVersion !== 1 ||
    p.generatorVersion !== 1 ||
    p.level !== 'beginner' ||
    (p.scenario !== 'restoration' && p.scenario !== 'expedition')
  )
    invalid();
  const regions = list(p.regions, 1, 20, (v) => {
    const r = fields(v, ['id', 'title', 'guidingQuestion', 'biome', 'material', 'conceptIds']);
    return {
      id: key(r.id),
      title: text(r.title, 80),
      guidingQuestion: text(r.guidingQuestion),
      biome: cosmetic(r.biome, BIOME_KEYS),
      material: cosmetic(r.material, ['marble', 'copper', 'sandstone'] as const),
      conceptIds: list(r.conceptIds, 1, 20, key),
    };
  });
  const landmarks = list(p.landmarks, 1, 20, (v) => {
    const l = fields(v, ['id', 'regionId', 'conceptId', 'activityId', 'assetKey', 'title', 'minutes']);
    const id = key(l.id);
    if (
      l.activityId !== id ||
      l.conceptId !== id ||
      !regions.some((r) => r.id === l.regionId && r.conceptIds.includes(id))
    )
      invalid();
    return {
      id,
      regionId: key(l.regionId),
      conceptId: id,
      activityId: id,
      assetKey: cosmetic(l.assetKey, ['hall', 'archive', 'tower', 'gate', 'relay'] as const),
      title: text(l.title, 80),
      minutes: integer(l.minutes, 1, 60),
    };
  });
  const ids = modules
    .map((m) => m.key)
    .sort()
    .join(',');
  if (
    new Set(regions.map((r) => r.id)).size !== regions.length ||
    regions
      .flatMap((r) => r.conceptIds)
      .sort()
      .join(',') !== ids ||
    landmarks
      .map((l) => l.id)
      .sort()
      .join(',') !== ids
  )
    invalid();
  let index = 0;
  const links = list(p.links, edges.length, edges.length, (v) => {
    const l = fields(v, ['fromId', 'toId', 'relation', 'reason', 'required']),
      e = edges[index++];
    if (
      l.fromId !== e.source ||
      l.toId !== e.target ||
      l.relation !== e.relationship ||
      l.required !== (e.relationship === 'prerequisite')
    )
      invalid();
    return {
      fromId: e.source,
      toId: e.target,
      relation: e.relationship,
      required: e.relationship === 'prerequisite',
      reason: text(l.reason),
    };
  });
  return {
    id: key(p.id),
    schemaVersion: 1,
    generatorVersion: 1,
    seed: integer(p.seed, 0, 4294967295),
    revision: integer(p.revision, 0, 1000000),
    originalGoal: text(p.originalGoal),
    level: 'beginner',
    timeBudget: integer(p.timeBudget, 1, 1200),
    scenario: p.scenario as 'restoration' | 'expedition',
    regions,
    landmarks,
    links,
  };
}

export type Expedition = {
  plan?: Plan;
  title: string;
  description: string;
  objective: string;
  difficulty: 'beginner';
  modules: ExpeditionModule[];
  connections: Connection[];
};

type ErrorCode =
  | 'setup'
  | 'quota'
  | 'incomplete'
  | 'busy'
  | 'unconfigured'
  | 'input'
  | 'unsupported'
  | 'timeout'
  | 'unavailable'
  | 'invalid';
const messages: Record<ErrorCode, string> = {
  setup: 'Check the provider key and model in the backend settings.',
  quota: 'Generation allowance reached. Open a starter lesson or try after the limit resets.',
  incomplete: 'The answer was cut short. Try a quick path or a narrower question.',
  busy: 'The provider is busy. Try again in a minute or use a starter lesson.',
  unconfigured: 'The expedition service is unavailable here.',
  input: 'Enter a question between 1 and 600 characters.',
  unsupported: 'The reviewed expedition catalog covers Python and minimax.',
  timeout: 'The expedition request took too long.',
  unavailable: 'The expedition service is temporarily unavailable.',
  invalid: 'The expedition could not be verified.',
};

export class ExpeditionError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode) {
    super(messages[code]);
    this.name = 'ExpeditionError';
    this.code = code;
  }
}

function invalid(): never {
  throw new ExpeditionError('invalid');
}

function fields(value: unknown, keys: readonly string[]): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid();
  if (Object.keys(value).some((key) => !keys.includes(key))) invalid();
  return value as Record<string, unknown>;
}

function text(value: unknown, max = 600): string {
  if (typeof value !== 'string') invalid();
  const trimmed = value.trim();
  if (/<\s*\/?[a-z][^>]*>|javascript\s*:|\x00/i.test(trimmed)) invalid();
  if (!trimmed || [...trimmed].length > max) invalid();
  return trimmed;
}

function key(value: unknown): string {
  if (typeof value !== 'string' || !/^[a-z][a-z0-9-]{0,39}$/.test(value) || value.trim() !== value) invalid();
  return value;
}

function list<T>(value: unknown, min: number, max: number, parse: (item: unknown) => T): T[] {
  if (!Array.isArray(value) || value.length < min || value.length > max) invalid();
  return Array.from(value, parse);
}

function integer(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) invalid();
  return value;
}

function section(value: unknown): Section {
  const item = fields(value, ['heading', 'body', 'example']);
  return { heading: text(item.heading), body: text(item.body), example: text(item.example) };
}

function card(value: unknown): Card {
  const item = fields(value, ['front', 'back', 'explanation']);
  return {
    front: text(item.front),
    back: text(item.back),
    ...(item.explanation == null ? {} : { explanation: text(item.explanation) }),
  };
}

function question(value: unknown): Question {
  const item = fields(value, ['prompt', 'options', 'answer', 'explanation']);
  const options = list(item.options, 2, 6, (option) => text(option));
  if (new Set(options).size !== options.length) invalid();
  return {
    prompt: text(item.prompt),
    options,
    answer: integer(item.answer, 0, options.length - 1),
    explanation: text(item.explanation),
  };
}

function module(value: unknown): ExpeditionModule {
  const item = fields(value, ['key', 'title', 'type', 'config']);
  const node = { key: key(item.key), title: text(item.title, 80) };
  switch (item.type) {
    case 'overview': {
      const config = fields(item.config, ['introduction', 'sections']);
      return {
        ...node,
        type: item.type,
        config: { introduction: text(config.introduction), sections: list(config.sections, 1, 12, section) },
      };
    }
    case 'flashcards': {
      const config = fields(item.config, ['cards']);
      return { ...node, type: item.type, config: { cards: list(config.cards, 1, 30, card) } };
    }
    case 'quiz': {
      const config = fields(item.config, ['questions']);
      return { ...node, type: item.type, config: { questions: list(config.questions, 1, 20, question) } };
    }
    case 'minimax': {
      const config = fields(item.config, ['scores']);
      const [first, second, third, fourth] = list(config.scores, 4, 4, (score) => integer(score, -9, 9));
      return { ...node, type: item.type, config: { scores: [first, second, third, fourth] } };
    }
    default:
      return invalid();
  }
}

function connection(value: unknown): Connection {
  const item = fields(value, ['source', 'target', 'relationship']);
  if (
    item.relationship !== 'related' &&
    item.relationship !== 'practice' &&
    item.relationship !== 'prerequisite'
  )
    invalid();
  return { source: key(item.source), target: key(item.target), relationship: item.relationship };
}

/** Convert untrusted v1 response data into renderer inputs. Wire identities survive validation. */
export function parseExpedition(value: unknown): Expedition {
  const world = fields(value, [
    'title',
    'description',
    'objective',
    'difficulty',
    'modules',
    'connections',
    'plan',
  ]);
  if (world.difficulty !== 'beginner') invalid();
  const modules = list(world.modules, 1, 20, module);
  const connections = list(world.connections, 0, 60, connection);
  const moduleKeys = new Set(modules.map((item) => item.key));
  if (moduleKeys.size !== modules.length) invalid();
  if (
    connections.some(
      (edge) => edge.source === edge.target || !moduleKeys.has(edge.source) || !moduleKeys.has(edge.target),
    )
  )
    invalid();
  const remaining = new Set(moduleKeys);
  while (remaining.size) {
    const blocked = new Set(
      connections
        .filter((c) => c.relationship === 'prerequisite' && remaining.has(c.source))
        .map((c) => c.target),
    );
    const ready = [...remaining].filter((k) => !blocked.has(k));
    if (!ready.length) invalid();
    ready.forEach((k) => remaining.delete(k));
  }
  return {
    ...(world.plan == null ? {} : { plan: parsePlan(world.plan, modules, connections) }),
    title: text(world.title, 80),
    description: text(world.description),
    objective: text(world.objective),
    difficulty: world.difficulty,
    modules,
    connections,
  };
}

export type ExpeditionOrigin = 'reviewed' | 'provider' | 'unknown';
export type ExpeditionResult = { expedition: Expedition; origin: ExpeditionOrigin };

const timeoutMs = 45_000;

export async function providerAvailable(signal: AbortSignal) {
  try {
    const url = apiEndpoint();
    url.pathname = url.pathname.slice(0, -'/api/v1/worlds/generate'.length) + '/health';
    const response = await fetch(url, { signal, redirect: 'error', cache: 'no-store' });
    if (!response.ok) return false;
    const health = await response.json();
    if (health.mode !== 'provider') return false;
    return health.provider === 'xkiro'
      ? 'xKiro'
      : health.provider === 'kiro'
        ? 'Kiro'
        : health.provider === 'openai'
          ? 'OpenAI'
          : 'AI';
  } catch {
    return false;
  }
}

function apiEndpoint(): URL {
  const base = import.meta.env?.VITE_API_URL?.trim() || (import.meta.env?.DEV ? 'http://localhost:8000' : '');
  try {
    const url = new URL(base);
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      throw new ExpeditionError('unconfigured');
    }
    url.pathname = url.pathname.replace(/\/+$/, '') + '/api/v1/worlds/generate';
    return url;
  } catch {
    throw new ExpeditionError('unconfigured');
  }
}

export async function requestExpeditionResult(
  prompt: string,
  path: ExpeditionPath,
  signal?: AbortSignal,
  guide?: Guide,
  options?: {
    wonderverse: true;
    move?: import('../common/Thinking').Move;
    focus?: {
      anchorId: string;
      topic: string;
      title: string;
      intent: 'ask' | 'expand';
      activity: 'overview' | 'flashcards' | 'quiz';
      revision: number;
      requestId: string;
    };
  },
): Promise<ExpeditionResult> {
  signal?.throwIfAborted();
  const question = prompt.trim();
  if (!question || [...question].length > 600) throw new ExpeditionError('input');
  const endpoint = apiEndpoint();
  const controller = new AbortController();
  const cancel = () => controller.abort(signal?.reason);
  signal?.addEventListener('abort', cancel, { once: true });
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: question, path, guide, ...options }),
      redirect: 'error',
      signal: controller.signal,
    });
    if (response.status === 504) throw new ExpeditionError('timeout');
    if (!response.ok) {
      // Never display arbitrary upstream error text.
      const code = response.headers.get('X-Wonderfield-Error');
      if (
        code === 'setup' ||
        code === 'quota' ||
        code === 'incomplete' ||
        code === 'invalid' ||
        code === 'busy'
      )
        throw new ExpeditionError(code);
      throw new ExpeditionError(response.status === 422 ? 'unsupported' : 'unavailable');
    }
    const body: unknown = await response.json();
    signal?.throwIfAborted();
    const source = response.headers.get('X-Wonderfield-Source');
    const origin = source === 'reviewed' || source === 'provider' ? source : 'unknown';
    return { expedition: parseExpedition(body), origin };
  } catch (error) {
    signal?.throwIfAborted();
    if (timedOut) throw new ExpeditionError('timeout');
    if (error instanceof ExpeditionError) throw error;
    if (error instanceof SyntaxError) invalid();
    throw new ExpeditionError('unavailable');
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', cancel);
  }
}

export async function requestExpedition(
  prompt: string,
  path: ExpeditionPath,
  signal?: AbortSignal,
): Promise<Expedition> {
  return (await requestExpeditionResult(prompt, path, signal)).expedition;
}
