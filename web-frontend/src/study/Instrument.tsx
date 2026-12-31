import type { Biome, ExpeditionModule, Plan } from '../services/expedition';

// Matching the landmark to the activity ID keeps a repainted or expanded stop
// independent of array order. A legacy trail may have neither region nor landmark.
const plates = {
  meadow: 'leaf', frost: 'crystal', basalt: 'stars', ancient: 'wheel', volcano: 'wheel',
  desert: 'stars', cosmic: 'stars', fungal: 'leaf', machine: 'wheel', sunken: 'wave',
  arcane: 'stars', sky: 'stars', wilds: 'leaf', mirror: 'crystal',
} as const satisfies Record<Biome, string>;

export function instrument(module: ExpeditionModule, plan?: Plan) {
  const place = plan?.landmarks.find((site) => site.id === module.key);
  const biome = plan?.regions.find((region) => region.id === place?.regionId)?.biome ?? 'meadow';
  const plate = place?.assetKey === 'tower' ? 'stars' : module.type === 'minimax' ? 'wheel' : plates[biome];
  return { biome, plate, place: place?.assetKey };
}

type Plate = (typeof plates)[Biome];
const ticks = Array.from({ length: 72 }, (_, n) => (
  <path key={n} transform={'rotate(' + 5 * n + ')'} d={n % 3 ? 'M0 -38v2' : 'M0 -38v4'} />
));

/** Original instrument engravings. All meaning remains in the adjacent text. */
export function Engraving({ plate }: { plate: Plate }) {
  return (
    <svg aria-hidden="true" className="folio-engraving" viewBox="-85 -46 170 92" fill="none"
      stroke="currentColor" strokeWidth=".75" strokeLinejoin="round">
      <g opacity=".58">
        <circle r="41" /><circle r="32" />{ticks}
        <path d="M-84 0H84M0 -46V46M-66 -28L66 28M66 -28L-66 28" strokeDasharray="1 2" />
        <path d="M-78 0l9 -3 9 3 -9 3ZM78 0l-9 -3 -9 3 9 3Z" />
      </g>
      {plate === 'stars' && <>
        <ellipse rx="59" ry="16" transform="rotate(-23)" />
        <ellipse rx="28" ry="10" transform="rotate(53)" />
        <ellipse rx="25" ry="14" transform="rotate(-23)" />
        <circle r="5" fill="currentColor" /><circle cx="41" cy="-27" r="3.5" fill="currentColor" />
        <path d="M-70 -18L-45 -30L-30 -15L-11 -22M24 24L37 16L62 27" opacity=".6" />
        {[[-70,-18],[-45,-30],[-30,-15],[-11,-22],[24,24],[37,16],[62,27]].map(([x,y]) =>
          <path key={x} transform={'translate('+x+' '+y+')'} d="M-2 0L0 -3L2 0L0 3Z" fill="currentColor" />)}
      </>}
      {plate === 'leaf' && <g transform="rotate(37)">
        <path d="M0 42Q-3 -6 0 -33Q10 -38 0 -44Q-11 -38 0 -33" strokeWidth="1.2" />
        {Array.from({ length: 7 }, (_, n) => [-1,1].map((side) =>
          <g key={n*2+side} transform={'translate(-1 '+(30-n*9)+') scale('+side*(1.1-n*.09)+' .83)'}>
            <path d="M0 0Q8 -17 29 -20Q22 -4 0 0Z" fill="var(--folio-deep)" />
            <path d="M1 -1L27 -19M9 -7L11 -12M13 -10L18 -15M10 -7L17 -6M17 -12L23 -12" />
          </g>))}
      </g>}
      {plate === 'crystal' && Array.from({ length: 6 }, (_, i) =>
        <path key={i} transform={'rotate('+60*i+')'} d="M0 0V-34M0 -25L-8 -31M0 -25L8 -31M0 -15L-10 -22M0 -15L10 -22M0 -4L-7 -13L0 -20L7 -13Z" />)}
      {plate === 'wheel' && <>
        <circle r="9" /><circle r="27" /><circle r="29" />
        {Array.from({ length: 12 }, (_, n) =>
          <path key={n} transform={'rotate('+30*n+')'} d="M-2 -9L-3 -27L-4 -32H4L3 -27L2 -9Z" />)}
      </>}
      {plate === 'wave' && Array.from({ length: 8 }, (_, n) =>
        <path key={n} transform={'translate(0 '+(n*5-17)+')'} d="M-55 0 Q-40 -12 -22 0T10 0T42 0L55 -5" />)}
    </svg>
  );
}
