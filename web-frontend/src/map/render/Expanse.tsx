import { OuterIslands } from './OuterIslands';
import station from '../art/expanse/station.webp';
import viaduct from '../art/expanse/viaduct.webp';
import { Sprite } from '../art/Sprite';
import { Outcrop } from './Relief';
import { memo, useId } from 'react';
import { hash, type Chart } from '../generation/chart';
import { orbitFrame, receiver } from './SecondSignal';

// World-space paths, shared between frames. The stars don't track screen edges.
const stars = [220, 34, 8].map((count, band) =>
  Array.from({ length: count }, (_, i) => {
    const h = hash('deep sky ' + band + '-' + i);
    return 'M' + (10 + (h % 1730)) + ' ' + (10 + ((h >>> 12) % 1290)) + (band === 2 ? 'v6m-2 -3h4' : 'h.1');
  }).join(''),
);

// Keep the unlit bronze socket at the group's origin so a real reply can light it.
// Its centre in the 1536 × 1024 painting is (163, 584).
function Station() {
  return (
    <g className="expanse-station" transform={`translate(${receiver.x} ${receiver.y})`}>
      <g transform="scale(2.7)">
        <image href={station} x={-163} y={-584} width={1536} height={1024} opacity=".44" />
      </g>
    </g>
  );
}

// Reuse the painted crags at much lower contrast beyond the navigable chart.

function Horizon({ id }: { id: string }) {
  const mist = 'url(#' + id + 'mist)';
  return (
    <>
      <defs>
        <g id={id + 'islet'}>
          <Outcrop art={7} width={460} x={-145} y={-56} />
          <Outcrop art={6} width={406} x={167} y={-51} />
          <path
            fill="url(#paint3)"
            d="M-319 -34L-271 -89 -46 -131 117 -102 285 -69 233 -18 162 -26 105 -4 29 -7 -61 18 -95 11 -158 17 -210 -3 -281 -7Z"
          />
          <Outcrop art={1} width={293} x={110} y={-41} />
          <Outcrop art={0} width={390} x={-79} y={-5} />
          <Outcrop art={4} width={207} x={-208} y={7} />
          <Outcrop art={5} width={128} x={184} y={-9} />
          <path fill="#63accc" opacity=".6" d="M117 -54l-21 39 13 30 4 274 9 -268 -15 -32 16 -31Z" />
          <ellipse rx="554" ry="60" cy="9" fill={mist} />
        </g>
        <g id={id + 'shoal'}>
          <g transform="translate(-82 197)">
            <Sprite kind="island" size={485} />
          </g>
          <Outcrop art={8} width={210} x={201} y={-22} />
          <Outcrop art={3} width={270} x={193} y={-7} />
          <ellipse rx="370" ry="76" cy="20" fill={mist} />
        </g>
        <g id={id + 'bank'} fill={mist}>
          {Array.from({ length: 18 }, (_, i) => {
            const h = hash('cloud/' + i);
            return (
              <ellipse
                key={i}
                cx={i * 139 - 1200}
                cy={(h % 179) - 90}
                rx={270 + (h % 261)}
                ry={60 + (h % 118)}
                opacity={0.17 + (h % 31) / 100}
              />
            );
          })}
        </g>
      </defs>
      <use
        href={'#' + id + 'bank'}
        transform="translate(-1630 -347) rotate(-11) scale(1.8 2.4)"
        opacity=".48"
      />
      <use href={'#' + id + 'islet'} transform="translate(-1410 -480) scale(.87)" opacity=".57" />
      <use href={'#' + id + 'islet'} transform="translate(-930 -401) scale(-.31 .31)" opacity=".46" />
      <use href={'#' + id + 'shoal'} transform="translate(-2240 -535) scale(-1.45 1.45)" opacity=".42" />
      <use href={'#' + id + 'shoal'} transform="translate(321 -2260) scale(-.66 .66)" opacity=".3" />
      <use href={'#' + id + 'islet'} transform="translate(5490 1800) scale(3.33)" opacity=".31" />
      <use href={'#' + id + 'shoal'} transform="translate(-2750 2854) scale(1.41)" opacity=".55" />
      <use
        href={'#' + id + 'bank'}
        transform="translate(-1698 -383) rotate(4) scale(.78 .42)"
        opacity=".91"
      />
      <use href={'#' + id + 'bank'} transform="translate(17 -2206) rotate(-7) scale(1.4 1.8)" opacity=".29" />
      <use href={'#' + id + 'bank'} transform="translate(4880 1930) rotate(-9) scale(3 2.4)" opacity=".47" />
      {/* A missing span leaves open sky between the station and the distant track. */}
      <image href={viaduct} x={4640} y={-2850} width={5550} height={3700} opacity=".23" />
      <image
        href={viaduct}
        transform="translate(-950 -5110) rotate(-8) scale(-1 1)"
        width={6000}
        height={4000}
        opacity=".14"
      />
      <use
        href={'#' + id + 'bank'}
        transform="translate(-3130 -2490) rotate(9) scale(1.95 2)"
        opacity=".63"
      />
      <use
        href={'#' + id + 'bank'}
        transform="translate(-579 -981) rotate(-12) scale(.48 .73)"
        opacity=".36"
      />
    </>
  );
}
export const Sky = memo(function Sky({ map }: { map: Chart }) {
  const id = useId(),
    frame = orbitFrame(map);
  return (
    <g
      aria-hidden="true"
      className="outer-sky"
      pointerEvents="none"
      transform={`translate(${frame.x} ${frame.y}) scale(${frame.scale})`}
    >
      <defs>
        <radialGradient id={id + 'mist'}>
          <stop stopColor="#96bccc" stopOpacity=".83" />
          <stop offset=".5" stopColor="#659bbd" stopOpacity=".43" />
          <stop offset="1" stopColor="#457fa9" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'sea'}>
          <stop stopColor="#17627a" stopOpacity=".55" />
          <stop offset=".46" stopColor="#132b50" stopOpacity=".53" />
          <stop offset="1" stopColor="#040e26" stopOpacity="0" />
        </radialGradient>
        <pattern id={id + 'stars'} width="1750" height="1310" patternUnits="userSpaceOnUse">
          {stars.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={i === 2 ? '#ffe6b6' : '#d1f4ff'}
              strokeWidth={[2, 3.6, 5][i]}
              strokeLinecap="round"
              opacity={[0.46, 0.68, 0.92][i]}
            />
          ))}
        </pattern>
      </defs>
      <g transform="rotate(-19)" fill={'url(#' + id + 'sea)'}>
        <ellipse cx="-1510" cy="-773" rx="5410" ry="1220" />
        <ellipse cx="1800" cy="1052" rx="7020" ry="1759" />
        <ellipse cx="-4675" cy="2397" rx="5015" ry="1095" />
      </g>
      <rect x="-60000" y="-46000" width="120000" height="92000" fill={'url(#' + id + 'stars)'} />
      <Horizon id={id} />
      <OuterIslands id={id} />
      <Station />
      <use href={'#' + id + 'bank'} transform="translate(1780 -172) rotate(-15) scale(1.2 1.1)" opacity=".67" />
      <use href={'#' + id + 'bank'} transform="translate(2948 397) rotate(-15) scale(2 1.4)" opacity=".42" />
    </g>
  );
});
