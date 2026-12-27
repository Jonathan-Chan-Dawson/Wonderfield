import { memo, useMemo } from 'react';
import { clearings, type EventState } from '../../world/events';
import { type Plan, type Biome } from '../../services/expedition';
import { Sprite, Paints, climates, type Asset } from '../art/Sprite';
import {
  key,
  project,
  hash,
  contour,
  neighbors,
  nearestPlot,
  type Cell,
  type Chart,
} from '../generation/chart';

export function biomeAt(map: Chart, regions: Plan['regions'] | undefined, id: string): Biome {
  return (
    regions?.find((r) => r.conceptIds.includes(id))?.biome ??
    (['meadow', 'frost', 'basalt'] as const)[map.seed % 3]
  );
}
type Decoration = { id: string; kind: Asset; x: number; y: number; size: number; biome: Biome };
function plant(map: Chart, regions?: Plan['regions']) {
  const { impact, gate } = clearings(map);
  const land = new Set(map.tiles.map(key));
  const water = map.tiles.filter((t) => t.river).sort((a, b) => a.r - b.r);
  const wet = new Set(water.map(key));
  const reserved = new Set(map.roads.flat().map(key));
  const plots = map.plots.map(project);
  const objects: Decoration[] = [];
  const groups = new Map<Biome, Cell[]>();
  for (const t of map.tiles) {
    const biome = biomeAt(map, regions, t.owner ?? nearestPlot(t, map.plots).id);
    if (!groups.has(biome)) groups.set(biome, []);
    groups.get(biome)!.push(t);
    const id = key(t);
    if (reserved.has(id) || wet.has(id) || (impact && id === key(impact)) || (gate && id === key(gate)))
      continue;
    const h = hash(id + '/' + map.seed);
    const around = neighbors(t);
    const coast = around.some((n) => !land.has(key(n)));
    const bank = around.some((n) => wet.has(key(n)) || reserved.has(key(n)));
    const pos = project(t);
    const x = pos.x + (h % 25) - 12,
      y = pos.y + ((h >>> 8) % 18) - 2;
    const away = plots.every((p) => Math.abs(p.x - x) > 145 || p.y - y > 150 || y - p.y > 174);
    const { grove, feature } = climates[biome];
    const roll = (h >>> 12) % 100;
    let kind: Asset;
    if (roll < 5 && away) kind = 'arch';
    else if (roll < 10) kind = 'crystal';
    else if (away && !bank && (roll < 19 || (t.height > 1.05 && roll < 40))) kind = feature;
    else if (roll < 28 || (coast && roll < 49)) kind = 'rock';
    else if (roll > 72 + t.wet * 15) continue;
    else kind = grove[(h >>> 5) % grove.length];
    // Give large silhouettes breathing room even along a long mountain chain.
    if (
      ['cliff', 'summit', 'island', 'lava', 'arch', 'wheel', 'ghost'].includes(kind) &&
      objects.some((o) => o.kind === kind && Math.hypot(o.x - x, o.y - y) < 165)
    )
      kind = roll % 2 ? 'rock' : grove[0];
    const size =
      (['summit', 'cliff', 'lava', 'island'].includes(kind)
        ? 115
        : kind === 'rock'
          ? 37
          : kind === 'crystal'
            ? 42
            : 76) *
      (0.7 + ((h >>> 22) % 50) / 100) *
      (bank ? 0.72 : 1);
    // Includes the sign below each entrance and the roof above it.
    if (plots.some((p) => Math.abs(x - p.x) < 94 + size * 0.48 && y > p.y - 145 && y - size < p.y + 80))
      continue;
    objects.push({ id, kind, x, y, size, biome });
  }
  objects.sort((a, b) => a.y - b.y);
  const spans = new Map<string, { x: number; y: number; angle: number }>();
  for (const road of map.roads)
    road.forEach((p, i) => {
      if (!wet.has(key(p)) || !road[i - 1] || !road[i + 1]) return;
      const a = project(road[i - 1]),
        b = project(road[i + 1]);
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      spans.set(key(p), { ...project(p), angle: ((angle + 270) % 180) - 90 });
    });
  return { objects, water, spans: [...spans.values()], groups, impact };
}

function path(cells: Cell[], bend = false) {
  const points = cells.map((c, i) => {
    const { x, y } = project(c);
    return { x: x + (bend ? Math.sin(c.r * 1.22) * 16 : 0), y: y + (bend ? 0 : Math.sin(i * 3) * 4) };
  });
  if (!points.length) return '';
  return points.reduce((d, p, i) => {
    const n = points[i + 1];
    return (
      d +
      (!i
        ? 'M' + p.x + ' ' + p.y
        : !n
          ? 'L' + p.x + ' ' + p.y
          : 'Q' + p.x + ' ' + p.y + ' ' + (p.x + n.x) / 2 + ' ' + (p.y + n.y) / 2)
    );
  }, '');
}

