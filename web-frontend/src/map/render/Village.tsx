import { memo, useId } from 'react';
import { ShoreDetail } from '../../world/living/ShoreDetail';
import atlas from '../art/village.webp';
import { Sprite } from '../art/Sprite';
import lakes from '../art/water.webp';
import type { Biome } from '../../services/expedition';
import { hash, project, type Chart } from '../generation/chart';
import { lake, safeBasin } from '../generation/village';
import type { VillageState } from '../../world/interaction';
import type { Scene } from '../../world/living/story';

// Each piece is grounded by its own footprint. Buildings, bridge and water
// are separate from the screen-space controls, which keep a constant hit size.
const pieces = [
  [2, 0, 407, 396],
  [421, 0, 410, 393],
  [836, 0, 418, 389],
  [0, 397, 415, 399],
  [420, 395, 402, 407],
  [826, 501, 428, 245],
  [0, 812, 405, 428],
  [410, 830, 429, 390],
  [846, 813, 404, 418],
];

function Piece({ i, x, y, w, glow = false }: { i: number; x: number; y: number; w: number; glow?: boolean }) {
  const rect = pieces[i],
    h = (w * rect[3]) / rect[2];
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      {i !== 7 && (
        <ellipse cx={w * 0.05} cy={-w * 0.065} rx={w * 0.57} ry={w * 0.14} fill="url(#soil-shadow)" />
      )}
      <ShoreDetail art={i} width={w}>
        <svg x={-w / 2} y={-h} width={w} height={h} viewBox={rect.join(' ')} overflow="hidden">
          <image href={atlas} width={1254} height={1254} />
        </svg>
      </ShoreDetail>
      {glow && <circle cy={-h * 0.41} r={w * 0.43} fill="url(#lamplight)" />}
    </g>
  );
}
// Reflections use the settlement seed and stay clipped to the existing lake.
// Both skies meet at the same straight cutoff across zoom, reload and expansion.
function Reflections({ seed }: { seed: number }) {
  return (
    <g aria-hidden="true" pointerEvents="none" className="lake-reflections">
      {[-1, 1].map((side) => {
        const glints = Array.from({ length: side < 0 ? 18 : 31 }, (_, i) => {
          const n = hash(i + '/water/' + side + '/' + seed);
          const dx = 2 + (n % 57);
          const dy = ((n >>> 9) % 61 - 30) * (1 - dx / 118);
          return 'M' + side * dx + ' ' + dy + (i % 9 ? 'h.35' : 'h2m-1-1.2v2.4');
        });
        return (
          <g key={side} stroke={side < 0 ? '#ffebb8' : '#b3f9ff'} fill="none">
            <path d={glints.join('')} opacity=".69" strokeWidth="1.15" />
          </g>
        );
      })}
      <path d="M0 -29V29" stroke="#bbf9ff" strokeWidth=".85" opacity=".38" />
    </g>
  );
}

