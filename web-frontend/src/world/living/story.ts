import type { VillageState } from '../interaction';
import { evidence, observe, type Observation } from './state';

export const endings = ['open', 'guard', 'archive'] as const;
export type Ending = (typeof endings)[number];
const thread: Observation[] = ['bell', 'survey', 'bearing', 'reply', 'watch', 'pilgrim', 'warden', ...endings];

// The host may ask for a scene at any zoom. A late marker in a damaged record
// cannot skip its prerequisites. Reopening the bypass keeps prior discoveries.
export function villageScene(state: VillageState, loreEnabled: boolean) {
  const seen = evidence(state, loreEnabled);
  if (!seen.includes('bell')) return 'quiet';
  if (!seen.includes('survey') || !seen.includes('wheel')) return 'echo';
  if (!seen.includes('bearing')) return 'edge';
  if (!seen.includes('reply')) return 'passage';
  if (!seen.includes('watch')) return 'watch';
  if (!seen.includes('pilgrim')) return 'pilgrim';
  if (!seen.includes('warden')) return 'warden';
  return endings.find((key) => seen.includes(key)) ?? 'home';
}
export type Scene = ReturnType<typeof villageScene>;

export function chooseCrossing(state: VillageState, ending: Ending) {
  const next = { ...state, observations: state.observations.filter((id) => !endings.some((e) => e === id)) };
  return villageScene(next, true) === 'home' ? observe(next, ending) : state;
}
export function replay(state: VillageState): VillageState {
  return { ...state, observations: state.observations.filter((id) => !thread.some((e) => id === e)) };
}

// One tick per span is the rule of this fictional relay, not a lens equation.
export function survey(seed: number) {
  const start = (seed >>> 0) % 3 + 1;
  const spans = [2, 4, 5, 7];
  const last = 9 + ((seed >>> 4) % 4);
  return { start, spans, times: spans.map((n) => n + start), last, arrival: start + last };
}

export function loadBalance(ballast: number) {
  // Identical lever arms. Preserve every passenger and all six tanks.
  const left = 2 + ballast;
  const right = 4 + 6 - ballast;
  return { left, right, level: left === right };
}

export function apertures(outer: number, inner: number) {
  // Both openings must meet the approaching ferry. The inner ring is mounted
  // on the outer one, so turning the outer ring carries both openings.
  const first = (outer + 1) % 4;
  const second = (first + inner + 2) % 4;
  return { first, second, clear: first === 0 && second === 0 };
}
