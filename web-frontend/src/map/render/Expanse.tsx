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

function Station({ id }: { id: string }) {
  const paint = (n: string) => 'url(#' + id + n + ')';
  return (
    <g className="expanse-station" transform={`translate(${receiver.x} ${receiver.y})`}>
      <defs>
        <linearGradient id={id + 'metal'} x2=".22" y2="1">
          <stop stopColor="#94896b" />
          <stop offset=".14" stopColor="#465463" />
          <stop offset=".5" stopColor="#19293a" />
          <stop offset="1" stopColor="#080f20" />
        </linearGradient>
        <linearGradient id={id + 'deck'} x2=".1" y2="1">
          <stop stopColor="#82919a" />
          <stop offset=".3" stopColor="#43515f" />
          <stop offset="1" stopColor="#1a2836" />
        </linearGradient>
        <path
          id={id + 'plate'}
          d="M-5 -72L165 -198 341 -269 419 -257 676 -375 765 -355 1327 -586 1669 -663 1848 -566 2173 -655 2151 -538 1772 -376 1125 -184 671 -89 652 -40 96 94Z"
        />
        <g id={id + 'rib'}>
          <path
            fill="#06101e"
            d="M0 0l18 -130 17 7 15 -297 39 -20 18 14 10 290 29 -5 26 218 -50 130 -65 12Z"
          />
          <path fill={paint('metal')} d="M0 0l18 -130 17 7 15 -297 39 -20 -14 416 -18 243Z" />
          <path fill="#a4936a" d="M49 -419l40 -21 -5 6 -31 17 -12 154Z" />
          <path fill="#101925" d="M63 -396l14 -6 -21 357 -13 18Z" />
          <path fill="#63707a" d="M24 -94l44 -20 -5 23 -48 16Z" />
        </g>
        <g id={id + 'bay'}>
          <path
            fill="#060c19"
            d="M0 4L38 -112 369 -202 358 -144 313 -81 191 -44 164 20 112 38 83 103 21 118Z"
          />
          <path fill={paint('metal')} d="M0 4L38 -112 369 -202 335 -154 109 -86 76 -8Z" />
          <path fill="#526271" d="M10 6l66 -14 12 53 -55 55Z" />
          <path fill="#22354a" d="M86 53l43 -21 -20 78 -37 64 4 -59ZM181 -39l101 -26 -31 54 -58 22Z" />
          <path stroke="#35495a" strokeWidth="8" d="M136 -56l-27 54m31 -18 11 -28m20 -7 25 -9m26 -7 43 -9" />
          <path fill="#152230" d="M15 13l55 -13 -31 75Z" />
          <path fill="none" stroke="#9d8857" strokeWidth="5" d="M38 -106l241 -66m-170 178 43 -79 187 -51" />
          <path fill="none" stroke="#677d87" strokeWidth="6" d="M151 -122l100 -29m-75 71 68 -21" />
        </g>
      </defs>
      {/* A collapsed freight spine. The two halves have different pitches. */}
      <path
        fill="#0a1322"
        d="M1700 -370L3370 -960 3590 -964 4210 -1240 4242 -1160 3380 -791 3030 -716 2780 -441 2630 -438 1770 -98Z"
      />
      <path
        fill="#425568"
        d="M1660 -390L3370 -960 3590 -964 4210 -1240 4030 -1120 3580 -935 3320 -902 1700 -302Z"
      />
      <path fill="#223044" d="M2330 -291l797 -280 -88 52 -457 232 -64 240 -68 18Z" />
      <g opacity=".76" transform="translate(4160 -2000) rotate(-9) scale(4.7)">
        <path
          fill="#0a1526"
          d="M0 0L223 -98 260 -86 480 -150 517 -419 649 -448 711 -206 2467 -693 2488 -480 691 19 608 130 537 146 486 103 220 167 223 61 97 69 132 14Z"
        />
        <path
          fill={paint('deck')}
          d="M0 0L223 -98 260 -86 480 -150 517 -419 581 -439 562 -165 2467 -693 2388 -627 610 -106 539 -49 417 -27 242 -12 260 -69Z"
        />
        <path
          fill="none"
          stroke="#857f6a"
          strokeWidth="4"
          d="M75 -34L222 -98 261 -87 479 -150 519 -418 577 -438M742 -209L2140 -598"
        />
        <use href={'#' + id + 'rib'} transform="translate(415 12) scale(.6 .69)" />
        <use href={'#' + id + 'rib'} transform="translate(650 -7) scale(1 .92)" />
      </g>
      {/* Underbelly and the long broken counterweights. */}
      <path
        fill="#060d19"
        d="M0 -52L133 -197 500 -346 942 -355 1134 -503 1690 -639 1840 -506 2190 -604 2185 -477 1972 -391 1900 -66 1515 59 1450 470 1288 592 1221 1412 1196 1217 1144 1679 1004 1711 979 894 851 736 829 397 559 159 342 189 303 117 96 140 49 68 -82 42Z"
      />
      <path fill={paint('metal')} d="M402 43L1040 -225 1008 566 904 768 839 383 762 333 728 154 664 259Z" />
      <path fill="#101c2c" d="M972 148L1130 87 1118 676 1010 1683 987 887 914 622Z" />
      <path fill="#304459" d="M983 168L1006 153 1011 1662 982 787 926 627Z" />
      <path
        fill="none"
        stroke="#6b6857"
        strokeWidth="7"
        d="M837 212l42 382 102 144 24 599M1076 394l-11 349"
      />
      <path fill="#1f3144" d="M1500 -743l87 -407 88 -54 9 114 -54 314 350 -90 -98 117 -359 139Z" />
      {[
        [674, -180, 0.74],
        [971, -334, 1.45],
        [1120, -369, 1.98],
        [1247, -457, 1.4],
        [1467, -430, 0.77],
        [1603, -549, 0.65],
      ].map(([x, y, k]) => (
        <use key={x} href={'#' + id + 'rib'} transform={`translate(${x} ${y}) scale(${k})`} />
      ))}
      <use href={'#' + id + 'plate'} fill={paint('deck')} />
      <use href={'#' + id + 'plate'} fill="url(#paint3)" opacity=".27" />
      <path fill="#111f2f" d="M224 -192l140 -49 25 21 382 -102 477 -186 -32 62 -455 172 -42 56 -344 97Z" />
      <path
        fill="none"
        stroke="#101624"
        strokeWidth="8"
        d="M201 -172l65 -31 67 21 52 -14 158 63M530 -263l201 -48 16 10 -112 32M763 -351l127 84 33 -22 79 38M1239 -501l167 112M1515 -618l78 71 -115 43"
      />
      <path
        fill="none"
        stroke="#b7b497"
        opacity=".74"
        strokeWidth="4"
        d="M211 -178l54 -24 50 17M602 -287l98 -24M781 -342l88 59M1241 -508l124 83"
      />
      <path
        fill="#142132"
        d="M292 -171l71 -33 17 -53 9 7 9 52 55 7 -83 51ZM519 -224l33 -76 15 29 72 27 -72 23ZM746 -290l78 -36 -41 -48 -13 -123 -19 2 -9 113 -18 19 -7 67Z"
      />
      <path fill="#726e5c" d="M741 -381l11 -113 13 4 -6 158 -32 8ZM518 -225l32 -75 13 27Z" />
      <path fill="#65737a" d="M362 -169l225 -62 -76 54 -132 35ZM820 -309l213 -96 -34 49 -129 55Z" />
      <path
        fill="none"
        stroke="#b1a074"
        strokeWidth="5"
        d="M-4 -72L165 -198 341 -269 419 -257 676 -375M795 -366L1327 -586 1468 -618M1593 -525l265 -39"
      />
      <path
        fill="#081426"
        d="M68 -34L290 -110 420 -94 933 -263 1164 -272 1472 -417 1895 -495 1870 -369 1330 -121 719 84 546 173 247 75Z"
      />
      {[
        [166, 70, 0.66],
        [380, 54, 0.96],
        [681, -13, 1.1],
        [1040, -109, 1.13],
        [1404, -226, 1.3],
        [1786, -364, 0.9],
      ].map(([x, y, k]) => (
        <use key={x} href={'#' + id + 'bay'} transform={`translate(${x} ${y}) scale(${k})`} />
      ))}
      <path fill="#172438" d="M-130 151L-22 19 101 -48 411 -125 327 -21 68 96Z" />
      <path fill="url(#paint1)" opacity=".21" d="M-130 151L-22 19 101 -48 411 -125 327 -21 68 96Z" />
      <path fill="#665f50" d="M-130 151L-22 19 101 -48 411 -125 38 38Z" />
      <path fill={paint('metal')} d="M-73 -39L40 -108 124 -96 260 -167 211 -72 74 -2 31 56 -41 73Z" />
      <path fill="#070f1d" stroke="#e0b873" strokeWidth="6" d="M-49 -26L12 -57 57 -33 42 24 -11 47 -48 29Z" />
      <path fill="#39495a" d="M-32 -15L5 -36 35 -19 23 12 -5 29 -28 19Z" />
      <path
        stroke="#ffe5a3"
        strokeWidth="7"
        d="M117 -135l24 -11m13 -5 35 -16M495 -130l19 -4m15 -4 5 -2M869 -107l47 -12m40 -9 15 -3M1138 -1113l10 -5M1762 -520l16 -5"
      />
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
          <Outcrop art={7} width={460} height={392} x={-145} y={-56} />
          <Outcrop art={6} width={406} height={282} x={167} y={-51} />
          <path
            fill="url(#paint3)"
            d="M-319 -34L-271 -89 -46 -131 117 -102 285 -69 233 -18 162 -26 105 -4 29 -7 -61 18 -95 11 -158 17 -210 -3 -281 -7Z"
          />
          <Outcrop art={1} width={293} height={142} x={110} y={-41} />
          <Outcrop art={0} width={390} height={235} x={-79} y={-5} />
          <Outcrop art={4} width={207} height={104} x={-208} y={7} />
          <Outcrop art={5} width={128} height={75} x={184} y={-9} />
          <path fill="#63accc" opacity=".6" d="M117 -54l-21 39 13 30 4 274 9 -268 -15 -32 16 -31Z" />
          <ellipse rx="554" ry="60" cy="9" fill={mist} />
        </g>
        <g id={id + 'shoal'}>
          <g transform="translate(-82 197) scale(1.12 .82)">
            <Sprite kind="island" size={485} />
          </g>
          <Outcrop art={8} width={210} height={252} x={201} y={-22} />
          <Outcrop art={3} width={270} height={132} x={193} y={-7} />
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
      <use href={'#' + id + 'islet'} transform="translate(-930 -401) scale(-.23 .31)" opacity=".46" />
      <use href={'#' + id + 'shoal'} transform="translate(-2240 -535) scale(-1.45 1.02)" opacity=".42" />
      <use href={'#' + id + 'shoal'} transform="translate(321 -2260) scale(-.66 .52)" opacity=".3" />
      <use href={'#' + id + 'islet'} transform="translate(5490 1800) scale(3.33 2.88)" opacity=".31" />
      <use href={'#' + id + 'shoal'} transform="translate(-2750 2854) scale(1.41 1.28)" opacity=".55" />
      <use
        href={'#' + id + 'bank'}
        transform="translate(-1698 -383) rotate(4) scale(.78 .42)"
        opacity=".91"
      />
      <use href={'#' + id + 'bank'} transform="translate(17 -2206) rotate(-7) scale(1.4 1.8)" opacity=".29" />
      <use href={'#' + id + 'bank'} transform="translate(4880 1930) rotate(-9) scale(3 2.4)" opacity=".47" />
      {/* A viaduct vanishing into the cloud bank. No hit targets or invented routes. */}
      <g transform="translate(-682 -896) rotate(21)" opacity=".75">
        <path
          fill="#101f31"
          d="M-9000 -613L-408 -62 -183 -21 -12 -13 -98 20 -310 12 -392 79 -410 365 -455 308 -487 44 -643 -23 -1656 -31 -1830 181 -1870 880 -1950 944 -2121 53 -2321 -112 -3091 -168 -3541 -71 -3711 947 -3871 782 -4006 -165 -9140 -391Z"
        />
        <path
          fill="#243849"
          d="M-6360 -261l277 -91 1016 55 588 144 -635 62 -88 122 -256 -108 -831 -8ZM-3471 -222l126 -264 63 186 84 81 318 58 -431 -11 -306 51ZM-1048 -65l87 -24 44 -65 18 48 295 36 -47 59 -233 22 -197 -19Z"
        />
        <path fill="#100f1d" d="M-1961 -41l230 -5 -111 63 -86 506 -51 -16Z" />
        <path
          fill="#49657b"
          d="M-9000 -613L-408 -62 -183 -21 -12 -13 -175 -9 -431 -42 -3820 -213 -9000 -503Z"
        />
        <path
          fill="#293d4c"
          d="M-421 -8l10 363 -47 -51 -15 -332ZM-2121 53l111 17 61 871ZM-3968 -176l287 22 -31 1100 -107 -231Z"
        />
        <path
          fill="none"
          stroke="#415465"
          strokeWidth="8"
          d="M-1600 -67l201 121 127 -104 151 118 138 -83 159 77 101 -78 70 42M-1522 -113l145 38 128 -21 151 34 138 -23"
        />
        <path stroke="#8e987f" strokeWidth="4" d="M-3367 -268L-863 -93M-411 -63L-120 -19" />
      </g>
      <use
        href={'#' + id + 'bank'}
        transform="translate(-3130 -1833) rotate(9) scale(1.95 2)"
        opacity=".63"
      />
      <use
        href={'#' + id + 'bank'}
        transform="translate(-579 -981) rotate(-12) scale(.48 .73)"
        opacity=".36"
      />
      {[
        [-574, -951, 18],
        [-731, -872, 39],
        [-633, -808, 10],
        [-655, -886, 13],
        [-1282, 152, 48],
        [-1350, 241, 11],
        [-1183, 212, 22],
        [972, 397, 19],
        [746, 396, 9],
        [844, 902, 53],
        [781, 876, 21],
        [853, 992, 14],
        [3810, -722, 72],
        [4466, -1095, 84],
        [4180, -847, 32],
        [-2386, 2311, 137],
        [-2148, 2244, 37],
      ].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s / 10})`}>
          <path fill="#304253" d="M-8 -2L-4 -7 9 -10 2 4 -5 11Z" />
          <path fill="#819395" d="M-8 -2L-4 -7 9 -10 -4 -3 -5 6Z" />
        </g>
      ))}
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
      transform={`translate(${frame.x} ${frame.y}) scale(${frame.sx} ${frame.sy})`}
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
      <rect x="-16000" y="-16000" width="32000" height="32000" fill={'url(#' + id + 'stars)'} />
      <Horizon id={id} />
      <Station id={id} />
      <use href={'#' + id + 'bank'} transform="translate(2948 397) rotate(-15) scale(2 1.4)" opacity=".42" />
    </g>
  );
});
