import islands from '../art/expanse/islands.webp';
import ridge from '../art/expanse/ridge.webp';
import fragments from '../art/expanse/fragments.webp';

// The same atlas cuts serve every zoom. Fit the silhouettes into world coordinates
// and let the camera clip them, including on narrow screens.
const terrain = {
  valley: [0, 0, 413, 404],
  ice: [416, 0, 419, 404],
  mesa: [838, 0, 416, 401],
  sentinel: [0, 410, 412, 416],
  pool: [416, 415, 418, 416],
  autumn: [836, 404, 418, 421],
  vent: [0, 834, 416, 420],
  instrument: [418, 834, 415, 420],
  stairs: [836, 834, 418, 420],
} as const;
const relics = {
  fjord: [0, 76, 887, 455],
  hand: [918, 0, 596, 559],
  wreck: [0, 615, 856, 345],
  chain: [861, 580, 675, 444],
} as const;

const pieces = { ...terrain, ...relics };
type Piece = keyof typeof pieces;
type Site = [Piece, number, number, number, number];

// Long gaps between groups make the broken crossings legible. These are backdrop
// coordinates only. They never become Beacon targets, routes or saved discoveries.
const reaches: Site[] = [
  ['stairs', -5620, 1680, 1030, .32],
  ['chain', -6880, 2520, 1680, .49],
  ['valley', -8450, 3180, 2120, .53],
  ['ice', -9520, 2600, 810, .35],
  ['autumn', 2610, -3970, 920, .49],
  ['stairs', 3420, -3760, 470, .33],
  ['pool', 410, 5920, 2110, .56],
  ['chain', 2060, 6490, 1230, .5],
  ['mesa', 3470, 6130, 740, .35],
  ['sentinel', -4130, 8680, 3070, .59],
  ['stairs', -6100, 8310, 990, .4],
  ['chain', -3010, 10050, 1740, .49],
  ['fjord', -1560, -7960, 7600, .78],
  ['stairs', 2580, -7750, 1350, .53],
  ['chain', -6430, -9170, 2450, .48],
  ['instrument', 6500, -6680, 3290, .55],
  ['valley', 9920, -7340, 830, .35],
  ['ice', 11700, -7880, 2120, .41],
  ['chain', 11010, 3800, 4720, .6],
  ['valley', 14450, 5290, 3250, .37],
  ['vent', -12700, -5190, 3480, .47],
  ['stairs', -10560, -4300, 1310, .51],
  ['mesa', -15860, -5730, 1170, .44],
  ['chain', -17880, -6590, 2710, .44],
  ['wreck', -21440, 2490, 13200, .64],
  ['pool', -17040, 8040, 2360, .45],
  ['autumn', -19560, 8380, 1310, .53],
  ['stairs', -21160, 8840, 1080, .4],
  ['ice', -11270, 13050, 3950, .4],
  ['valley', -8550, 13800, 1560, .34],
  ['chain', -6230, 14680, 2750, .47],
  ['hand', 5060, 9530, 6360, .61],
  ['stairs', 11390, 11020, 2060, .43],
  ['ice', 1560, -15400, 1920, .4],
  ['stairs', -80, -15050, 960, .52],
  ['chain', -3180, -17080, 4160, .37],
  ['vent', 9650, -14940, 2520, .46],
  ['chain', 17330, -1330, 3200, .41],
  ['autumn', 17420, -4260, 1900, .33],
  ['pool', 25120, 2050, 2460, .55],
  ['stairs', 27290, 1400, 1480, .46],
  ['valley', 29180, 11260, 6650, .54],
  ['chain', 22370, 8860, 5720, .52],
  ['mesa', -25840, -11620, 4840, .53],
  ['stairs', -29260, -9860, 2170, .44],
  ['ice', -20960, -14140, 1680, .38],
  ['valley', -15430, -15270, 5070, .52],
  ['chain', -34720, 5520, 6160, .48],
  ['pool', -30700, 10270, 4310, .48],
  ['stairs', -27560, 11970, 1200, .42],
  ['chain', 16480, -18000, 5630, .55],
  ['chain', -20000, 19350, 7690, .34],
  ['vent', 14660, 18810, 5300, .41],
];

// The haze crosses groups at different heights to give the outer reaches depth.
const currents = [
  [-7750, 3300, -13, 2, 3], [-2120, -7370, 9, 3, 5], [4210, 6040, 12, 3, 4],
  [7680, -6500, -14, 3, 6], [-4210, 9250, -12, 3, 6], [-13060, -4090, 15, 4, 7],
  [5550, 10980, -22, 5, 9], [-22750, 2970, -14, 6, 8], [22610, -8140, -10, 7, 9],
  [-14260, 14190, -7, 9, 11], [25340, 11740, -21, 7, 12], [-20600, -12020, -18, 8, 10],
];

export function OuterIslands({ id }: { id: string }) {
  return (
    <g className="outer-islands">
      <defs>
        <image id={id + 'isles'} href={islands} width={1254} height={1254} />
        <image id={id + 'lost'} href={fragments} width={1536} height={1024} />
        {Object.entries(pieces).map(([key, box]) => (
          <symbol key={key} id={id + key} viewBox={box.join(' ')} overflow="hidden">
            <use href={'#' + id + (key in relics ? 'lost' : 'isles')} />
          </symbol>
        ))}
      </defs>
      <image href={ridge} x={18600} y={-13900} width={16200} height={10800} opacity=".62" />
      {reaches.map(([kind, x, y, width, opacity]) => {
        const [, , w, h] = pieces[kind];
        const height = width * h / w;
        const reverse = kind === 'chain' && x % 3 === 0;
        return (
          <use key={x} transform={reverse ? `translate(${2 * x} 0) scale(-1 1)` : undefined} href={'#' + id + kind} opacity={opacity}
            x={x - width / 2} y={y - height / 2} width={width} height={height} />
        );
      })}
      {currents.map(([x, y, angle, w, h]) => (
        <use key={x} href={'#' + id + 'bank'} opacity=".55"
          transform={`translate(${x} ${y}) rotate(${angle}) scale(${w} ${h})`} />
      ))}
    </g>
  );
}
