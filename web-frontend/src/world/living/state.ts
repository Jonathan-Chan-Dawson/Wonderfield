import type { VillageSite, VillageState } from '../interaction';

export type WheelSettings = NonNullable<NonNullable<VillageState['workshop']>['wheel']>;
export const initialWheel: WheelSettings = { flow: 8, bypass: 0 };
export const journalLimit = 1200;

// Keys are events within one settlement. The host already owns the world and site IDs.
// Never persist casts, open controls, translated labels, coordinates or model output.
export const records = {
  reeds: 'A silver fish returned to the reeds.',
  shelf: 'A striped fish slipped into deeper water.',
  heron: 'A heron waited in the shallows.',
  otter: 'An otter surfaced along the bank.',
  gauge: 'The station gauge has two outlets.',
  wheel: 'Water turned the repaired wheel.',
  house: 'Two cups stood on the windowsill.',
  tracing: 'A broken circle was etched beneath the dock.',
  clock: 'The kitchen clock ticks. Someone has just wound it.',
  ring: 'A gap in the submerged ring faces the observatory.',
  bell: 'Four returns carried the same missing beat.',
  survey: 'The underdrawing continues past the last printed bank.',
  bearing: 'The long route delivered a fifth copy of the bell.',
  reply: 'The far shore could change the call.',
  watch: 'The apertures face away from the village.',
  pilgrim: 'Both ferry cabins crossed on a level deck.',
  warden: 'The outer rings left two crossings clear.',
  open: 'Two separate accounts remain at the dock.',
  guard: 'The crossing listens without broadcasting.',
  archive: 'One route is displayed. The second account is held in reserve.',
} as const;
export type Observation = keyof typeof records;
const storyOnly = new Set<Observation>(['tracing', 'clock', 'ring', 'bell', 'survey', 'bearing', 'reply', 'watch', 'pilgrim', 'warden', 'open', 'guard', 'archive']);
function known(id: unknown): id is Observation {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(records, id);
}
export function evidence(state: VillageState, lore: boolean) {
  return state.observations.filter(known).filter((id) => lore || !storyOnly.has(id));
}
function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function tick(value: unknown, min: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= 10;
}

export function parseVillageState(raw: unknown): VillageState {
  const state: VillageState = { version: 1, wheel: 'idle', observations: [] };
  if (!object(raw) || raw.version !== 1) return state;
  if (raw.wheel === 'flowing') state.wheel = 'flowing';
  if (Array.isArray(raw.observations)) {
    state.observations = [...new Set(raw.observations.filter(known))].slice(0, 64);
  }
  if (object(raw.workshop)) {
    const { wheel, journal } = raw.workshop;
    const workshop: NonNullable<VillageState['workshop']> = {};
    if (object(wheel) && tick(wheel.flow, 1) && tick(wheel.bypass, 0))
      workshop.wheel = { flow: wheel.flow, bypass: wheel.bypass };
    if (typeof journal === 'string' && journal.length <= journalLimit && journal.trim())
      workshop.journal = journal;
    if (workshop.wheel || workshop.journal) state.workshop = workshop;
  }
  return state;
}

export function observe(state: VillageState, id: Observation): VillageState {
  if (state.observations.includes(id)) return state;
  return { ...state, observations: [...state.observations, id] };
}

// Constant inflow, no storage or seepage. These are the village's design limits,
// not universal ecological thresholds or a prediction of electrical output.
export function waterBudget({ flow, bypass }: WheelSettings) {
  const channel = flow * (10 - bypass);
  const reeds = flow * bypass;
  const problem = reeds < 20 ? 'The reeds need more water.'
    : channel > 60 ? 'The wheel would overload.'
    : channel < 30 ? 'There is too little flow to turn the wheel.'
    : '';
  return { channel: channel / 10, reeds: reeds / 10, problem };
}

export function saveDesign(state: VillageState, draft: WheelSettings): VillageState {
  return parseVillageState({ ...state, workshop: { ...state.workshop, wheel: draft } });
}

export function saveJournal(state: VillageState, journal: string): VillageState {
  return parseVillageState({ ...state, workshop: { ...state.workshop, journal } });
}

export function restore(state: VillageState, draft: WheelSettings): VillageState {
  if (!tick(draft.flow, 1) || !tick(draft.bypass, 0) || waterBudget(draft).problem) return state;
  return observe({ ...saveDesign(state, draft), wheel: 'flowing' }, 'wheel');
}

export function bypassWheel(state: VillageState): VillageState {
  return { ...state, wheel: 'idle' };
}

// Revisit the same shore and the same conditions give the same wildlife.
export function sighting(seed: number, flowing: boolean): 'otter' | 'heron' {
  return Boolean(seed & 1) === flowing ? 'heron' : 'otter';
}

export function questionFor(kind: VillageSite['kind'], state: VillageState) {
  switch (kind) {
    case 'wheel':
      return state.wheel === 'flowing'
        ? 'How could the same water flow produce a different amount of power?'
        : 'How can a stream supply a wheel and still feed a wetland?';
    case 'station': return 'How could we distinguish a faulty gauge from a real change in river flow?';
    case 'dock': return state.observations.includes('shelf')
      ? 'Why might fish gather near the edge of a deep shelf?'
      : 'How does water depth affect which fish we can see from a dock?';
    case 'wildlife': return 'How would I estimate animal numbers without counting the same individual twice?';
    case 'house': return 'What evidence could help date an abandoned settlement, and what might mislead us?';
    case 'ring': return 'How could I tell a submerged object from a reflection without diving in?';
    case 'observatory': return 'How do astronomers distinguish a repeating signal from an instrumental error?';
  }
}
