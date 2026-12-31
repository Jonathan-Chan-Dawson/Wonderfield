import { useId } from 'react';

const gradations = Array.from({ length: 60 }, (_, n) => (
  <path key={n} transform={'rotate(' + n * 6 + ')'} d={n % 5 ? 'M0 -53v3' : 'M0 -54v8'} />
));

/** An instrument cross section. Every live reading also appears in ordinary text. */
export function Dial({ face, value = 0, second = 0 }: {
  face: 'wheel' | 'ferry' | 'ring' | 'fish' | 'pulse';
  value?: number;
  second?: number;
}) {
  const metal = useId();
  const rotor = (radius: number, angle: number) => (
    <g transform={'rotate(' + angle + ')'}>
      <circle r={radius} strokeWidth="5" strokeDasharray={Math.PI * radius * 1.84 + ' 100'} transform="rotate(-75)" />
      <path d={'M0 -' + (radius + 4) + ' l4 5 -4 5 -4 -5Z'} fill="#99f6ea" stroke="none" />
    </g>
  );
  return (
    <svg className="lw-dial" viewBox="-154 -62 308 124" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={metal} x1="0" x2=".67" y2="1">
          <stop stopColor="#ffe6ab" /><stop offset=".5" stopColor="#a67b3e" /><stop offset="1" stopColor="#ffdf91" />
        </linearGradient>
      </defs>
      <g stroke="#9fdada" opacity=".32" strokeWidth=".55">
        {[...Array(9)].map((_, i) => <path key={i} d={'M-156 ' + (i * 12 - 48) + ' H156'} />)}
        <path d="M-92 -62v124M92 -62v124M0 -62v124M-147 -44L147 44M147 -44L-147 44" />
        <ellipse rx="133" ry="37" /><ellipse rx="138" ry="40" />
      </g>
      <g stroke={'url(#' + metal + ')'} strokeWidth=".8"><circle r="57" /><circle r="45" /></g>
      <g stroke="#efca89" strokeWidth=".7">{gradations}</g>
      {face === 'wheel' && <>
        <g stroke="#78dcd1" opacity=".86" strokeLinecap="round">
          <path d="M-147 -24H-88L-55 -20H-32" strokeWidth={value * 1.55 + 0.6} />
          <path d="M-88 -24Q-74 27 -29 30T146 24" strokeWidth={second * 1.55 + .6} />
        </g>
        <g transform={'rotate(' + value * 19 + ')'} stroke="#f2ca80">
          <circle r="39" strokeWidth="3" /><circle r="33" />
          {[...Array(12)].map((_, i) => <path key={i} transform={'rotate(' + (i * 30) + ')'}
            d="M-1 0L-2 -33L-6 -41H7L2 -33L1 0Z" fill="#9b6135" />)}
          <circle r="8" fill="#132d36" /><circle r="4" fill="#edb668" />
        </g>
      </>}
      {face === 'fish' && <g transform={'translate(0 ' + value + ')'} stroke="#f2d096" strokeLinejoin="round">
        <path d="M-69 1Q-41 -20 -12 -17Q18 -16 43 -2L68 -16L64 0L69 16L43 3Q-26 33 -69 1Z" fill="#185062" />
        <path d="M-25 -16Q-10 -30 17 -27L9 -14M-22 17L-8 25L-4 15M-39 -12Q-30 0 -38 12M-28 0L-11 11L-14 2M-66 3L-56 3" />
        <circle cx="-51" cy="-3" r="2" fill="#ffdf91" />
        {[...Array(11)].map((_, n) => <path key={n} transform={'translate(' + (n * 6 - 27) + ' 0)'}
          d="M0 -6q6 3 0 6q6 3 0 6" opacity=".65" />)}
      </g>}
      {face === 'pulse' && <path stroke="#8defdf" strokeWidth="2"
        d="M-149 0h35l5 -6 5 14 5 -8h33l7 -9 5 16 4 -7h30l5 -5 5 23 10 -49 8 36 5 -5h51l6 -9 5 18 5 -9h69" />}
      {face === 'ring' && <g stroke="#edc277">{rotor(37, value * 90)}{rotor(24, second * 90)}
        <path d="M0 -58V-10" strokeDasharray="2 2" stroke="#fff" /><circle r="6" fill="#78dcd1" /></g>}
      {face === 'ferry' && <g stroke="#f2c071">
        <path d="M0 0L-12 26H12Z" fill="#143842" />
        <g transform={'rotate(' + (second - value) * 3 + ')'}>
          <path d="M-99 0H99L85 7H-85Z" fill="#b08750" />
          {[-1, 1].map((side, i) => <g key={side} transform={'translate(' + side * 65 + ' 0)'}>
            <path d="M-13 0V-15L0 -24L13 -15V0M-3 0V-9H3V0" fill="#26534e" />
            {[...Array(i ? second : value)].map((_, j) => <circle key={j} cx={j * 6 - 20} cy="-31" r="2" fill="#8defdf" />)}
          </g>)}
        </g>
      </g>}
    </svg>
  );
}
