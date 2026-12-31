import { useEffect, useState, type CSSProperties } from 'react';
import './arrival.css';
import { homeBiome } from '../generation/regions';

// Older valleys predate region plans. They share the meadow entrance.
type Destination = {
  id: string;
  chart?: { seed: number; plots: { id: string }[] };
  expedition?: {
    expedition: { title: string; plan?: { regions: { conceptIds: string[]; biome: string }[] } };
  };
};

type Drift = 'leaf' | 'snow' | 'spark' | 'ember' | 'bubble' | 'dust';
type Sky = [light: string, cloud: string, shade: string, mote: string, drift: Drift];
const skies: Record<string, Sky> = {
  meadow: ['#fffdeb', '#e5f6ec', '#82c8c1', '#81b837', 'leaf'],
  frost: ['#ffffff', '#d9efff', '#719fcc', '#ffffff', 'snow'],
  basalt: ['#baecff', '#6263a1', '#21183e', '#a9ffff', 'spark'],
  ancient: ['#fffad9', '#f2d4a5', '#be886d', '#ffef97', 'dust'],
  volcano: ['#ffa05b', '#7b484a', '#301e36', '#ffbd4b', 'ember'],
  desert: ['#ffefbd', '#f7c17b', '#c57945', '#fff3b7', 'dust'],
  cosmic: ['#a6c6ff', '#423c87', '#0d1031', '#e3d6ff', 'spark'],
  fungal: ['#a8ffc8', '#427976', '#172945', '#c6ff93', 'ember'],
  machine: ['#ffeab6', '#a29589', '#464156', '#ffe47d', 'ember'],
  sunken: ['#c3fff6', '#59cabb', '#075079', '#e2ffff', 'bubble'],
  arcane: ['#ffcef9', '#aa79cf', '#422062', '#ffe2a1', 'spark'],
  sky: ['#fffdf8', '#e4e9ff', '#98bce7', '#ffffed', 'spark'],
  wilds: ['#fff8a9', '#a3ce93', '#226655', '#d5eb64', 'leaf'],
  mirror: ['#fff6ff', '#ccbce9', '#7d94ce', '#ffffff', 'spark'],
};

export function arrivalBiome(world: Destination) {
  const { chart } = world;
  if (!chart) return 'meadow';
  const first = chart.plots[0]?.id;
  const planned = world.expedition?.expedition.plan?.regions.find((r) => r.conceptIds.includes(first))?.biome;
  if (planned && Object.prototype.hasOwnProperty.call(skies, planned)) return planned;
  return homeBiome(world.expedition?.expedition.title ?? '', chart.seed);
}

// Use the same rolling silhouette at two altitudes. Only the banks translate,
// so an opening always reveals the map at its saved position and zoom.
function Bank({ right, near }: { right: boolean; near: boolean }) {
  return (
    <svg
      className={'arrival-bank ' + (right ? 'east' : 'west') + (near ? ' near' : ' far')}
      viewBox="0 0 600 800"
      preserveAspectRatio="none"
    >
      <g transform={right ? 'translate(600 800) scale(-1 -1)' : undefined}>
        <use href="#arrival-bank" fill="var(--shade)" opacity=".18" transform="translate(15 14)" />
        <use href="#arrival-bank" fill={near ? 'url(#arrival-sun)' : 'url(#arrival-mist)'} />
        <use
          href="#arrival-bank"
          fill={near ? 'url(#arrival-mist)' : 'var(--shade)'}
          opacity=".45"
          transform="translate(-64 28) scale(.96 1.03)"
        />
        <use
          href="#arrival-bank"
          fill="url(#arrival-sun)"
          opacity=".65"
          transform="translate(-165 700) scale(.98 -.83)"
        />
        <path
          d="M358 87Q416 43 465 81Q418 62 358 87 M285 378Q285 324 336 313Q304 323 285 378 M391 623Q420 578 466 602Q430 594 391 623"
          fill="var(--light)"
          opacity=".7"
        />
      </g>
    </svg>
  );
}

