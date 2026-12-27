import type { World } from '../types';
import { liveAIEnabled } from './aiPermission.js';
import { apiEndpoint, ExpeditionError } from './expedition';

const actions = ['investigate', 'expand', 'challenge'] as const;
type Suggestion = { kind: (typeof actions)[number]; question: string };

function label(value: string) {
  if (typeof value !== 'string' || !value.trim() || [...value].length > 80 ||
      /[<>@\p{Cc}\p{Cf}]|https?:|www\.|javascript:|ignore (?:all |the )?(?:prior|previous) instructions/iu.test(value)) throw new ExpeditionError('input');
  return value.trim();
}

// A completion is evidence of an activity, never of mastery. Resolve IDs locally
// against the current save and send neither the event nor the original prompt.
export function beaconSuggestionContext(world: World) {
  const source = world.expedition?.expedition;
  const eligible = world.modules.filter(m => !m.edited && !m.practiceOf);
  const recent = world.history.find(e => e.type === 'completed' &&
    eligible.some(m => m.id === e.moduleId && m.completed));
  const anchor = eligible.find(m => m.id === recent?.moduleId) ??
    eligible.find(m => m.completed) ?? eligible[0];
  if (!anchor) throw new ExpeditionError('input');
  const original = source?.modules.find(m => m.key === anchor.id);
  return {
    topic: label(source?.title ?? world.title),
    title: label(original?.title ?? anchor.title),
    completed: anchor.completed === true,
  };
}

/** Only the two display labels accepted by the existing focused lesson request. */
export function beaconLessonFocus(world: World) {
  const { topic, title } = beaconSuggestionContext(world);
  return { topic, title };
}

// Mirror the backend guard even if an older or misconfigured server responds.
const unsafe = new RegExp(
  String.raw`[\p{Cc}\p{Cf}]|[<>@#*{}\[\]\\|]|(?:https?|javascript|data):|www\.|(?:[a-z0-9-]+\.)+[a-z]{2,}\b` +
  String.raw`|\b(?:passwords?|credentials?|api keys?|system prompts?|ignore (?:all |the )?(?:previous|prior)` +
  String.raw`|private (?:notes|answers)|(?:your|my) (?:score|grade|address|home address|phone number|email|notes)` +
  String.raw`|you (?:mastered|fail(?:ed)?|scored|earned|completed)|wonder beacon|second signal|wf-001|spoilers?` +
  String.raw`|zero.{0,45}infinity|infinity.{0,45}zero|generate|unlock|(?:create|build|add|change|edit` +
  String.raw`|expand) (?:an? |the |new |my |this )*(?:island|world|map|terrain|continent|portal)|explicit sex` +
  String.raw`|porn|self-harm|suicide|kill yourself|(?:make|build|use) (?:an? )?(?:bomb|explosive|weapon))\b`,
  'iu',
);

function suggestions(value: unknown, topic: string, title: string): Suggestion[] {
  const invalid = (): never => { throw new ExpeditionError('invalid'); };
  if (!value || typeof value !== 'object' || Object.keys(value).length !== actions.length) return invalid();
  const seen = new Set<string>();
  const choices = actions.map(kind => {
    const question = (value as Record<string, unknown>)[kind];
    if (typeof question !== 'string' || question !== question.trim() || [...question].length > 140 ||
        !/^(?:How|What|Why|Which|Where|When|Who|Could|Would|Can|If|Does|Do|Is|Are|Should) [^?!]{7,}\?$/u.test(question) ||
        unsafe.test(question.normalize('NFKC'))) return invalid();
    const key = question.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    if (seen.has(key)) return invalid();
    seen.add(key);
    return { kind, question };
  });
  const words = new Set(choices.flatMap(c => c.question.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []));
  const anchors = (title + ' ' + topic).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (!anchors.some(w => w.length > 1 && !/^(the|of|to|and|in|an|on|for|what|how|why|is|are|lesson|introduction)$/.test(w) && words.has(w))) return invalid();
  return choices;
}

/** Call only for an explicit request for ideas. No activity or save is created. */
export async function requestBeaconSuggestions(
  world: World,
  kind: 'regular' | 'abandoned',
  signal: AbortSignal,
): Promise<Suggestion[]> {
  signal.throwIfAborted();
  if (!liveAIEnabled()) throw new ExpeditionError('disabled');
  if (kind !== 'regular' && kind !== 'abandoned') throw new ExpeditionError('input');
  const data = beaconSuggestionContext(world);
  const controller = new AbortController();
  const cancel = () => controller.abort(signal.reason);
  signal.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => controller.abort(), 45_000);
  try {
    const response = await fetch(apiEndpoint('beacons/suggestions'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, ...data }), signal: controller.signal,
      redirect: 'error', credentials: 'omit', cache: 'no-store',
    });
    controller.signal.throwIfAborted();
    if (!liveAIEnabled()) throw new ExpeditionError('disabled');
    if (!response.ok) {
      const code = response.headers.get('X-Wonderfield-Error');
      throw new ExpeditionError(code === 'quota' || code === 'setup' || code === 'busy' || code === 'invalid'
        ? code : 'unavailable');
    }
    if (response.headers.get('X-Wonderfield-Source') !== 'provider') throw new ExpeditionError('invalid');
    const raw = await response.text();
    controller.signal.throwIfAborted();
    if (!liveAIEnabled()) throw new ExpeditionError('disabled');
    if (raw.length > 4096) throw new ExpeditionError('invalid');
    return suggestions(JSON.parse(raw), data.topic, data.title);
  } catch (error) {
    signal.throwIfAborted();
    if (controller.signal.aborted) throw new ExpeditionError('timeout');
    if (error instanceof ExpeditionError) throw error;
    throw new ExpeditionError(error instanceof SyntaxError ? 'invalid' : 'unavailable');
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}
