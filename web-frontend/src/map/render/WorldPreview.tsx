import { memo, useId } from 'react';
import type { World } from '../../types';
import { contour, project } from '../generation/chart';
import { bounds, lake, safeBasin, lessonChart } from '../generation/village';
import { climates } from '../art/Sprite';
import { LandmarkArt } from '../art/Landmark';
import { siteFamily, landmarkFor, regionsFor } from '../generation/regions';
import { Highlands } from './Relief';

// Render a light, spoiler-safe projection of the actual chart. No camera,
// story overlay, provider request or second layout runs inside a library card.
export default memo(function WorldPreview({ world, floating = false }: { world: World; floating?: boolean }) {
  const uid = useId(),
    map = world.chart && lessonChart(world,world.chart);
  const course = world.expedition?.expedition;
  const region = course && map ? regionsFor(course, map.seed) : undefined;
  const line = (pts: { x: number; y: number }[]) => pts.map((p) => p.x + ',' + p.y).join(' ');
  const points = world.modules.map((m) => m.position).filter(Boolean);
  if (!map?.tiles?.length && !points.length) return null;
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const box = map?.tiles?.length
    ? bounds(map)
    : {
        x: Math.min(...xs) - 80,
        y: Math.min(...ys) - 80,
        width: Math.max(...xs) - Math.min(...xs) + 160,
        height: Math.max(...ys) - Math.min(...ys) + 160,
      };
  const v = map && safeBasin(map),
    water = v && lake(v);
  return (
    <svg
      aria-hidden="true"
      viewBox={[box.x, box.y, box.width, box.height - (map ? 220 : 0)].join(' ')}
      width="100%"
      height="100%"
      style={{ background: floating ? 'transparent' : '#102b38', display: 'block' }}
    >
      <defs>
        <linearGradient id={uid} x2="0" y2="1">
          <stop stopColor="#204c57" />
          <stop offset="1" stopColor="#0a1c2b" />
        </linearGradient>
      </defs>
      {!floating && (
        <rect
          x={box.x - box.width * 5}
          y={box.y - box.height * 5}
          width={11 * box.width}
          height={11 * box.height}
          fill={'url(#' + uid + ')'}
        />
      )}
      {map?.tiles.length ? (
        <>
          <path transform="translate(0 28)" d={contour(map.tiles)} fill="#172834" />
          <path d={contour(map.tiles)} fill="#4e7953" stroke="#b2b791" strokeWidth={6} />
          {map.plots.map((p) => {
            const biome = map.rift?.id === p.id ? 'volcano' :
              region?.find((r) => r.conceptIds.includes(p.id))?.biome ??
              (['meadow', 'frost', 'basalt'] as const)[map.seed % 3];
            return (
              <path
                key={p.id}
                d={contour(map.tiles.filter((t) => t.owner === p.id))}
                fill={climates[biome]?.color}
              />
            );
          })}
          <Highlands map={map} regions={region} />
          <polyline
            fill="none"
            stroke="#43c2d3"
            strokeWidth={28}
            points={line(
              map.tiles
                .filter((t) => t.river)
                .sort((a, b) => a.r - b.r)
                .map(project),
            )}
          />
          {map.roads.map((r, i) => (
            <polyline key={i} points={line(r.map(project))} fill="none" stroke="#ffcd75" strokeWidth={11} />
          ))}
          {water && (
            <>
              <path d={water.shape} fill="#27a3b4" stroke="#66e0cd" strokeWidth={6} />
              {water.sites
                .filter((s) => s.kind === 'wheel' || s.kind === 'observatory')
                .map((s) => (
                  <g key={s.id} transform={'translate(' + s.x + ' ' + s.y + ')'}>
                    <g transform="scale(.67)">
                      <LandmarkArt role={s.kind === 'wheel' ? 'workshop' : 'lab'} completed={false} />
                    </g>
                  </g>
                ))}
            </>
          )}
          {map.plots.map((p, i) => {
            const district = region?.find(r => r.conceptIds.includes(p.id));
            const activity = course?.modules.find(m => m.key === p.id);
            const family = siteFamily(world, region ?? [], p.id);
            const role = landmarkFor(activity?.type ?? 'overview', family, i === 0);
            const done = world.modules.find(m => m.id === p.id)?.completed;
            return <g transform={'translate(' + project(p).x + ' ' + project(p).y + ')'} key={p.id}>
              {map.rift?.id !== p.id && <g transform={district?.conceptIds[0] !== p.id || world.modules[i]?.discovery ? 'scale(.68)' : undefined}>
                <LandmarkArt role={role} family={family} completed={!!done} biome={district?.biome}
                  small={district?.conceptIds[0] !== p.id} sprout={!!world.modules[i]?.discovery} />
              </g>}
              <circle r={12} fill={done ? '#afff84' : '#ffd27e'} />
            </g>;
          })}
        </>
      ) : (
        <>
          {world.edges.map((e) => {
            const a = world.modules.find((m) => m.id === e.source),
              b = world.modules.find((m) => m.id === e.target);
            return a && b ? (
              <polyline key={e.id} points={line([a.position, b.position])} stroke="#e4ae66" strokeWidth={6} />
            ) : null;
          })}
          {world.modules.map((m) => (
            <circle
              key={m.id}
              cx={m.position.x}
              cy={m.position.y}
              r={24}
              fill={m.completed ? '#abef99' : '#f4dfa0'}
            />
          ))}
        </>
      )}
    </svg>
  );
});
