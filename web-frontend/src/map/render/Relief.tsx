import { segments, orbitFrame } from './SecondSignal';
import { memo, useId, useMemo } from 'react';
import atlas from '../art/relief.webp';
import { hash } from '../generation/chart';
import type { Chart } from '../generation/chart';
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

// Each plate is built around the same pivot. Its aperture is also used by
// the saved signal, so the path and the bevel move as one at fractional zoom.
function Arc({ id }: { id: string }) {
  const paint = (name: string) => 'url(#' + id + name + ')';
  const shell =
    'M-41 -1138L-18 -1151H52L74 -1144L92 -1154A1158 1158 0 0 1 285 -1122L287 -1113L316 -1110L347 -1088L322 -1076L344 -1063L317 -1054L328 -1042L292 -1045L266 -1013L218 -1026L197 -1016L173 -1026A1040 1040 0 0 0 9 -1040L24 -1051L-32 -1062L-15 -1083L-54 -1099L-22 -1110Z';
  return (
    <g className="great-ring" pointerEvents="none">
      <defs>
        <linearGradient id={id + 'slate'} x2=".4" y2="1">
          <stop stopColor="#9f9582" />
          <stop offset=".16" stopColor="#657078" />
          <stop offset=".46" stopColor="#364753" />
          <stop offset=".73" stopColor="#25323f" />
          <stop offset="1" stopColor="#162034" />
        </linearGradient>
        <linearGradient id={id + 'edge'} x2=".89" y2=".3">
          <stop stopColor="#6a675c" />
          <stop offset=".21" stopColor="#ffe2a0" />
          <stop offset=".46" stopColor="#907145" />
          <stop offset=".7" stopColor="#ad915c" />
          <stop offset="1" stopColor="#433f39" />
        </linearGradient>
        <g id={id + 'plate'}>
          <path d={shell} transform="translate(0 25)" fill="#101a29" stroke="#344459" strokeWidth="3" />
          <path
            d="M-17 -1058L22 -1051L9 -1017L-23 -1033ZM60 -1042L86 -1038L84 -1012L73 -1009ZM223 -1042L267 -1029L255 -986L216 -998ZM296 -1054L323 -1038L320 -1017L288 -1028Z"
            fill="#263444"
          />
          <path d={shell} fill={paint('slate')} stroke="#182633" strokeWidth="3" />
          <path
            d="M-17 -1138L53 -1141L75 -1134L99 -1144A1149 1149 0 0 1 283 -1108L315 -1101"
            stroke={paint('edge')}
            strokeWidth="6"
            fill="none"
          />
          <path
            d="M-9 -1121L30 -1126L8 -1090L-26 -1097ZM39 -1091L73 -1128L89 -1123L70 -1085ZM174 -1124L265 -1108L291 -1084L216 -1090L203 -1074L163 -1081ZM228 -1070L284 -1073L310 -1063L254 -1046Z"
            fill="#23323d"
            opacity=".87"
          />
          <path
            d="M16 -1050A1050 1050 0 0 1 179 -1035M218 -1036L264 -1023L289 -1048"
            fill="none"
            stroke={paint('edge')}
            strokeWidth="11"
          />
          <path
            d="M20 -1057Q94 -1056 178 -1042M223 -1043L262 -1031"
            fill="none"
            stroke="#fff1c4"
            strokeWidth="3"
          />
          <path
            d="M-19 -1072Q96 -1079 270 -1042"
            fill="none"
            stroke="#d0b777"
            strokeWidth="3"
            strokeDasharray="20 16 54 7 5 10"
          />
          <path
            d="M41 -1144L25 -1110L52 -1092L28 -1040L21 -1015M214 -1136L191 -1104L215 -1083L203 -1060L211 -1024M275 -1120L298 -1093L290 -1066"
            fill="none"
            stroke="#0b192b"
            strokeWidth="5"
          />
          <path
            d="M45 -1145L30 -1112L59 -1094M220 -1137L197 -1106L223 -1080"
            fill="none"
            stroke="#cbb986"
            strokeWidth="2"
          />
          <g transform="translate(120 -1089)">
            <circle r="49" fill="#152334" stroke={paint('edge')} strokeWidth="7" />
            <circle r="37" fill="#415364" stroke="#ad9a70" strokeWidth="3" strokeDasharray="14 6" />
            <circle r="26" fill="#040c1a" stroke="#071829" strokeWidth="9" />
            <path d="M-25 7A26 26 0 0 0 24 8" fill="none" stroke="#9abccd" strokeWidth="3" />
          </g>
        </g>
      </defs>
      {/* Surviving girders join only some plates. Two isolated ruins still
        face the missing span, with the sheared ends of the ribs exposed. */}
      {[
        [-1, 45],
        [63, 133],
        [173, 249],
        [277, 307],
        [314, 351],
      ].map(([start, end], i) => {
        const angle = ((end - start) * Math.PI) / 180;
        const arc = (r: number) =>
          'M0 ' + -r + 'A' + r + ' ' + r + ' 0 0 1 ' + r * Math.sin(angle) + ' ' + -r * Math.cos(angle);
        return (
          <g key={start} transform={'rotate(' + start + ')'} fill="none" strokeLinecap="butt">
            <path d={arc(1084)} stroke="#101c2b" strokeWidth={i === 3 ? 32 : 97} />
            <path d={arc(1100)} stroke="#384757" strokeWidth={i === 3 ? 24 : 63} />
            <path d={arc(1116)} stroke="#788087" strokeWidth="12" strokeDasharray="69 7 102 3 40 8" />
            <path d={arc(1088)} stroke="#1d2b35" strokeWidth="15" />
            <path d={arc(1060)} stroke="#8f7855" strokeWidth="8" strokeDasharray="11 12 126 8" />
            <path d={arc(1041)} stroke="#544d41" strokeWidth="20" />
            <path d={arc(1034)} stroke="#ffe3a7" strokeWidth="3.6" opacity=".86" />
          </g>
        );
      })}
      {segments.map((angle, i) => (
        <g key={angle} transform={'rotate(' + angle + ')'}>
          <use
            href={'#' + id + 'plate'}
            opacity={[0.94, 0.76, 0.86, 1, 0.87, 0.94, 0.86, 0.75, 0.97, 0.83][i]}
          />
          {i % 3 !== 0 && (
            <path
              d="M312 -1082L355 -1075L384 -1019L361 -1043L332 -1031L345 -1057Z"
              fill="#526072"
              stroke="#8f805e"
              strokeWidth="3"
            />
          )}
        </g>
      ))}
      {/* The empty span stays open. Fragments continue the curve but cannot be selected. */}
      {Array.from({ length: 55 }, (_, i) => {
        const h = hash('plate chip ' + i);
        const r = 930 + (h % 344),
          a = (h >>> 10) % 360;
        const s = 0.16 + (h % 10) * 0.075;
        return (
          <g
            key={i}
            transform={
              'rotate(' + a + ') translate(0 ' + -r + ') rotate(' + ((h % 75) - 35) + ') scale(' + s + ')'
            }
          >
            <path d="M-21 6L-8 -13L29 -5L11 8L4 22L-9 19Z" fill="#2b3b50" stroke="#455468" strokeWidth="2" />
            <path d="M-21 6L-8 -13L29 -5L-5 -5Z" fill={i % 4 ? '#9da7aa' : '#e8c589'} />
          </g>
        );
      })}
    </g>
  );
}

