import type { World } from '../types';
import { key, project, type Chart } from '../map/generation/chart';

export type Phase = 'calm' | 'warning' | 'impact' | 'aftermath' | 'cooldown';
export type Effect = 'thaw' | 'eclipse' | 'signal';
export type EventState = {
  // Keep the original meteor save format. Encounters only run during its cooldown.
  id: 'meteor-v1';
  phase: Phase;
  recovered: boolean;
  effect?: Effect;
  aftermath?: boolean;
  seen?: Effect[];
  connection?: { from: string; to: string; note: string };
};

export function phase(w: World): Phase {
  if (w.story?.off || !w.modules.some((m) => m.completed)) return 'calm';
  return w.event?.phase ?? 'warning';
}

export function advance(w: World, action: 'next' | 'dismiss' | 'replay'): World {
  const current = phase(w);
  if (current === 'calm') return w;
  const phases = {
    warning: 'impact',
    impact: 'aftermath',
    aftermath: 'cooldown',
    cooldown: 'cooldown',
  } as const;
  const next = action === 'dismiss' ? 'cooldown' : action === 'replay' ? 'warning' : phases[current];
  const event: EventState = {
    ...w.event,
    id: 'meteor-v1',
    phase: next,
    recovered: !!w.event?.recovered || next === 'aftermath',
  };
  delete event.effect;
  delete event.aftermath;
  return { ...w, event };
}

export function encounters(w: World): Effect[] {
  if (phase(w) !== 'cooldown') return [];
  const count = w.modules.filter((m) => m.completed).length;
  const options: Effect[] = ['thaw'];
  if (count >= 2 || w.modules.some((m) => m.discovery)) options.push('eclipse');
  if (count >= 2) options.push('signal');
  return options;
}

// A saved effect can outlive an undone branch. Recheck eligibility on every read.
export function activeEffect(w: World): Effect | undefined {
  const effect = w.event?.effect;
  if (effect === 'signal' && w.event?.aftermath) {
    const link = w.event.connection;
    if (!link || ![link.from, link.to].every((id) => w.modules.some((m) => m.id === id && m.completed)))
      return;
  }
  return effect && encounters(w).includes(effect) ? effect : undefined;
}

export function beginEncounter(w: World, effect: Effect): World {
  if (!w.event || !encounters(w).includes(effect)) return w;
  return { ...w, event: { ...w.event, effect, aftermath: false } };
}

export function finishEncounter(w: World, note = ''): World {
  const effect = activeEffect(w);
  if (!effect || !w.event || w.event.aftermath) return w;
  const seen = w.event.seen ?? [];
  const event = { ...w.event, aftermath: true, seen: seen.includes(effect) ? seen : [...seen, effect] };
  if (effect === 'signal') {
    const stops = w.modules.filter((m) => m.completed);
    if (!note.trim() || note.length > 400) return w;
    event.connection = { from: stops[0].id, to: stops[stops.length - 1].id, note: note.trim() };
  }
  return { ...w, event };
}

// Reserve empty land before planting scenery. A road, river or landing always wins.
export function clearings(map: Chart) {
  const occupied = new Set(map.roads.flat().map(key));
  const available = map.tiles.filter(
    (t) =>
      !t.river &&
      !occupied.has(key(t)) &&
      map.plots.every(
        (p) => Math.abs(project(t).x - project(p).x) > 145 || Math.abs(project(t).y - project(p).y) > 150,
      ),
  );
  const impact = available[0];
  const gate = available.find((t) => Math.hypot(t.q - impact.q, t.r - impact.r) > 3);
  return { impact, gate };
}