type Props = {
  map: Chart;
  regions?: Plan['regions'];
  event?: EventState;
  lit: boolean;
  expedition: boolean;
  effect?: string;
};
export default memo(function Landscape({ map, regions, event, lit, expedition, effect }: Props) {
  const { tiles, roads } = map;
  const { objects, water, groups, impact, spans } = useMemo(() => plant(map, regions), [map, regions]);
  const coast = useMemo(() => contour(tiles), [tiles]);
  const first = water[0],
    last = water[water.length - 1];
  const stream = first
    ? path([{ q: first.q, r: first.r - 1 }, ...water, { q: last.q, r: last.r + 1 }], true)
    : '';
  const road = roads.map((r) => path(r)).join('');
  const home = climates[biomeAt(map, regions, map.plots[0].id)];
  return (
    <svg
      className="landscape"
      aria-hidden="true"
      width="1"
      height="1"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <Paints />
      <defs>
        <clipPath id="inland">
          <path d={coast} />
        </clipPath>
        <clipPath id="outlet">
          <path d={coast} transform="translate(0 21)" />
        </clipPath>
      </defs>
      <rect
        x="-8000"
        y="-8000"
        width="16000"
        height="16000"
        fill="url(#paint3)"
        opacity={home.night ? 0.23 : 0.82}
      />
      <g>
        {[
          ['#80fbe8', 78, 0.13, 6],
          ['#6af3d9', 44, 0.26, 8],
          ['#cfffe5', 27, 0.55, 10],
          ['#4f5150', 17, 1, 14],
          ['#a17754', 18, 1, 9],
          ['#f5cf8c', 15, 1, 3],
        ].map(([color, width, opacity, offset]) => (
          <path
            key={color}
            d={coast}
            fill={home.color}
            stroke={String(color)}
            strokeWidth={width}
            opacity={opacity}
            transform={'translate(0 ' + offset + ')'}
          />
        ))}
        <path
          d={coast}
          stroke="#fffcdf"
          strokeWidth="2"
          strokeDasharray="10 19 80 28 16 8"
          fill="none"
          transform="translate(0 21)"
        />
        <path d={coast} fill={home.color} />
        {[...groups].map(([biome, cells]) => {
          const { texture, color, night } = climates[biome];
          const d = groups.size === 1 ? coast : contour(cells);
          return (
            <g key={biome}>
              <path d={d} fill={color} stroke={color} strokeWidth={2} />
              <path
                d={d}
                fill={'url(#paint' + texture + ')'}
                opacity={biome === 'meadow' || biome === 'frost' ? 0.68 : night ? 0.38 : 0.29}
              />
              <path
                d={contour(cells.filter((c) => 'wet' in c && Number(c.wet) > 0.35))}
                fill={night ? '#190a46' : '#155937'}
                opacity=".095"
              />
            </g>
          );
        })}
        {tiles.map((t) => {
          const { x, y } = project(t),
            h = hash(key(t) + map.seed);
          return h % 4 === 0 ? null : (
            <path
              key={key(t)}
              d="M-5 3h1m7-7h1m-1 9h.5m8 0h.5m8 4h.2"
              transform={'translate(' + (x + (h % 33) - 19) + ' ' + (y + (h % 23) - 13) + ')'}
              stroke={home.night ? '#78f9ff' : h % 3 ? '#fff7b4' : '#ffc34c'}
              strokeWidth={1.5 + (h % 3)}
              opacity=".78"
            />
          );
        })}
        <g fill="none">
          <path d={road} stroke="#635337" opacity=".32" strokeWidth="24" />
          <path d={road} stroke="#d49d62" strokeWidth="20" />
          <path d={road} stroke="#ffe1a4" strokeWidth="16" />
          <path d={road} stroke="#fff1c8" strokeWidth="10" strokeDasharray="33 7 8 12 61 4" />
          <path
            d={road}
            stroke={expedition ? '#15526a' : '#af7443'}
            strokeWidth={expedition ? 4 : 2}
            strokeDasharray={expedition ? '6 13' : '1 17 2 29'}
            opacity=".75"
          />
          <g clipPath="url(#outlet)">
            <path d={stream} stroke="#1495ab" strokeWidth="34" />
            <path d={stream} stroke="url(#paint3)" strokeWidth="31" />
          </g>
          <g clipPath="url(#inland)">
            <path d={stream} stroke="#4b6351" strokeWidth="44" />
            <path d={stream} stroke="#eed6a3" strokeWidth="39" />
            <path d={stream} stroke="#5bdede" strokeWidth="34" />
            <path d={stream} stroke="url(#paint3)" opacity=".8" strokeWidth="28" />
            <path d={stream} stroke="#c8fff3" strokeWidth="2" strokeDasharray="12 32 2 4" opacity=".66" />
          </g>
        </g>
        {spans.map(({ x, y, angle }) => (
          <g key={x + ',' + y} transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ')'}>
            <g transform="translate(0 30) scale(1 .82)">
              <Sprite kind="bridge" size={87} />
            </g>
          </g>
        ))}
        {impact && event && (event.recovered || event.phase === 'impact' || event.phase === 'warning') && (
          <g transform={'translate(' + project(impact).x + ' ' + project(impact).y + ')'}>
            <ellipse
              rx="34"
              ry="22"
              fill="#523a4f"
              stroke="#f7bf6a"
              strokeWidth="5"
              opacity={event.phase === 'warning' ? 0.4 : 1}
            />
            {event.phase !== 'warning' && (
              <g className={event.phase === 'impact' ? 'meteor' : ''}>
                <Sprite kind="crystal" size={55} lit />
              </g>
            )}
          </g>
        )}
        {objects.map(({ id, kind, biome, x, y, size }) => (
          <g key={id} transform={'translate(' + x + ' ' + y + ')'}>
            {climates[biome].night && (
              <circle cy={-size / 2} r={size * 0.84} fill="url(#spark)" opacity=".36" />
            )}
            <Sprite kind={kind} size={size} lit={kind === 'crystal' && lit && hash(id) % 3 === 0} />
          </g>
        ))}
        {effect === 'eclipse' && <path d={coast} fill="#19083d" opacity=".42" />}
        {effect === 'thaw' && (
          <path
            d={stream}
            clipPath="url(#inland)"
            stroke="#befef7"
            strokeWidth="14"
            opacity=".7"
            fill="none"
            strokeDasharray="20 7"
          />
        )}
        {effect === 'signal' && (
          <path d={road} stroke="#36edf1" strokeWidth="6" fill="none" className="signal-path" />
        )}
      </g>
    </svg>
  );
});
