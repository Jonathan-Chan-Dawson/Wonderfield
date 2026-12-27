import { Sprite } from './Sprite';
import { hash } from '../generation/chart';

// The host places this under Landscape's frontier mask. Keep the atlas crop,
// its soil shadow and all loose rock inside ±50 × ±40 projected units.
export function VolcanicVent({ seed }: { seed: number }) {
  return (
    <g aria-hidden="true" pointerEvents="none">
      <ellipse cx="1" cy="22" rx="48" ry="17" fill="url(#soil-shadow)" />
      <path
        fill="#3e3541"
        opacity=".72"
        d="M-37 16l11-5 45 3 17 9-6 2 8 5-15-2 3 6-15-1-4 4-7-5-9 3-6-5-13-1 3-4-16-3Z"
      />
      {/* The painted channel emerges just right of centre. The last seam cools into scree. */}
      <path fill="#833f37" d="M4 23l16 2-5 4 10 5-8-1-3 3-5-4 3-3Z" />
      <path d="M7 24l8 4-3 3 5 1" fill="none" stroke="#de582c" strokeWidth="1.8" />
      <path d="M7 24l8 4-3 3" fill="none" stroke="#ffac44" strokeWidth=".65" />
      <g transform="translate(0 31)">
        <Sprite kind="lava" size={71} />
      </g>
      {[
        [-37, 17], [-33, 21], [-22, 27], [-13, 32], [-10, 30],
        [4, 34], [27, 29], [32, 22], [38, 14], [36, 11],
      ].map(([x, y], i) => {
        const h = hash(seed + '/scree/' + i);
        const size = (i % 3 === 0 ? .65 : .24) + (h % 32) / 100;
        return (
          <g
            key={i}
            transform={`translate(${x + (h >>> 8) % 5 - 2} ${y + (h >>> 16) % 3 - 1}) scale(${size} ${size * (i % 2 ? .63 : 1)})`}
          >
            <ellipse cx="1.4" rx="5.8" ry="2.4" fill="url(#soil-shadow)" />
            <path fill="#262736" d="M-4 0l2-4 3-1 4 4-2 2-5 .4Z" />
            <path fill="#62576a" d="M-4 0l2-4 3-1-2 5ZM1-5l3 4-2-1Z" />
            <path fill={h % 3 ? '#bf9468' : '#91926a'} d="M-4 0l2-4 3-1-2 2Z" />
          </g>
        );
      })}
    </g>
  );
}
