export const launches = {
  low: { speed: 0.5, gravity: 1 },
  circle: { speed: 1, gravity: 1 },
  fast: { speed: 1.2, gravity: 1 },
  escape: { speed: 1.5, gravity: 1 },
  weak: { speed: 1, gravity: 0.4 },
  check: { speed: 1.1, gravity: 1 },
  retry: { speed: 1.45, gravity: 1 },
} as const;
export type Launch = keyof typeof launches;

// At unit radius with a tangential start the conic is r = q / (1 + (q-1)cos θ).
// The sign on q-1 puts a slow launch at apoapsis. Sample angle, never elapsed time.
export function orbitPath(id: Launch) {
  const { speed, gravity } = launches[id];
  const q = speed ** 2 / gravity;
  const other = q >= 2 ? Infinity : q / (2 - q);
  const outcome = other < 0.25 ? 'impact' : q === 1 ? 'circle' : q >= 2 ? 'escape' : 'ellipse';
  const stop = outcome === 'impact' ? 0.25 : outcome === 'escape' ? 2.75 : null;
  const angle = stop === null ? 2 * Math.PI : Math.acos((q / stop - 1) / (q - 1));
  const points = Array.from({ length: 181 }, (_, i) => {
    const theta = angle * i / 180;
    const r = q / (1 + (q - 1) * Math.cos(theta));
    return { x: r * Math.cos(theta), y: -r * Math.sin(theta) };
  });
  return { points, outcome, speed, gravity, other } as const;
}