function Weather({ kind }: { kind: Drift }) {
  return (
    <svg className={'arrival-weather ' + kind} width="100%" height="100%">
      <defs>
        <path
          id="arrival-bank"
          d="M-200 -200 H440 V9
          C520 -4 570 62 529 111 C602 131 572 222 495 204
          C467 240 420 235 391 216 C444 307 348 348 298 322
          C320 347 314 381 275 398 C357 397 406 461 377 514
          C444 482 507 519 496 571 C538 560 579 601 547 640
          C576 705 516 770 458 741 C481 766 492 822 478 870 V1000 H-200 Z"
        />
        <linearGradient id="arrival-sun" x1=".22" y1=".7" x2=".95" y2=".5">
          <stop stopColor="var(--shade)" />
          <stop offset=".72" stopColor="var(--cloud)" />
          <stop offset="1" stopColor="var(--light)" />
        </linearGradient>
        <linearGradient id="arrival-mist" x1=".45" y1=".5" x2="1" y2=".5">
          <stop stopColor="var(--shade)" />
          <stop offset=".82" stopColor="var(--cloud)" />
          <stop offset="1" stopColor="var(--cloud)" stopOpacity=".68" />
        </linearGradient>
        <g id="arrival-mote" fill="var(--mote)">
          {kind === 'leaf' ? (
            <>
              <path d="M-11 6Q-8 -8 11 -6Q8 7 -11 6" />
              <path d="M-12 7Q-3 0 7 -4" stroke="var(--shade)" strokeWidth="1.2" fill="none" />
            </>
          ) : kind === 'snow' ? (
            <g stroke="currentColor" strokeLinecap="round" strokeWidth="1.6">
              {[0, 60, 120].map((a) => (
                <path key={a} transform={'rotate(' + a + ')'} d="M0 -10V10M-3 -8L0 -5L3 -8M-3 8L0 5L3 8" />
              ))}
            </g>
          ) : kind === 'bubble' ? (
            <g stroke="currentColor" fill="none">
              <circle r="8" />
              <path d="M-5 -2Q-4 -5 0 -5" strokeWidth="2.5" />
            </g>
          ) : kind === 'spark' ? (
            <path d="M0 -14Q1 -1 10 0Q1 1 0 14Q-1 1 -10 0Q-1 -1 0 -14" />
          ) : (
            <circle r={kind === 'dust' ? 3 : 4} />
          )}
        </g>
      </defs>
      {Array.from({ length: kind === 'snow' || kind === 'dust' ? 56 : 32 }, (_, i) => (
        <svg
          key={i}
          x={((i * 37 + 11) % 101) + '%'}
          y={((i * 61 + 7) % 103) + '%'}
          width="1"
          height="1"
          overflow="visible"
        >
          <g
            style={
              {
                '--size': 0.3 + ((i * 13) % 29) / 31,
                '--wind': kind === 'dust' ? '20vw' : (i % 2 ? 1 : -1) * (9 + (i % 9) * 3) + 'px',
                animationDelay: -((i * 79) % 550) + 'ms',
              } as CSSProperties
            }
          >
            <use href="#arrival-mote" />
          </g>
        </svg>
      ))}
    </svg>
  );
}

export default function WorldArrival({ world, enabled }: { world: Destination; enabled: boolean }) {
  // StudyPage is keyed by world ID. Snapshot once, so edits and closing a lesson
  // cannot replay the entrance or cover a resumed activity.
  const [biome] = useState(() => arrivalBiome(world));
  const [playing, setPlaying] = useState(
    () =>
      enabled &&
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !document.querySelector('[data-reduce="true"]'),
  );
  useEffect(() => {
    if (!playing) return;
    const finish = () => setPlaying(false);
    if (!enabled) {
      finish();
      return;
    }
    const timer = window.setTimeout(finish, 1550);
    window.addEventListener('pointerdown', finish, true);
    window.addEventListener('keydown', finish, true);
    window.addEventListener('wheel', finish, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', finish, true);
      window.removeEventListener('keydown', finish, true);
      window.removeEventListener('wheel', finish, true);
    };
  }, [playing, enabled]);
  if (!playing || !enabled) return null;
  const [light, cloud, shade, mote, kind] = skies[biome];
  return (
    <div
      className="world-arrival"
      aria-hidden="true"
      data-biome={biome}
      style={{ '--light': light, '--cloud': cloud, '--shade': shade, '--mote': mote } as CSSProperties}
    >
      <div className="arrival-sky" />
      <Bank right={false} near={false} />
      <Bank right near={false} />
      <Bank right={false} near />
      <Bank right near />
      {kind === 'spark' && (
        <svg
          className="arrival-orbit"
          viewBox="-120 -120 240 240"
          fill="none"
          stroke="currentColor"
          strokeWidth=".6"
        >
          <circle r="83" strokeDasharray=".7 4" />
          <circle r="78" />
          <ellipse rx="116" ry="26" transform="rotate(-28)" />
          <circle cx="97" cy="-51" r="3" fill="currentColor" />
          <path d="M0 -91L4 -78L0 -65L-4 -78Z" fill="currentColor" />
        </svg>
      )}
      <Weather kind={kind} />
    </div>
  );
}