export function Sky({ map }: { map: Chart }) {
  const id = useId();
  const frame = orbitFrame(map);
  return (
    <g
      className="outer-sky"
      pointerEvents="none"
      transform={'translate(' + frame.x + ' ' + frame.y + ') scale(' + frame.sx + ' ' + frame.sy + ')'}
    >
      <defs>
        <radialGradient id={id + 'nebula'}>
          <stop stopColor="#366086" stopOpacity=".44" />
          <stop offset=".49" stopColor="#16436c" stopOpacity=".29" />
          <stop offset="1" stopColor="#091731" stopOpacity="0" />
        </radialGradient>
        <pattern id={id + 'stars'} width="881" height="669" patternUnits="userSpaceOnUse">
          {stars.map((s, i) => (
            <path
              key={i}
              d={s}
              fill="none"
              stroke={i === 2 ? '#ffe6b6' : '#d1f4ff'}
              strokeWidth={[1.7, 3.2, 4][i]}
              opacity={[0.46, 0.72, 0.9][i]}
            />
          ))}
        </pattern>
      </defs>
      <g transform="rotate(-29)" fill={'url(#' + id + 'nebula)'}>
        <ellipse cy="-92" rx="2150" ry="750" />
        <ellipse cy="185" rx="1620" ry="190" />
      </g>
      <rect x="-3200" y="-3800" width="6400" height="7600" fill={'url(#' + id + 'stars)'} />
      <g transform={'rotate(' + (map.seed % 60) + ')'}>
        <Arc id={id} />
      </g>
    </g>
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

export default memo(function Relief({ map }: ReliefProps) {
  const id = useId();
  const { curtain, walls, strata, faces, falls, pools } = useMemo(() => cliffFaces(map), [map]);
  const mist = 'url(#' + id + 'mist)';
  return (
    <g aria-hidden="true">
      <defs>
        <radialGradient id={id + 'mist'}>
          <stop stopColor="#97ddff" />
          <stop offset=".45" stopColor="#569ccb" stopOpacity=".6" />
          <stop offset="1" stopColor="#2752a6" stopOpacity="0" />
        </radialGradient>
      </defs>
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
