/// <reference types="vite/client" />

import { connected, visitorURL, postAI } from './visitor.js';
import { liveAIEnabled } from './aiPermission.js';

export type ExpeditionPath = 'quick' | 'full';
export const levels = ['beginner', 'intermediate', 'advanced'] as const;
export type Level = (typeof levels)[number];
export const goals = ['understand', 'practice', 'remember', 'investigate'] as const;
type TeachingPlan = { level?: Level; goal?: (typeof goals)[number] };
export const instruments = ['orbit','line','motion','loop','none'] as const;
export type Instrument = (typeof instruments)[number];
function level(value: unknown): Level {
  return levels.find(l => l === value) ?? invalid();
}

type Section = { heading: string; body: string; example: string };
type Card = { front: string; back: string; explanation?: string };
type Question = { prompt: string; options: string[]; answer: number; explanation: string };
type Node = { key: string; title: string };

export type ExpeditionModule = Node &
  (
    | { type: 'overview'; config: { introduction: string; sections: Section[]; lab?: Instrument } }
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
    level: level(p.level),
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
  difficulty: Level;
  modules: ExpeditionModule[];
  connections: Connection[];
};

type ErrorCode =
  | 'disabled'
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
  disabled: 'Live AI is off in Settings.',
  setup: 'Check the provider key and model in the backend settings.',
  quota: 'Generation allowance reached. Open a starter lesson or try after the limit resets.',
  incomplete: 'The answer was cut short. Try a quick path or a narrower question.',
  busy: 'The provider is busy. Try again in a minute or use a starter lesson.',
  unconfigured: 'The expedition service is unavailable here.',
  input: 'Enter a question between 1 and 600 characters.',
  unsupported: 'The connected server does not support this request. Your draft is still here.',
  timeout: 'The request took too long. Try again with a shorter question.',
  unavailable: 'The expedition service is temporarily unavailable.',
  invalid: 'We couldn’t verify the activity. Try asking about one idea.',
};