export default memo(function Village({
  map,
  state,
  scene,
  biome,
}: {
  map: Chart;
  biome: Biome;
  state?: VillageState;
  scene?: Scene;
}) {
  const uid = useId();
  const v = safeBasin(map);
  if (!v) return null;
  const { x, y, rx, ry, shape, sites, inlet, outlet } = lake(v);
  const [dock, wheel, house, station, dome, , ring] = sites;
  const parent = project(map.plots.find((p) => p.id === v.approach)!);
  const active = state?.wheel === 'flowing';
  const wake = scene && scene !== 'quiet';
  const east = parent.x > x;
  const point = (p: { x: number; y: number }) => [p.x, p.y].join(',');
  const trail =
    'M' +
    point(parent) +
    ' Q' +
    [east ? station.x + 97 : house.x - 90, parent.y] +
    ' ' +
    point(east ? station : house) +
    ' M' +
    point(dock) +
    ' Q' +
    [wheel.x, wheel.y + 64] +
    ' ' +
    point(wheel) +
    ' L' +
    point(house) +
    ' Q' +
    [x - 160, y - ry - 35] +
    ' ' +
    [x, y - ry - 14] +
    ' T' +
    point(dome) +
    ' L' +
    point(station);
  const pool =
    biome === 'frost'
      ? 1
      : ['basalt', 'arcane', 'mirror', 'fungal'].includes(biome)
        ? 2
        : biome === 'ancient'
          ? 3
          : 0;
  const reeds = { x: wheel.x - 16, y: wheel.y + 116 };
  const tail =
    'M' +
    point(outlet) +
    ' Q' +
    [wheel.x + 26, wheel.y + 9] +
    ' ' +
    [wheel.x + 32, wheel.y + 48] +
    ' t-50,74';
  return (
    <g className="village">
      <defs>
        <clipPath id={uid + 'pool'}>
          <path d={shape} />
        </clipPath>
      </defs>
      <g fill="none">
        <path d={trail} stroke="#634322" strokeWidth={9} opacity=".3" transform="translate(1 2)" />
        <path d={trail} stroke="#cd9755" strokeWidth={7} />
        <path d={trail} stroke="#ffdd91" strokeWidth={4} />
        <path d={tail} stroke="#264832" opacity=".44" strokeWidth="18" />
        <path d={tail} stroke="#105a62" strokeWidth="12" />
        <path d={tail} stroke="url(#paint3)" opacity=".79" strokeWidth={active ? 11 : 6} />
        <path
          className="lake-current"
          d={tail}
          stroke="#fff"
          opacity={active ? 0.7 : 0.23}
          strokeDasharray="2 31 5 4"
          strokeWidth={2}
        />
      </g>
      <svg
        x={x - rx * 1.14}
        y={y - ry * 1.71}
        width={rx * 2.28}
        height={ry * 2.97}
        viewBox={[(pool % 2) * 768, Math.floor(pool / 2) * 512, 768, 512].join(' ')}
        overflow="hidden"
        preserveAspectRatio="none"
      >
        <image href={lakes} width="1536" height="1024" />
      </svg>
      <g clipPath={'url(#' + uid + 'pool)'}>
        {wake && (
          <g transform={'translate(' + (x - rx * 0.53) + ' ' + y + ')'}>
            <Reflections seed={v.seed} />
          </g>
        )}
        <g opacity={wake ? 0.71 : 0.26}>
          <Piece i={7} x={ring.x} y={ring.y + 6} w={ring.width} />
        </g>
        {Array.from({ length: 20 }, (_, i) => (
          <path
            key={i}
            d={'M' + [x - rx + ((i * 77 + v.seed) % (rx * 2)), y - ry + ((i * 43) % (ry * 2))] + 'q9 2 26 0'}
            stroke="#d1fff4"
            strokeWidth={i % 4 ? 1 : 2.5}
            opacity=".33"
          />
        ))}
        {wake && (
          <ellipse
            cx={ring.x}
            cy={ring.y - 32}
            rx={75}
            ry={40}
            stroke="#a5edea"
            opacity=".55"
            fill="none"
            strokeWidth="1.6"
            strokeDasharray="46 9"
          />
        )}
      </g>
      <Piece i={5} x={inlet.x} y={inlet.y + 5} w={72} />
      <Piece i={5} x={wheel.x + 30} y={wheel.y + 30} w={49} />
      <g transform={'translate(' + reeds.x + ' ' + reeds.y + ')'}>
        <ellipse rx="32" ry="12" fill="#195c59" />
        <ellipse rx="28" ry="9" fill="url(#paint3)" opacity=".7" />
        <g transform="translate(-17,8)">
          <Sprite kind="rock" size={42} />
        </g>
        <g transform="translate(17,13)">
          <Sprite kind="willow" size={64} />
        </g>
      </g>
      {sites
        .filter((s) => s.kind !== 'ring')
        .sort((a, b) => a.y - b.y)
        .map((s) => (
          <Piece
            key={s.id}
            i={s.art}
            x={s.x}
            y={s.y}
            w={s.width}
            glow={(active && ['wheel', 'station'].includes(s.kind)) || (!!wake && s.kind === 'observatory')}
          />
        ))}
      {active && (
        <>
          <Piece i={8} x={house.x + 45} y={house.y + 30} w={39} />
          <g transform={'translate(' + (wheel.x + 26) + ' ' + (wheel.y - 38) + ') scale(.64 1)'}>
            <g className="wheel-drive">
              {[0, 30, 60, 90, 120, 150].map((a) => (
                <path
                  key={a}
                  d="M0 -22V22"
                  stroke="#bc814b"
                  strokeWidth="3"
                  transform={'rotate(' + a + ')'}
                />
              ))}
            </g>
          </g>
        </>
      )}
    </g>
  );
});
