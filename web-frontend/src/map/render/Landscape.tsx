import { families, familyOf } from '../generation/regions';
import { ventOffset } from '../art/ventOffset';
import { VolcanicVent } from '../art/VolcanicVent';
import { SecondSignal } from './SecondSignal';
import { riverBanks } from '../generation/shore';
import { LandmarkArt } from '../art/Landmark';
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
    const { grove } = climates[biome];
    const roll = (h >>> 12) % 100;
    // Low-frequency fields leave open meadows between groups. Never scatter
    // structures where a learner could mistake them for a destination.
    const shelter = Math.sin(t.q * .68 + map.seed) + Math.cos(t.r * .87 - map.seed) + t.wet * .65;
    const luminous = biome === 'fungal' || biome === 'arcane' || biome === 'cosmic';
    const foliage = grove.filter((a) => ['oak', 'pine', 'fir', 'willow', 'bloom', 'coral'].includes(a));
    let kind: Asset;
    if (biome === 'volcano' && !bank && !coast && roll < 18) kind = 'lava';
    else if (biome === 'desert' && !bank && roll < 23) kind = 'dune';
    else if (biome === 'cosmic' && roll < 18) kind = 'crystal';
    else if (coast && roll < 39) kind = 'rock';
    else if (luminous && roll < 14 && away) kind = 'crystal';
    else if (roll < 8) kind = biome === 'desert' ? 'dune' : 'rock';
    else if (!foliage.length || shelter < -.21 || roll > 54 + shelter * 18) continue;
    else kind = foliage[(h >>> 5) % foliage.length];
    const size = (kind === 'rock' ? 39 : kind === 'crystal' ? 48 : 73) *
      (.72 + ((h >>> 22) % 56) / 100) * (bank || coast ? .69 : 1);
    if (
      !away && plots.some((p) => Math.abs(p.x - x) < 95 && y > p.y - 118 && y < p.y + 72)
    ) continue;
    if (
      clearingsForBeacons.some(
        (p) => Math.abs(p.x - x) < size * 0.35 + 24 && y > p.y - 42 && y - size < p.y + 8,
      )
    )
      continue;
    objects.push({ id, kind, x, y, size, biome });
    if (away && !coast && !bank && shelter > .85 && foliage.includes(kind)) {
      const companion = foliage[(h >>> 7) % foliage.length];
      objects.push({ id: id + '/sapling', kind: companion, x: x + (h % 2 ? 24 : -24), y: y + 9, size: size * .61, biome });
    }
  }
  objects.sort((a, b) => a.y - b.y);
  const spans = new Map<string, { x: number; y: number; angle: number; cell: string }>();
  for (const road of map.roads)
    road.forEach((p, i) => {
      if (!wet.has(key(p)) || !road[i - 1] || !road[i + 1]) return;
      const a = project(road[i - 1]),
        b = project(road[i + 1]);
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      spans.set(key(p), { cell: key(p), ...project(p), angle: ((angle + 270) % 180) - 90 });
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
  topic?: string;
  terrainMask?: string;
  signal?: import('../../types').Point;
  map: Chart;
  regions?: Plan['regions'];
  event?: EventState;
  guideTo?: string;
  restored?: string[];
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
  topic,
  signal,
  map,
  regions,
  event,
  lit,
  guideTo,
  restored = [],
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
  // The route remembers work, independently of visibility, score and story.
  const learned = new Set(map.plots.filter(p => restored.includes(p.id)).map(key));
  const bright = roads.filter(r => r.length && (learned.has(key(r[0])) || learned.has(key(r[r.length - 1]))));
  const destination = map.plots.find(p => p.id === guideTo);
  const guided = shadow === 'mist' && destination ?
    roads.find(r => r.length && key(r[r.length-1]) === key(destination)) : undefined;
  const lamps = new Set(bright.flat().map(key));
  const road = roads.map((r) => path(r)).join('');
  const home = climates[biomeAt(map, regions, map.plots[0].id)];
  const climate = biomeAt(map, regions, map.plots[0].id);
  const paving = climate === 'volcano' ? ['#643733','#eb8755','#ffdd97'] :
    climate === 'machine' ? ['#624239','#ca9665','#f5d695'] :
    climate === 'ancient' || climate === 'desert' ? ['#947351','#dcb677','#ffe6ae'] :
    climate === 'wilds' || climate === 'meadow' ? ['#827243','#dcb877','#ffe7ac'] :
    climate === 'cosmic' || climate === 'arcane' || climate === 'mirror' ? ['#564570','#bbadd9','#fff1ff'] :
    climate === 'frost' || climate === 'sky' || climate === 'sunken' ? ['#477287','#8ac3ce','#e8fcfa'] :
    ['#a27a44',expedition ? '#fac678' : '#edd299','#fff0bd'];
  const culture = familyOf(biomeAt(map, regions, map.plots[0].id), regions?.find(r=>r.conceptIds.includes(map.plots[0].id)), topic);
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
            const radius = (i === 0 ? 420 : shadow === 'deep' ? 262 : 318) + (hash(key(plot) + map.seed) % 25);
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
          <path d={coast} stroke="#216276" strokeWidth={12} opacity=".46" fill="none" />
          <path d={coast} stroke="#8eccc1" strokeWidth={6} fill={home.color} />
          <path d={coast} stroke="#fff6d3" strokeWidth={3} strokeDasharray="37 8 11 15 83 4" fill="none" />
          <g clipPath="url(#inland)">
            {[...groups].map(([biome, cells]) => {
              const { texture, color, night } = climates[biome];
              const alpine = biome === 'frost';
              const base = alpine ? '#93c7dc' : color;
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
                    fill={'url(#paint' + texture + ')'}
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
                        .filter((c) => c.height > 1.22 && c.r < 0 && hash(key(c)) % 3 === 1)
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
          {/* Regional light follows the stored owner and stays behind the highlands. */}
          <g clipPath="url(#inland)">
            {map.plots.map((plot) => {
              const biome = biomeAt(map, regions, plot.id);
              const region = regions?.find((r) => r.conceptIds.includes(plot.id));
              const family = familyOf(biome, region, topic);
              const { x, y } = project(plot);
              const tint = families[family];
              return (
                <g key={plot.id} data-family={family} transform={`translate(${x} ${y}) rotate(-21)`}>
                  <radialGradient id={mask + '-glade-' + plot.id}>
                    <stop stopColor={biome === 'volcano' ? '#ff8738' : tint.light} stopOpacity={biome === 'volcano' ? .56 : climates[biome].night ? .26 : .59} />
                    <stop offset="1" stopColor={tint.light} stopOpacity="0" />
                  </radialGradient>
                  <ellipse cx="-25" cy="-19" rx="275" ry="146" fill={'url(#' + mask + '-glade-' + plot.id + ')'} />
                  <ellipse cy="-6" rx="76" ry="29" fill={tint.shade} opacity=".12" />
                  {biome === 'volcano' && <g fill="none" strokeLinecap="round">
                    <path d="M-193 9L-158-22L-121-18L-93-39L-59-30M78 48L111 31L125 4L171-6L192-31" stroke="#73362d" strokeWidth="9"/>
                    <path d="M-193 9L-158-22L-121-18L-93-39L-59-30M78 48L111 31L125 4L171-6L192-31" stroke="#ffaa55" strokeWidth="3"/>
                  </g>}
                  {biome === 'cosmic' && <g fill="none" stroke="#e5eaff" opacity=".54">
                    <ellipse rx="148" ry="57" strokeDasharray="1 13" strokeWidth="3" strokeLinecap="round"/>
                    <ellipse rx="121" ry="46"/>
                  </g>}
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
            <path d={road} stroke="#4f492a" opacity=".21" strokeWidth="20" transform="translate(1 3)" />
              <path d={road} stroke={paving[0]} strokeWidth="14" />
              <path d={road} stroke={paving[1]} strokeWidth="11" />
              <path d={road} stroke={paving[2]} strokeWidth="6" opacity=".64" />
              <path d={road} stroke={paving[0]} strokeWidth={climate === 'ancient' ? 11 : 3} opacity=".42"
                strokeDasharray={climate === 'ancient' ? '2 17' : climate === 'machine' ? '7 8' : '1 13 2 47 5 39'} />
            {guided && <path d={path(guided)} stroke="#f8ff8e" strokeWidth="16" opacity=".76" />}
            {bright.length > 0 && <path d={bright.map(r => path(r)).join('')} stroke="#fff599" strokeWidth="5" />}
          </g>
          <Watercourse tiles={water} seed={map.seed} />
          <RiverLip map={map} />
          <Village
            biome={biomeAt(map, regions, map.village?.approach ?? map.plots[0].id)}
            map={map}
            state={state}
            scene={scene}
          />
          {spans.map(({ x, y, angle, cell }) => (
            <g key={x + ',' + y} transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ')'}>
              <g transform="translate(0 30) scale(1 .82)">
                <Sprite kind="bridge" size={87} />
                {lamps.has(cell) &&
                  [-1,1].map(side => <g key={side} transform={'translate('+side*25+' -34)'}>
                    <circle r="11" fill="#ffbf44" opacity=".36" />
                    <circle r="4" fill="#fff9b7" stroke="#936421" />
                  </g>)}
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
              <g transform={'translate(' + banks.stone.x + ' ' + banks.stone.y + ') scale(.39)'}>
                <LandmarkArt role={families[culture].landmark} family={culture} completed={moved} />
              </g>
              <g transform={'translate(' + banks.reed.x + ' ' + banks.reed.y + ') scale(.32)'}>
                <LandmarkArt role={families[culture].landmark} family={culture} completed={moved} />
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