export class ExpeditionError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode) {
    super(code === 'setup' && connected() ? 'Check your xKiro key in Settings and try again.' : messages[code]);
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
      const config = fields(item.config, ['introduction', 'sections', 'lab']);
      const lab = config.lab == null ? undefined : instruments.find(id => id === config.lab) ?? invalid();
      return {
        ...node,
        type: item.type,
        config: { introduction: text(config.introduction), sections: list(config.sections, 1, 12, section), ...(lab && {lab}) },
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
  const difficulty = level(world.difficulty);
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
  const plan = world.plan == null ? undefined : parsePlan(world.plan, modules, connections);
  if (plan && plan.level !== difficulty) invalid();
  return {
    ...(plan && { plan }),
    title: text(world.title, 80),
    description: text(world.description),
    objective: text(world.objective),
    difficulty,
    modules,
    connections,
  };
}

export type ExpeditionOrigin = 'reviewed' | 'provider' | 'unknown' | 'local';
export type ExpeditionResult = { expedition: Expedition; origin: ExpeditionOrigin };

export type StudyKind = 'overview' | 'flashcards' | 'quiz';
export const axes = {
  approach: ['adaptive', 'direct', 'guided'],
  tone: ['curious', 'warm', 'calm'],
  challenge: ['gentle', 'balanced', 'challenging'],
  creativity: ['grounded', 'balanced', 'imaginative'],
} as const;
export type Choices = { [K in keyof typeof axes]: (typeof axes)[K][number] };
export type Guide = Partial<Choices> & {
  style: 'direct' | 'coach' | 'rival' | 'clumsy';
  humor: boolean;
  length?: 'brief' | 'standard' | 'detailed';
};
export type StudyGuide = Guide;
export type Strategy = 'example' | 'contrast' | 'step';
type Method = import('../common/Thinking').Move | null;
export type Refinement = {
  requestId: string;
  target: string;
  revision: number;
  section: Section;
  field: 'body' | 'example';
  action: 'shorten' | 'simplify' | 'another' | 'custom';
};

const timeoutMs = 45_000;

// Read at the request boundary too. A menu may have been opened before the
// user switched off Live AI in another tab or in the overlay.
export async function providerAvailable(signal: AbortSignal) {
  if (!liveAIEnabled()) return false;
  if (connected()) return 'xKiro';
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

// Older servers reject unknown keys. Check the actual selected value in
// each optional enum independently, even if other settings are supported.
const guideFields = ['length', 'approach', 'tone', 'challenge', 'creativity'] as const;
const guideValues = { ...axes, length: ['brief', 'standard', 'detailed'] };
function checkGuide(guide: Guide) {
  const values = fields(guide, ['style', 'humor', ...guideFields]);
  if (typeof values.humor !== 'boolean' || !['direct', 'coach', 'rival', 'clumsy'].includes(guide.style))
    invalid();
  for (const key of guideFields) {
    if (values[key] != null && !guideValues[key].some((choice) => choice === values[key])) invalid();
  }
}
const methods: Strategy[] = ['example', 'contrast', 'step'];
type EnumField = { enum?: unknown; anyOf?: { enum?: unknown }[] };
function values(field?: EnumField): string[] {
  const options = field?.enum ?? field?.anyOf?.find((item) => Array.isArray(item?.enum))?.enum;
  return Array.isArray(options) ? options.filter((x) => typeof x === 'string') : [];
}
function capabilities(schemas: Record<string, { properties?: Record<string, EnumField> }> | undefined) {
  const fields = schemas?.Guide?.properties;
  const request = schemas?.Request?.properties;
  const standalone = request ? !!(request.activity && request.context) : undefined;
  const guide = Object.fromEntries(guideFields.map((k) => [k, values(fields?.[k])]));
  return {
    guide,
    standalone,
    length: ['brief', 'standard', 'detailed'].every((value) => guide.length.includes(value)),
    strategies: standalone ? methods.filter((x) => values(request?.strategy).includes(x)) : [],
  };
}
let supported: ReturnType<typeof capabilities> | undefined;
export async function teachingSupport(signal: AbortSignal) {
  if (!liveAIEnabled()) return;
  try {
    const url = connected() ? visitorURL('schema') : apiEndpoint();
    if (!connected()) url.pathname = url.pathname.replace(/\/api\/v1\/worlds\/generate$/, '/openapi.json');
    const response = await fetch(url, { signal, redirect: 'error', credentials: connected() ? 'same-origin' : 'omit', cache: 'no-store' });
    if (response.ok) {
      const result = capabilities((await response.json())?.components?.schemas);
      if (!signal.aborted && liveAIEnabled()) return (supported = result);
    }
  } catch {
    /* Unknown support leaves ordinary requests available. */
  }
  if (!signal.aborted) supported = undefined;
}
export async function supportsGuideLength(signal: AbortSignal) {
  return !!(await teachingSupport(signal))?.length;
}

export function apiEndpoint(path: 'worlds/generate' | 'beacons/suggestions' = 'worlds/generate'): URL {
  if (connected()) return visitorURL(path === 'worlds/generate' ? 'generate' : 'suggest');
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
    url.pathname = url.pathname.replace(/\/+$/, '') + '/api/v1/' + path;
    return url;
  } catch {
    throw new ExpeditionError('unconfigured');
  }
}

export async function requestExpeditionResult(
  prompt: string,
  path: ExpeditionPath,
  signal?: AbortSignal,
  guide?: StudyGuide,
  options?:
    | (TeachingPlan & { activity: StudyKind; move?: Method; context?: string; strategy?: Strategy })
    | { activity: 'overview'; refine: Refinement }
    | (TeachingPlan & {
        wonderverse: true;
        topics?: number;
        move?: Method;
        focus?: {
          anchorId: string;
          topic: string;
          title: string;
          intent: 'ask' | 'expand';
          activity: 'overview' | 'flashcards' | 'quiz';
          revision: number;
          requestId: string;
        };
      }),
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
    if (!liveAIEnabled()) throw new ExpeditionError('disabled');
    const strategy = options && 'strategy' in options ? options.strategy : undefined;
    if (options && 'level' in options && options.level !== undefined) level(options.level);
    if (options && 'goal' in options && options.goal !== undefined && !goals.includes(options.goal)) invalid();
    if (options && 'topics' in options && options.topics !== undefined &&
        (!Number.isInteger(options.topics) || options.topics < 1 || options.topics > 5 ||
         options.focus || (path === 'quick' && options.topics !== 1))) invalid();
    if (guide !== undefined) checkGuide(guide);
    if (
      strategy != null &&
      (!methods.includes(strategy) ||
        !options ||
        !('activity' in options) ||
        options.activity !== 'overview' ||
        path !== 'quick' ||
        'refine' in options ||
        'focus' in options ||
        'wonderverse' in options)
    )
      invalid();
    if (options && 'context' in options && options.context != null) text(options.context);
    if (strategy || guideFields.some((field) => guide?.[field] !== undefined)) {
      const caps = supported ?? (await teachingSupport(controller.signal));
      if (strategy && !caps?.strategies.includes(strategy)) throw new ExpeditionError('unsupported');
      if (guide) {
        const choices = guide;
        const extras = guideFields.flatMap((field) => {
          const value = choices[field];
          return value && caps?.guide[field].includes(value) ? [[field, value]] : [];
        });
        guide = { style: choices.style, humor: choices.humor, ...Object.fromEntries(extras) };
      }
    }
    if (options && 'activity' in options && supported?.standalone === false)
      throw new ExpeditionError('unsupported');
    if (!liveAIEnabled()) throw new ExpeditionError('disabled');
    controller.signal.throwIfAborted();
    const response = await postAI(endpoint, JSON.stringify({ prompt: question, path, guide, ...options }), controller.signal);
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
    if (!liveAIEnabled()) throw new ExpeditionError('disabled');
    signal?.throwIfAborted();
    const source = response.headers.get('X-Wonderfield-Source');
    const origin = source === 'reviewed' || source === 'provider' ? source : 'unknown';
    const expedition = parseExpedition(body);
    if (origin === 'provider') {
      checkGeneratedActivities(expedition);
      if (options && 'topics' in options && options.topics && !/\b(?:mini[- ]?max|min[- ]max|game trees?)\b/i.test(question)) {
        const groups = expedition.plan?.regions;
        if (groups?.length !== options.topics || expedition.modules.length !== options.topics * 3 ||
            groups.some(r => r.conceptIds.map(id => expedition.modules.find(m => m.key === id)?.type)
              .join(',') !== 'overview,flashcards,quiz')) invalid();
      }
      if (options && 'level' in options && options.level && expedition.difficulty !== options.level) invalid();
      const single =
        options && ('focus' in options ? options.focus : 'activity' in options && !('refine' in options));
      const [first] = expedition.modules;
      if (single && first.type === 'overview') {
        const answer = first.config.introduction;
        if (
          strategy &&
          options &&
          'context' in options &&
          answer.replace(/\s+/g, ' ') === options.context?.trim().replace(/\s+/g, ' ')
        )
          invalid();
        if (oneSentence(question) && /[.!?]\s+\S/.test(answer)) invalid();
        if (hintOnly(question)) {
          const text = [
            first.title,
            answer,
            ...first.config.sections.flatMap((s) => [s.heading, s.body, s.example]),
          ];
          const solution =
            /\b(?:(?:final answer|solution|answer)\s*(?:is\b|[:=])|(?:so|therefore|hence)[, ]+\s*[a-z]\s*=\s*[-+]?\d)/i;
          if (text.some((s) => solution.test(s))) invalid();
        }
      }
    }
    // A focused preview can become an AI discovery in an otherwise reviewed world.
    // Reject an unlabeled fallback or an unrelated route before it can be kept.
    if (options && 'focus' in options && options.focus) {
      if (
        origin !== 'provider' ||
        !expedition.plan ||
        expedition.modules.length !== 1 ||
        expedition.modules[0].type !== options.focus.activity
      )
        invalid();
    }
    return { expedition, origin };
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

// Apply generation-only checks at the network boundary. Existing saves and
// reviewed decks can contain larger sets and still use the original reader.
function checkGeneratedActivities({ modules, description }: Expedition) {
  const visible = (s: string) => s.replace(/\s+/g, ' ');
  for (const item of modules) {
    if (item.type === 'flashcards') {
      const { cards } = item.config;
      if (
        cards.length < 2 ||
        cards.length > 5 ||
        new Set(cards.map((c) => visible(c.front))).size !== cards.length ||
        cards.some((c) => visible(c.front) === visible(c.back))
      )
        invalid();
    } else if (item.type === 'quiz') {
      const { questions } = item.config;
      for (const { options, prompt } of questions) {
        if (options.some((option) => /^(?:no idea|i don['’]t know|not sure)\.?$/i.test(option))) invalid();
        if (
          options.every((option) => /^-?\d{1,9}(?:\.\d{1,6})?$/.test(option)) &&
          !/\b(?:precision|decimal places?|significant|format|round\w*)\b/i.test(prompt) &&
          new Set(options.map(Number)).size !== options.length
        )
          invalid();
      }
      if (
        questions.length < 2 ||
        questions.length > 4 ||
        new Set(questions.map((q) => q.prompt)).size !== questions.length ||
        questions.some(
          (q) =>
            new Set(q.options.map(visible)).size !== q.options.length ||
            visible(q.explanation) === visible(q.options[q.answer]),
        )
      )
        invalid();
    } else if (item.type === 'overview') {
      if (
        [description, item.config.introduction].some((lead) =>
          /^(?:Earth['’]s (?:tilted orbit|orbital tilt) causes? (?:the )?seasons|one hemisphere always tilts toward the sun)[.!]?$/i.test(
            lead.trim(),
          ),
        )
      )
        invalid();
      const { sections } = item.config;
      if (
        sections.length > 3 ||
        sections.some((s) => s.body === s.example) ||
        new Set(sections.map((s) => s.heading.toLowerCase())).size !== sections.length
      )
        invalid();
    }
  }
}

type StudyOptions = { guide?: StudyGuide; move?: Method; context?: string; strategy?: Strategy };

/** Only pass an excerpt explicitly selected for this request. No history or retry. */
export async function requestStudyModule(
  prompt: string,
  activity: StudyKind,
  signal?: AbortSignal,
  preferences?: StudyOptions,
) {
  const context = preferences?.context?.trim() || undefined;
  if (context && [...context].length > 600) throw new ExpeditionError('input');
  const { expedition, origin } = await requestExpeditionResult(prompt, 'quick', signal, preferences?.guide, {
    activity,
    move: preferences?.move,
    strategy: preferences?.strategy,
    context,
  });
  const [module] = expedition.modules;
  if (origin !== 'provider' || expedition.plan || expedition.modules.length !== 1 || module.type !== activity)
    invalid();
  return { module, origin } as const;
}

// Match requests for help, not subject vocabulary such as a Python type hint.
// Shared cases in tests/teaching.json also exercise the provider instructions.
export const hintOnly = (question: string) =>
  /(?:^|[.!?]\s*)(?:please[ ,]+)?(?:any (?:hints?|clues?|nudges?)(?=\s*(?:$|[.,!?:]|please\b|for\b))|(?:can|could|would) you (?:give|offer) (?:a|one|another) (?:hint|clue|nudge)\b(?! of\b)|(?:don['’]t|do not) solve (?:it|this)(?=\s*(?:$|[.,!?:]|please\b|for me\b)))/i.test(question) ||
  /\b(?:hint only|no spoilers?|without (?:giving (?:away )?|revealing )?(?:the |an )?(?:answer|solution)|(?:don['’]t|do not) (?:tell me|give me|reveal) (?:the )?(?:answer|solution))\b/i.test(
    question,
  ) ||
  /\b(?:give me|(?:can|could|may) i (?:get|have)|just|only|i need|i want) (?:a |one |another )?(?:small |little |first |second |more |next )?(?:hint|clue|nudge)\b(?! of\b)/i.test(
    question,
  ) ||
  /(?:^|[.!?]\s*)(?:please[ ,]+)?(?:a |another |one more |next )?(?:hint|clue|nudge)\b(?=\s*(?:$|[.,!?:]|please\b|for\b|at the next step\b))/i.test(
    question,
  );

export const oneSentence = (question: string) => /\b(?:one|1|single)[ -]sentence\b/i.test(question);

/** Keep examples for ordinary answers, including caveats and explicitly requested worked steps. */
export async function requestStudyAnswer(prompt: string, signal?: AbortSignal, preferences?: StudyOptions) {
  const result = await requestStudyModule(prompt, 'overview', signal, preferences);
  if (result.module.type !== 'overview') invalid();
  const { introduction, sections } = result.module.config;
  return {
    answer: introduction,
    sections: hintOnly(prompt) || oneSentence(prompt) ? [] : sections,
    origin: result.origin,
  };
}

/** A proposal never carries private work or the authority to change a different paragraph. */
export async function requestRefinement(prompt: string, edit: Refinement, signal?: AbortSignal) {
  const { field, action } = edit;
  if (
    !['body', 'example'].includes(field) ||
    !['shorten', 'simplify', 'another', 'custom'].includes(action) ||
    (action === 'another' && field !== 'example')
  )
    invalid();
  const refine = {
    requestId: key(edit.requestId),
    target: key(edit.target),
    revision: integer(edit.revision, 0, 2147483647),
    section: section(edit.section),
    field,
    action,
  };
  const { expedition, origin } = await requestExpeditionResult(prompt, 'quick', signal, undefined, {
    activity: 'overview',
    refine,
  });
  const [module] = expedition.modules;
  if (
    origin !== 'provider' ||
    expedition.plan ||
    expedition.modules.length !== 1 ||
    module.type !== 'overview' ||
    module.key !== refine.requestId ||
    module.title !== refine.target ||
    module.config.sections.length !== 1
  )
    invalid();
  const [proposed] = module.config.sections;
  const keep = field === 'body' ? 'example' : 'body';
  const visible = (s: string) => s.replace(/\s+/g, ' ');
  const replacement = proposed[field];
  if (
    proposed.heading !== refine.section.heading ||
    proposed[keep] !== refine.section[keep] ||
    [refine.section.body, refine.section.example].map(visible).includes(visible(replacement)) ||
    (action === 'shorten' && [...replacement].length >= [...refine.section[field]].length)
  )
    invalid();
  return { ...refine, replacement, origin };
}

export async function requestExpedition(
  prompt: string,
  path: ExpeditionPath,
  signal?: AbortSignal,
): Promise<Expedition> {
  return (await requestExpeditionResult(prompt, path, signal)).expedition;
}
