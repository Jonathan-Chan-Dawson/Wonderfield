import { ventOffset } from '../art/ventOffset';
import { VolcanicVent } from '../art/VolcanicVent';
import { SecondSignal } from './SecondSignal';
import { riverBanks } from '../generation/shore';
import { Stonebanks, ReedCities } from '../art/civilizations/Valley';
import { surveyPoint } from '../generation/village';
import { FrontierLight } from '../ui/MapShadowSetting';
import { usePreferences } from '../../hooks/usePreferences';
import Watercourse from './Watercourse';
import { Sky } from './Expanse';
import Relief, { Highlands, RiverLip } from './Relief';
import Village from './Village';
import type { VillageState } from '../../world/interaction';
import type { Scene } from '../../world/living/story';
import { memo, useId, useMemo } from 'react';
import { clearings, type EventState } from '../../world/events';
import { type Plan, type Biome } from '../../services/expedition';
import { Sprite, Paints, climates, type Asset } from '../art/Sprite';
import {
  key,
  project,
  hash,
  contour,
  neighbors,
  inVillage,
  nearestPlot,
  type Cell,
  type Chart,
  type Tile,
} from '../generation/chart';

export function biomeAt(map: Chart, regions: Plan['regions'] | undefined, id: string): Biome {
  if (map.rift?.id === id) return 'volcano';
  return (
    regions?.find((r) => r.conceptIds.includes(id))?.biome ??
    (['meadow', 'frost', 'basalt'] as const)[map.seed % 3]
  );
}
type Decoration = { id: string; kind: Asset; x: number; y: number; size: number; biome: Biome };
function plant(map: Chart, regions?: Plan['regions']) {
  const { impact, gate } = clearings(map);
  const banks = riverBanks(map);
  const land = new Set(map.tiles.map(key));
  const water = map.tiles.filter((t) => t.river).sort((a, b) => a.r - b.r);
  const wet = new Set(water.map(key));
  const reserved = new Set(map.roads.flat().map(key));
  const plots = map.plots.map(project);
  const objects: Decoration[] = [];
  // Reserve a small clearing even before placement. Opening the Field Kit must
  // never move a tree or plant the mechanism through an existing trunk.
  const clearingsForBeacons = map.plots.flatMap((p) => surveyPoint(map, p.id) ?? []);
  const groups = new Map<Biome, Tile[]>();
  const north = Math.min(...map.tiles.map((t) => project(t).y));
  for (const t of map.tiles) {
    const biome = biomeAt(map, regions, t.owner ?? nearestPlot(t, map.plots).id);
    if (!groups.has(biome)) groups.set(biome, []);
    groups.get(biome)!.push(t);
    if (map.rift && t.owner === map.rift.id) continue;
    if (inVillage(t, map.village) || project(t).y < north + 124) continue;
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
    if (banks && [banks.reed, banks.stone].some((p) => Math.abs(x - p.x) < 70 && Math.abs(y - p.y) < 78))
      continue;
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
    if (
      clearingsForBeacons.some(
        (p) => Math.abs(p.x - x) < size * 0.35 + 24 && y > p.y - 42 && y - size < p.y + 8,
      )
    )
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
  return { objects, banks, water, spans: [...spans.values()], groups, impact };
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
  terrainMask?: string;
  signal?: import('../../types').Point;
  map: Chart;
  regions?: Plan['regions'];
  event?: EventState;
  lit: boolean;
  expedition: boolean;
  effect?: string;
  state?: VillageState;
  scene?: Scene;
  lore?: boolean;
  moved?: boolean;
};
export default memo(function Landscape({
  terrainMask,
  signal,
  map,
  regions,
  event,
  lit,
  expedition,
  effect,
  state,
  scene,
  lore = false,
  moved = false,
}: Props) {
  const { tiles, roads } = map;
  const offset = map.rift && ventOffset(roads, map.rift);
  const { objects, banks, water, groups, impact, spans } = useMemo(() => plant(map, regions), [map, regions]);
  const coast = useMemo(() => contour(tiles), [tiles]);
  const { shadow } = usePreferences();
  const ownMask = useId().replace(/:/g, '') + '-frontier';
  const mask = terrainMask ?? ownMask;
  // A continuous luminance mask covers the whole painted stack, including
  // vertical overhangs and independent sprites. Only known places admit light.
  const extent = useMemo(() => {
    const pts = tiles.map(project),
      xs = pts.map((p) => p.x),
      ys = pts.map((p) => p.y);
    const x = Math.min(...xs) - 560,
      y = Math.min(...ys) - 560;
    return { x, y, width: Math.max(...xs) - x + 560, height: Math.max(...ys) - y + 560 };
  }, [tiles]);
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
        <radialGradient id="snowdrift">
          <stop stopColor="#f7fcff" stopOpacity=".7" />
          <stop offset="1" stopColor="#b4e1f1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={mask + '-light'}>
          <stop offset=".22" stopColor="white" />
          <stop offset=".43" stopColor="white" stopOpacity=".92" />
          <stop offset=".62" stopColor="white" stopOpacity=".58" />
          <stop offset=".83" stopColor="white" stopOpacity=".16" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        {/* Soften only the two strokes, never the sprites or route details. */}
        <filter
          id={mask + '-feather'}
          filterUnits="userSpaceOnUse"
          {...extent}
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <mask id={mask} maskUnits="userSpaceOnUse" {...extent}>
          <rect {...extent} fill="#101010" />
          <path d={coast} fill="#151515" />
          {map.plots.map((plot, i) => {
            const { x, y } = project(plot);
            const radius = (i === 0 ? 420 : 318) + (hash(key(plot) + map.seed) % 25);
            return (
              <ellipse
                key={plot.id}
                cx={x}
                cy={y - 26}
                rx={radius}
                ry={radius * 0.92}
                fill={'url(#' + mask + '-light)'}
              />
            );
          })}
          {map.rift && !map.rift.lesson && (
            <ellipse
              cx={project(map.rift).x}
              cy={project(map.rift).y}
              rx={315}
              ry={260}
              fill={'url(#' + mask + '-light)'}
            />
          )}
          {map.village && (
            <ellipse
              cx={project(map.village).x}
              cy={project(map.village).y - 20}
              rx="426"
              ry="323"
              fill={'url(#' + mask + '-light)'}
            />
          )}
          {banks && lore && (
            <ellipse
              cx={banks.reed.x - 52}
              cy={banks.stone.y - 16}
              rx="218"
              ry="169"
              fill={'url(#' + mask + '-light)'}
            />
          )}
          <g fill="none" filter={'url(#' + mask + '-feather)'}>
            <path d={coast} stroke="black" strokeWidth={81} strokeOpacity=".65" />
            <path d={road} stroke="white" strokeWidth={48} strokeOpacity=".78" />
          </g>
          <FrontierLight mode={shadow} extent={extent} />
        </mask>
        <clipPath id="inland">
          <path d={coast} />
        </clipPath>
      </defs>
      <Sky map={map} />
      <g data-shadow={shadow} mask={shadow === 'off' ? undefined : 'url(#' + mask + ')'}>
        <Relief map={map} />
        <g>
          <path d={coast} stroke="#333c3b" strokeWidth={3} fill={home.color} />
          <g clipPath="url(#inland)">
            {[...groups].map(([biome, cells]) => {
              const { texture, color, night } = climates[biome];
              const alpine = biome === 'frost';
              const base = alpine ? '#577055' : color;
              const d = groups.size === 1 ? coast : contour(cells);
              return (
                <g key={biome}>
                  {groups.size > 1 && (
                    <path
                      d={d}
                      stroke={base}
                      strokeWidth={40}
                      opacity=".83"
                      fill={base}
                      filter={'url(#' + mask + '-feather)'}
                    />
                  )}
                  <path d={d} fill={base} stroke={base} strokeWidth={2} />
                  <path
                    d={d}
                    fill={'url(#paint' + (alpine ? 0 : texture) + ')'}
                    opacity={alpine ? 0.33 : biome === 'meadow' ? 0.64 : night ? 0.38 : 0.29}
                  />
                  <path
                    d={contour(cells.filter((c) => c.wet > 0.35))}
                    fill={night ? '#190a46' : '#155937'}
                    opacity=".17"
                  />
                  {alpine && (
                    <g clipPath="url(#inland)">
                      {cells
                        .filter((c) => (c.height > 0.9 || c.r <= -4) && hash(key(c)) % 2 === 1)
                        .map((c) => (
                          <ellipse
                            key={key(c)}
                            cx={project(c).x}
                            cy={project(c).y}
                            rx={121}
                            ry={94}
                            fill="url(#snowdrift)"
                          />
                        ))}
                    </g>
                  )}
                </g>
              );
            })}
          </g>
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
                opacity=".49"
              />
            );
          })}
          <Highlands map={map} regions={regions} />
          <g fill="none">
            <path d={road} stroke="#352417" opacity=".31" strokeWidth="11" transform="translate(1 2)" />
            <path d={road} stroke="#c08f50" strokeWidth="8" />
            <path d={road} stroke={expedition ? '#ffc466' : '#f2cd83'} strokeWidth="5" />
            <path d={road} stroke="#fff4b3" strokeWidth="2" opacity=".55" strokeDasharray="45 5 26 2 3 6" />
          </g>
          <Watercourse tiles={water} seed={map.seed} />
          <RiverLip map={map} />
          <Village
            biome={biomeAt(map, regions, map.village?.approach ?? map.plots[0].id)}
            map={map}
            state={state}
            scene={scene}
          />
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
          {lore && banks && (
            <>
              <g transform={'translate(' + banks.stone.x + ' ' + banks.stone.y + ') scale(.79)'}>
                <Stonebanks changed={moved} />
              </g>
              <g transform={'translate(' + banks.reed.x + ' ' + banks.reed.y + ') scale(.7)'}>
                <ReedCities changed={moved} />
              </g>
            </>
          )}
          {offset && map.rift && (
            <g
              data-rift={map.rift.id}
              transform={
                'translate(' + (project(map.rift).x + offset.x) + ' ' + (project(map.rift).y + offset.y) + ')'
              }
            >
              <VolcanicVent seed={map.seed} />
            </g>
          )}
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
      </g>
      {signal && lore && <SecondSignal map={map} source={signal} id={mask} />}
    </svg>
  );
});
