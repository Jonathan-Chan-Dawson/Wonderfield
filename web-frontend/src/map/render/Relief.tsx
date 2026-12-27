import { segments } from './SecondSignal';
import { memo, useId, useMemo } from 'react';
import atlas from '../art/relief.webp';
import { hash } from '../generation/chart';
import type { Box } from '../generation/village';
import {
  cliffFaces,
  highlandFeatures,
  spring,
  waterfall,
  type Fragment,
  type ReliefProps,
} from './reliefGeometry';

const columns = [0, 418, 834, 1254];
const rows = [0, 354, 758, 1254];

// Crop just the sprite in this nested viewport. Peaks are anchored at the
// ground contact, while inverted crags grow down from the exposed coastline.
function Outcrop({ art, x, y, width, height }: Fragment) {
  const col = art % 3;
  const row = Math.floor(art / 3);
  const bounds = [columns[col], rows[row], columns[col + 1] - columns[col], rows[row + 1] - rows[row]];
  return (
    <svg
      x={x - width / 2}
      y={art < 6 ? y - height : y}
      width={width}
      height={height}
      viewBox={bounds.join(' ')}
      overflow="hidden"
      preserveAspectRatio="none"
    >
      <image href={atlas} width={1254} height={1254} />
    </svg>
  );
}

export const Highlands = memo(function Highlands({ map, regions }: ReliefProps) {
  const pieces = useMemo(() => highlandFeatures({ map, regions }), [map, regions]);
  return (
    <g aria-hidden="true">
      {pieces.map((part, i) => (
        <g key={i}>
          <ellipse
            cx={part.x + part.width * 0.07}
            cy={part.y - part.height * 0.21}
            rx={part.width * 0.52}
            ry={part.height * 0.31}
            fill="url(#soil-shadow)"
            opacity=".7"
          />
          <Outcrop {...part} />
        </g>
      ))}
    </g>
  );
});

// Scatter several magnitudes of stars with one path per magnitude. Their
// whole pattern is fixed in map space, including when a new branch appears.
const stars = [140, 42, 6].map((n, band) =>
  Array.from({ length: n }, (_, i) => {
    const h = hash('sky/' + band + '/' + i + '/wonder');
    const x = 5 + (h % 871);
    const y = 5 + ((h >>> 12) % 659);
    return `M${x} ${y}` + (band === 2 ? 'v5m-2.5 -2.5h5' : 'h.1');
  }).join(''),
);

// One broken plate repeats at different lengths around a much larger orbit.
// The little empty sockets echo the submerged instruments in the settlement.
function Arc({ id, plate }: { id: string; plate: string }) {
  return (
    <g className="great-ring" opacity=".67">
      <defs>
        <g id={plate}>
          <path
            d="M-36 -1108L-18 -1117H0A1117 1117 0 0 1 342 -1063L309 -1058L324 -1048L297 -1035L307 -1026A1071 1071 0 0 0 0 -1071L10 -1088L-30 -1092L-9 -1105Z"
            fill="#192942"
            stroke="#314359"
            strokeWidth="1.5"
          />
          <path
            d="M-12 -1114A1114 1114 0 0 1 331 -1064M17 -1082A1082 1082 0 0 1 311 -1036"
            stroke={'url(#' + id + 'bronze)'}
            strokeWidth="5"
            fill="none"
          />
          <path
            d="M10 -1096A1096 1096 0 0 1 301 -1054"
            stroke="#958776"
            strokeDasharray="16 6 2 9 66 20"
            strokeWidth="2"
            fill="none"
          />
          <g transform="translate(120 -1089)">
            <circle r="24" fill="#182e3f" stroke="#877666" strokeWidth="3" />
            <circle r="16" fill="#020816" stroke="#5a6473" strokeWidth="2" />
          </g>
        </g>
      </defs>
      {segments.map((angle) => (
        <use key={angle} href={'#' + plate} transform={`rotate(${angle})`} />
      ))}
      <circle r="1062" stroke="#ffd281" strokeWidth="2" strokeDasharray="2 16 2 16 4 106" fill="none" />
    </g>
  );
}

function Sky({ id, seed, extent, plate }: { id: string; plate: string; seed: number; extent: Box }) {
  return (
    <>
      <defs>
        <pattern id={id + 'stars'} width="881" height="669" patternUnits="userSpaceOnUse">
          <rect width="881" height="669" fill="#040914" />
          {stars.map((s, i) => (
            <path
              key={i}
              d={s}
              fill="none"
              stroke={i === 2 ? '#fff2bf' : '#d1f4ff'}
              strokeWidth={[1.1, 2, 1.15][i]}
              opacity={[0.48, 0.55, 0.78][i]}
            />
          ))}
        </pattern>
        <radialGradient id={id + 'mist'}>
          <stop stopColor="#97ddff" />
          <stop offset=".45" stopColor="#569ccb" stopOpacity=".6" />
          <stop offset="1" stopColor="#2752a6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'bronze'} x2=".78" y2="1">
          <stop stopColor="#cc9f5f" />
          <stop offset=".56" stopColor="#224465" />
          <stop offset="1" stopColor="#94794a" />
        </linearGradient>
      </defs>
      <g className="outer-sky">
        {/* Only the mask's bounds can be seen. Keep the tiled stars in map
            coordinates without expanding the painted layer beyond the mask. */}
        <rect {...extent} fill={'url(#' + id + 'stars)'} />
        <g transform={`rotate(${-12 - (seed % 17)})`} fill={'url(#' + id + 'mist)'}>
          <ellipse rx="1340" ry="610" opacity=".37" />
          <ellipse cx="-360" cy="195" rx="1140" ry="123" opacity=".15" />
        </g>
        <g transform={`rotate(${seed % 60})`}>
          <Arc id={id} plate={plate} />
        </g>
      </g>
    </>
  );
}

