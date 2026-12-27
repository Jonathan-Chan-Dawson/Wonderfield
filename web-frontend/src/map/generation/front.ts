import type { Front } from '../../world/interaction';
import type { Scene } from '../../world/living/story';

export type Beacon = Front['beacons'][number];
export const canCommand = (scene: Scene) => ['warden', 'home', 'open', 'guard', 'archive'].includes(scene);
export const origin = { x: 26, y: 58 },
  destination = { x: 77, y: 35 };
const percent = (x: unknown): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 100;

// Reject invalid drafts as a unit. Only copy known fields to the save.
export function readOrders(raw: unknown): Front | undefined {
  if (!raw || typeof raw !== 'object') return;
  const { guard, wing, priority, beacons } = raw as Partial<Front>;
  if (
    !percent(guard) ||
    !percent(wing) ||
    guard + wing > 100 ||
    (priority !== 'homes' && priority !== 'passage') ||
    !Array.isArray(beacons) ||
    beacons.length > 6 ||
    !beacons.every((p) => p && percent(p.x) && percent(p.y))
  )
    return;
  return { guard, wing, priority, beacons: beacons.map(({ x, y }) => ({ x, y })) };
}
export const suggestedOrders = (seed: number): Front => ({
  guard: 35,
  wing: 30,
  priority: 'passage',
  beacons: [{ x: 49, y: 35 + ((seed >>> 0) % 11) }],
});

// Project one force budget onto the ordered legs in normalized chart space.
// A unit is either deployed on the line or bound to a shell, never both.
export function projectOrders(seed: number, front: Front) {
  const route = [origin, ...front.beacons, destination];
  const legs = route
    .slice(1)
    .map((p, i) => {
      const a = route[i],
        dx = p.x - a.x,
        dy = p.y - a.y;
      return { a, dx, dy, length: Math.hypot(dx, dy), theta: Math.atan2(dy * 0.64, dx) };
    })
    .filter((l) => l.length > 0);
  const distance = legs.reduce((sum, l) => sum + l.length, 0);
  const groups = Array.from({ length: 100 }, (_, i) => {
    const part = (i * 37 + (seed % 100)) % 100;
    const kind =
      part < front.guard
        ? ('mourner' as const)
        : part < front.guard + front.wing
          ? ('veil' as const)
          : ('null' as const);
    const homes = front.priority === 'homes';
    const share =
      kind === 'veil' ? (homes ? 29 : 9) : kind === 'mourner' ? (homes ? 86 : 43) : homes ? 66 : 23;
    const bound = (i * 71 + (seed % 97)) % 100 < share;
    let at = (distance * (((i * 61 + (seed % 100)) % 100) + 0.5)) / 100;
    let l = legs[0];
    for (const leg of legs) {
      l = leg;
      if (at <= leg.length) break;
      at -= leg.length;
    }
    const lateral =
      (i % 2 === 0 ? -1 : 1) *
      (kind === 'veil' ? 2.2 : kind === 'mourner' ? 7.7 : 4.7) *
      (1 + 0.3 * Math.sin(seed + i));
    return {
      kind,
      bound,
      count: 100,
      angle: (l.theta * 180) / Math.PI,
      x: l.a.x + (at * l.dx) / l.length - lateral * Math.sin(l.theta),
      y: l.a.y + (at * l.dy) / l.length + (lateral * Math.cos(l.theta)) / 0.64,
    };
  });
  const shields = groups.filter((g) => g.bound).length;
  const escort = front.priority === 'passage',
    tide = (seed >>> 0) % 17,
    relays = 100 - front.guard - front.wing;
  const landings = [
    { name: 'Kite Quay', x: 38 + tide, y: 25 },
    { name: 'Reed Stair', x: 63 - tide, y: 68 },
  ].map((p) => {
    const reach = (escort ? 3 : 5) + Math.min(6, relays / 6);
    let nearest = { x: origin.x, y: origin.y },
      gap = Infinity;
    for (const { a, dx, dy, length } of legs) {
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (length * length)));
      const x = a.x + t * dx,
        y = a.y + t * dy,
        d = Math.hypot(p.x - x, p.y - y);
      if (d < gap) {
        nearest = { x, y };
        gap = d;
      }
    }
    return { ...p, nearest, lit: relays > 0 && gap <= reach };
  });
  const covered = Math.min(12, Math.floor(front.guard / (escort ? 6 : 3)));
  const crossings = Math.floor((front.wing * (escort ? 17 : 9)) / distance);
  return {
    route,
    groups,
    shields,
    escorts: 100 - shields,
    distance: Math.round(distance),
    landings,
    covered,
    crossings,
  };
}
