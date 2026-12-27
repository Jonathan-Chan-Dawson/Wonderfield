import landmarks from './landmarks.webp';
import wilds from './wilds.webp';
import relics from './relics.webp';
import terrain from './terrain.webp';
import type { Plan, Biome } from '../../services/expedition';

// Rectangles follow the actual painted silhouettes. The shared origin is at the feet.
const buildings = {
  hall: [23, 11, 387, 386],
  archive: [425, 9, 403, 391],
  tower: [848, 0, 398, 398],
  gate: [18, 416, 394, 400],
  relay: [434, 412, 393, 414],
  mill: [844, 410, 402, 410],
  glasshouse: [10, 830, 405, 416],
  lodge: [426, 829, 407, 410],
  keep: [846, 822, 401, 424],
};
const scenery = {
  pine: [13, 4, 398, 409],
  oak: [420, 8, 407, 404],
  fir: [849, 6, 401, 410],
  rock: [11, 451, 397, 355],
  crystal: [424, 445, 396, 364],
  arch: [841, 419, 405, 389],
  summit: [4, 838, 411, 382],
  cliff: [420, 839, 411, 380],
  bridge: [836, 899, 416, 270],
};
const rare = {
  bloom: [8, 5, 390, 391],
  willow: [418, 4, 411, 405],
  island: [849, 4, 398, 394],
  lava: [4, 414, 402, 390],
  dune: [422, 432, 408, 372],
  wheel: [845, 414, 401, 393],
  coral: [6, 830, 399, 399],
  dragon: [420, 832, 409, 398],
  ghost: [842, 825, 406, 407],
};
const rects = { ...buildings, ...scenery, ...rare };
export type Material = Plan['regions'][number]['material'];
export type Asset = keyof typeof rects;
type Role = Plan['landmarks'][number]['assetKey'];
const alternatives: Record<Role, Asset[]> = {
  hall: ['hall', 'glasshouse', 'lodge'],
  archive: ['archive', 'mill', 'lodge'],
  tower: ['tower', 'keep'],
  gate: ['gate', 'keep'],
  relay: ['relay', 'mill'],
};
export function building(role: Role, occurrence: number) {
  const options = alternatives[role];
  return options[occurrence % options.length];
}

// A biome changes the ground, light and distribution of objects, not the learning contract.
type Climate = {
  name: string;
  texture: number;
  color: string;
  grove: Asset[];
  feature: Asset;
  night?: boolean;
};
export const climates: Record<Biome, Climate> = {
  meadow: {
    name: 'Verdant Plains',
    texture: 0,
    color: '#aace50',
    grove: ['pine', 'oak', 'pine'],
    feature: 'cliff',
  },
  frost: {
    name: 'Frozen Expanse',
    texture: 1,
    color: '#c9f1f5',
    grove: ['fir', 'fir', 'pine'],
    feature: 'summit',
  },
  basalt: {
    name: 'Shadowlands',
    texture: 2,
    color: '#2a205b',
    grove: ['willow', 'pine', 'bloom'],
    feature: 'island',
    night: true,
  },
  ancient: {
    name: 'Ancient District',
    texture: 0,
    color: '#d9bb7b',
    grove: ['oak', 'arch', 'pine'],
    feature: 'arch',
  },
  volcano: {
    name: 'Volcanic Rift',
    texture: 2,
    color: '#6f393b',
    grove: ['rock', 'rock', 'crystal'],
    feature: 'lava',
    night: true,
  },
  desert: {
    name: 'Forgotten Desert',
    texture: 0,
    color: '#f2bb6e',
    grove: ['rock', 'dune', 'arch'],
    feature: 'dune',
  },
  cosmic: {
    name: 'Cosmic Void',
    texture: 2,
    color: '#191644',
    grove: ['crystal', 'rock', 'island'],
    feature: 'island',
    night: true,
  },
  fungal: {
    name: 'Fungal Depths',
    texture: 2,
    color: '#204a52',
    grove: ['bloom', 'bloom', 'willow'],
    feature: 'willow',
    night: true,
  },
  machine: {
    name: 'Machine District',
    texture: 0,
    color: '#aa8c63',
    grove: ['pine', 'wheel', 'rock'],
    feature: 'wheel',
  },
  sunken: {
    name: 'Sunken Kingdom',
    texture: 3,
    color: '#459b99',
    grove: ['coral', 'arch', 'crystal'],
    feature: 'coral',
  },
  arcane: {
    name: 'Arcane Highlands',
    texture: 2,
    color: '#734e99',
    grove: ['crystal', 'willow', 'pine'],
    feature: 'island',
    night: true,
  },
  sky: {
    name: 'Celestial Gardens',
    texture: 1,
    color: '#b8ceee',
    grove: ['island', 'oak', 'fir'],
    feature: 'island',
  },
  wilds: {
    name: 'Primordial Wilds',
    texture: 0,
    color: '#378859',
    grove: ['oak', 'pine', 'bloom'],
    feature: 'cliff',
  },
  mirror: {
    name: 'Mirrorlands',
    texture: 1,
    color: '#b99cce',
    grove: ['willow', 'ghost', 'crystal'],
    feature: 'ghost',
  },
};

