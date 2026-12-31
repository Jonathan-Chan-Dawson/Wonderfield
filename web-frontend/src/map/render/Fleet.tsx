import { memo, useId, useMemo } from 'react';
import type { Front } from '../../world/interaction';
import type { World } from '../../types';
import { hash } from '../generation/chart';
import WorldPreview from './WorldPreview';
import engine from '../art/engine.webp';

type Point = { x: number; y: number };
type Force = 'null' | 'mourner' | 'veil';
type Group = Point & { angle: number; kind: Force; count: number; bound: boolean };
export const point = (p: Point) => [p.x * 10, p.y * 6.4].join(' ');

const parts = [
  [0, 0, 575, 568],
  [600, 0, 654, 557],
  [0, 570, 449, 652],
  [450, 680, 804, 465],
];
export function EnginePart({ part, x, y, width }: { part: number; x: number; y: number; width: number }) {
  const rect = parts[part],
    height = (width * rect[3]) / rect[2];
  return (
    <svg
      x={x - width / 2}
      y={y - height / 2}
      width={width}
      height={height}
      viewBox={rect.join(' ')}
      overflow="hidden"
    >
      <image href={engine} width={1254} height={1254} />
    </svg>
  );
}

function Sky({ id, seed }: { id: string; seed: number }) {
  // Three packed paths instead of hundreds of React nodes.
  const field = useMemo(
    () =>
      [1650, 295, 42].map((n, b) =>
        Array.from({ length: n }, (_, i) => {
          const h = hash(seed + ' skies ' + i + '/' + b);
          return 'M' + [(h % 1740) - 370, ((h >>> 12) % 1340) - 350] + (b === 2 ? 'v2m-1-1h2' : 'h.1');
        }).join(''),
      ),
    [seed],
  );
  return (
    <>
      <defs>
        <radialGradient id={id + 'haze'}>
          <stop stopColor="#5bcdc9" stopOpacity=".47" />
          <stop offset=".46" stopColor="#227192" stopOpacity=".4" />
          <stop offset="1" stopColor="#181b4f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'rim'} x2=".85" y2=".68">
          <stop stopColor="#acdcf7" />
          <stop offset=".24" stopColor="#081020" />
          <stop offset=".73" stopColor="#254659" />
          <stop offset="1" stopColor="#ffcf8b" />
        </linearGradient>
        <radialGradient id={id + 'lamp'}>
          <stop stopColor="#fffed8" />
          <stop offset=".12" stopColor="#ffc979" />
          <stop offset="1" stopColor="#dc7011" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="rotate(-23 490 320)" fill={'url(#' + id + 'haze)'}>
        <ellipse cx="460" cy="290" rx="960" ry="250" opacity=".66" />
        <ellipse cx="340" cy="381" rx="430" ry="146" />
        <ellipse cx="774" cy="294" rx="250" ry="76" />
      </g>
      {field.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={i === 2 ? '#ffdfab' : '#c2eaff'}
          strokeLinecap="round"
          strokeWidth={[0.84, 1.5, 1.1][i]}
          opacity={[0.6, 0.81, 0.94][i]}
        />
      ))}
      <g transform="translate(282 -162)">
        <circle r="338" fill={'url(#' + id + 'haze)'} />
        <circle r="277" fill="#010410" stroke={'url(#' + id + 'rim)'} strokeWidth="2" />
        <path d="M-242 135A277 277 0 0 0 -73 267" stroke="#b4f5ff" strokeWidth="1.2" fill="none" />
        <ellipse
          cx="-136"
          cy="242"
          rx="100"
          ry="17"
          transform="rotate(29 -136 242)"
          fill={'url(#' + id + 'haze)'}
        />
      </g>
    </>
  );
}

// A sector consists of interleaving echelon ranks. Each plate still has
// separate slots for the small relay apertures, wings and upright mantles.
function rank(kind: Force, n: number) {
  let d = '';
  for (let i = 0; i < n; i++) {
    // A compact wing, a loose picket or a pair of folded ranks. The
    // spacing keeps groups legible when ten thousand units fit on a phone.
    const row = Math.floor(i / 10),
      col = (i % 10) - 4.5;
    const x = col * (kind === 'mourner' ? 2.6 : 4.1) + Math.sin(i * 6.5) * 1.9;
    const y =
      kind === 'veil'
        ? row * 3.5 + Math.abs(col) * 4.4
        : kind === 'null'
          ? row * 4.6 + 6 * Math.cos(col * 0.7)
          : row * 5 + col * 1.5;
    d +=
      'M' +
      [+x.toFixed(1), +y.toFixed(1)] +
      (kind === 'null'
        ? 'm-1 0a1 1.9 0 1 1 2 0a1 1.9 0 1 1 -2 0z'
        : kind === 'veil'
          ? 'l-2.7 2.4 2.7-1 2.7 1z'
          : 'l-1.5 4.4 1.5-1 1.5 1z');
  }
  return d;
}
const colors = { null: '#9dfbff', veil: '#ffe2a1', mourner: '#b3b6ff' };
const ranks = new Map<string, string>();
function echelon(g: Group) {
  const count = Math.max(1, Math.min(100, Math.round(g.count)));
  const key = g.kind + count;
  if (!ranks.has(key)) ranks.set(key, rank(g.kind, count));
  return ranks.get(key);
}