// Cover the last few pixels of the surface stream where it tips over the lip.
export const RiverLip = memo(function RiverLip({ map }: ReliefProps) {
  const falls = useMemo(() => waterfall(map), [map]);
  const source = useMemo(() => spring(map), [map]);
  const channel = useId();
  return (
    <g aria-hidden="true">
      {source && (
        <g transform={`translate(${source.x} ${source.y})`}>
          <Outcrop
            art={map.seed % 3 === 2 ? 1 : 0}
            width={source.compact ? 107 : 188}
            height={source.compact ? 81 : 148}
            x={-6}
            y={25}
          />
          <defs>
            <clipPath id={channel}>
              <path d="M-33 -8Q-12 -19 -5 -17L7 -23L29 -18L34 -8L27 -7L28 2L21 6L27 13L19 16L17 23L9 21L4 24L-2 19L-8 23L-8 15L-19 19L-25 10L-34 7Z" />
            </clipPath>
          </defs>
          <g clipPath={'url(#' + channel + ')'}>
            <Outcrop art={7} x={4} y={-36} width={109} height={145} />
          </g>
          <path
            d="M-11 18Q-4 16 -3 20L3 18L9 22L14 19M-2 24Q9 27 16 23"
            stroke="#b9f7fe"
            strokeWidth="1.3"
            opacity=".85"
            fill="none"
          />
          <path d="M-11 21h.1m5 -5h.1m12 2h.1m5 -2h.1m5 4h.1" stroke="#f5ffff" strokeWidth="1.8" />
        </g>
      )}
      {falls && (
        <g transform={`translate(${falls.x} ${falls.y})`} fill="none">
          <path
            d="M-23 -14Q-18 -4 -17 11L-13 5 -11 15 -5 6 -3 13 4 4 8 13 14 2Q13 -6 4 -20Z"
            opacity=".64"
            fill="#6ce4e3"
          />
          <path
            d="M-25 -20Q-13 -5 -17 8M-16 -10Q-10 -5 -10 12M-12 -19Q-4 -11 -2 12M-4 -17Q7 -10 7 5M3 -24Q17 -12 15 2"
            stroke="#a9faff"
            strokeWidth="1.5"
          />
          <path
            d="M-20 -5L-15 -3 -12 -6 -8 -3 -6 -7 -3 -5 1 -9 4 -7 6 -11 9 -9 12 -10"
            stroke="white"
            strokeWidth="2.3"
          />
          <path
            d="M-22 -3h.1m-4 2h.1m15 0h.1m5 -9h.1m16 -6h.1m7 3h.1m6 4h.1"
            stroke="white"
            strokeWidth="2.6"
          />
        </g>
      )}
    </g>
  );
});

export default memo(function Relief({ map, extent, plate }: ReliefProps & { extent: Box; plate?: string }) {
  const id = useId();
  const { curtain, walls, strata, faces, falls, pools } = useMemo(() => cliffFaces(map), [map]);
  const mist = 'url(#' + id + 'mist)';
  return (
    <g aria-hidden="true">
      <Sky id={id} seed={map.seed} extent={extent} plate={plate ?? id + 'plate'} />
      <path d={walls} fill="#282338" />
      <path d={strata} stroke="#978571" strokeWidth="3" opacity=".55" fill="none" />
      <defs>
        <clipPath id={id + 'curtain'}>
          <path d={curtain} />
        </clipPath>
      </defs>
      <g clipPath={'url(#' + id + 'curtain)'}>
        {faces.map((part, i) => (
          <Outcrop key={i} {...part} />
        ))}
      </g>
      {faces
        .filter((_, i) => i % 4 === 1)
        .map(({ x, y, width, height }, i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y + height - 18}
            rx={width * 1.4}
            ry={height * 0.39}
            fill={mist}
            opacity=".29"
          />
        ))}
      {falls && (
        <g>
          <g clipPath={'url(#' + id + 'curtain)'}>
            <Outcrop
              art={7}
              x={falls.x + 4}
              y={falls.y - falls.height * 0.19}
              width={187}
              height={falls.height}
            />
          </g>
          <g transform={`translate(${falls.x} ${falls.y})`}>
            <ellipse rx="111" ry="215" cy="138" fill={mist} opacity=".59" />
            <path
              d="M-16 -6 Q-11 11 -16 42 M-5 1 Q-11 22 -8 74 M5 0 Q1 25 2 54"
              stroke="#d0fbff"
              strokeWidth="2"
              fill="none"
              opacity=".56"
            />
            <ellipse rx="125" ry="51" cy={falls.height * 0.77} fill={mist} opacity=".4" />
          </g>
        </g>
      )}
      {pools && <path d={pools} fill="#278790" stroke="#64cdcc" strokeWidth="11" />}
    </g>
  );
});