export function Sprite({
  kind,
  size = 140,
  material = 'marble',
  lit = false,
}: {
  kind: Asset;
  size?: number;
  material?: Material;
  lit?: boolean;
}) {
  const rect = rects[kind],
    h = (size * rect[3]) / rect[2];
  return (
    <g className={'paint ' + material}>
      {kind !== 'bridge' && (
        <ellipse
          cx={size * 0.05}
          cy={-size * 0.025}
          rx={size * 0.51}
          ry={size * 0.127}
          fill="url(#soil-shadow)"
        />
      )}
      <svg x={-size / 2} y={-h} width={size} height={h} viewBox={rect.join(' ')} overflow="hidden">
        <image
          href={kind in buildings ? landmarks : kind in rare ? relics : wilds}
          width={1254}
          height={1254}
        />
      </svg>
      {lit && (
        <g className="restored-light" transform={'translate(0 ' + -h * 0.24 + ')'}>
          <circle r={size * 0.28} fill="url(#lamplight)" />
          <path d="M-2-2l2-10 2 10 9 2-9 2-2 10-2-10-9-2Z" fill="#fffded" />
        </g>
      )}
    </g>
  );
}

export function Paints() {
  return (
    <defs>
      <radialGradient id="soil-shadow">
        <stop stopColor="#081a20" stopOpacity=".72" />
        <stop offset=".46" stopColor="#132326" stopOpacity=".46" />
        <stop offset="1" stopColor="#0a1b23" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="lamplight">
        <stop stopColor="#fffac6" />
        <stop offset=".32" stopColor="#ffbf40" stopOpacity=".85" />
        <stop offset="1" stopColor="#ff9c00" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="spark">
        <stop stopColor="#d3ffff" />
        <stop offset=".24" stopColor="#68ffff" stopOpacity=".94" />
        <stop offset="1" stopColor="#30caff" stopOpacity="0" />
      </radialGradient>
      {[0, 1, 2, 3].map((i) => {
        // Mirrored repeats in map coordinates meet without a seam through pan and zoom.
        const side = i === 3 ? 570 : 440;
        return (
          <pattern id={'paint' + i} key={i} width={side * 2} height={side * 2} patternUnits="userSpaceOnUse">
            {[1, -1].flatMap((x) =>
              [1, -1].map((y) => (
                <g
                  key={x + ',' + y}
                  transform={
                    'translate(' + (1 - x) * side + ' ' + (1 - y) * side + ') scale(' + x + ' ' + y + ')'
                  }
                >
                  <svg
                    width={side + 0.5}
                    height={side + 0.5}
                    viewBox={[(i % 2) * 627 + 3, Math.floor(i / 2) * 627 + 3, 621, 621].join(' ')}
                    overflow="hidden"
                  >
                    <image href={terrain} width={1254} height={1254} />
                  </svg>
                </g>
              )),
            )}
          </pattern>
        );
      })}
    </defs>
  );
}