function Lattice({
  id,
  front,
  route,
  groups,
}: {
  id: string;
  front: Front;
  route: Point[];
  groups: Group[];
}) {
  // The gap in each shell follows the first or last leg. No assembled ring image.
  const plates = (world: 0 | 1) => {
    const p = world ? route[route.length - 1] : route[0];
    const q = world ? route[route.length - 2] : route[1];
    const bearing = (Math.atan2((q.y - p.y) * 0.64, q.x - p.x) * 180) / Math.PI;
    const guard = front.guard / 100;
    const home = front.priority === 'homes';
    const tiers = home ? 3 : 2;
    const parts = groups.filter((g) => g.bound).filter((_, i) => i % 2 === world);
    return (
      <g transform={'translate(' + point(p) + ') rotate(' + bearing + ')'}>
        {parts.map((g, i) => {
          const tier = i % tiers;
          const spacing = (home ? 290 : 225) / (Math.ceil(parts.length / tiers) || 1);
          const angle = (home ? 31 : 62) + Math.floor(i / tiers) * spacing + tier * 7;
          const radius = (world ? 75 : 91) + tier * 22 + guard * 23 + Math.sin(i * 0.92 + world) * 10;
          const arc = Math.min(45, spacing * 1.2);
          const y = radius * Math.sin((arc * Math.PI) / 180);
          const x = radius * (Math.cos((arc * Math.PI) / 180) - 1);
          const join = 'M0 0A' + radius + ' ' + radius + ' 0 0 1 ' + x + ' ' + y;
          return (
            <g key={i} transform={'rotate(' + angle + ') translate(' + radius + ' 0)'}>
              <g className="wf-sector" style={{ animationDelay: (i % 13) * 67 + 'ms' }}>
                <path d={join} fill="none" stroke={'url(#' + id + 'rim)'} strokeWidth={7 + tier * 2} />
                <path d={join} fill="none" stroke="#030b18" strokeWidth={5 + tier * 2} />
                <path
                  d={join}
                  fill="none"
                  stroke={colors[g.kind]}
                  strokeWidth={2}
                  strokeDasharray="1 3 2 3"
                />
                <path
                  d={'M1 2L' + [x - 10, y + 4] + ' ' + [x - 6, y - 8] + 'Z'}
                  stroke="#f9c77f"
                  strokeWidth=".6"
                  fill="#162d42"
                />
                <path
                  d={echelon(g)}
                  transform="scale(.5) rotate(-22)"
                  fill="#0a111c"
                  stroke={colors[g.kind]}
                  strokeWidth=".8"
                />
              </g>
            </g>
          );
        })}
      </g>
    );
  };
  return (
    <>
      {plates(0)}
      {plates(1)}
    </>
  );
}

export const Fleet = memo(function Fleet({
  world,
  front,
  route,
  groups,
  landings,
}: {
  world: World;
  landings: (Point & { name: string; lit: boolean; nearest: Point })[];
  front: Front;
  route: Point[];
  groups: Group[];
}) {
  const id = useId();
  const d = 'M' + route.map(point).join('L');
  return (
    <g aria-hidden="true" pointerEvents="none">
      <Sky id={id} seed={world.chart!.seed} />
      <path
        d={d}
        fill="none"
        stroke="#57d9ff"
        opacity=".07"
        strokeWidth={front.priority === 'passage' ? 64 : 27}
      />
      <path d={d} fill="none" stroke="#61b7c2" opacity=".55" strokeWidth="1.6" />
      <path
        d={d}
        fill="none"
        stroke="#ffdda0"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1 6 1 21"
        className="wf-convoy"
      />
      <Lattice id={id} front={front} route={route} groups={groups} />
      {landings.map((p) => (
        <g key={p.name}>
          {p.lit && (
            <path
              d={'M' + point(p) + 'L' + point(p.nearest)}
              stroke="#ffcd86"
              strokeWidth="2"
              strokeDasharray="3 6"
            />
          )}
          <g transform={'translate(' + point(p) + ')'}>
            <circle r="26" fill={'url(#' + id + 'lamp)'} opacity={p.lit ? 1 : 0.14} />
            <path d="M-8 3L-3 -4L2 -10L7 3L0 8Z" fill={p.lit ? '#ffdfa2' : '#172738'} stroke="#dfc482" />
          </g>
        </g>
      ))}
      {groups
        .filter((g) => !g.bound)
        .map((g, i) => (
          <g key={i} transform={'translate(' + point(g) + ') rotate(' + (g.angle + 90) + ') scale(.51)'}>
            <g className="wf-flight" style={{ animationDelay: (i % 17) * 44 + 'ms' }}>
              <path d={echelon(g)} fill="#07101b" stroke={colors[g.kind]} strokeWidth=".88" />
              {g.kind === 'veil' && (
                <path
                  d="M-1 3Q-2 16 3 31M1 3Q1 16 6 27"
                  fill="none"
                  stroke="#c0f9ff"
                  opacity=".52"
                  strokeWidth=".65"
                />
              )}
            </g>
          </g>
        ))}
      {landings.map((p) => (
        <text
          key={p.name}
          className="wf-star-label"
          transform={'translate(' + point(p) + ')'}
          y={p.y < 50 ? -39 : 50}
        >
          {p.name}
        </text>
      ))}
      <g transform="translate(260 371)">
        {[-1, 1].map((side) => (
          <g key={side} transform={'translate(' + side * 19 + ' 4) scale(' + side + ' 1)'}>
            <g className="wf-stride">
              <EnginePart part={2} x={4} y={34} width={45} />
            </g>
          </g>
        ))}
        <EnginePart part={3} x={0} y={11} width={142} />
        <svg x="-66" y="-68" width="132" height="98" overflow="visible">
          <WorldPreview world={world} floating />
        </svg>
        <ellipse rx="27" ry="11" fill={'url(#' + id + 'lamp)'} />
      </g>
      <EnginePart part={1} x={770} y={224} width={130} />
      <ellipse cx="770" cy="225" rx="37" ry="16" fill={'url(#' + id + 'lamp)'} />
    </g>
  );
});
