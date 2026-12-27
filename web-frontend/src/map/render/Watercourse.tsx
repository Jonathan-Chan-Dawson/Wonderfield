import { memo, useId, useMemo } from 'react';
import { hash, project, type Tile } from '../generation/chart';
import { Sprite } from '../art/Sprite';

// Sample the same axial channel as the chart and its bridges. Banks wander
// independently, with shallows at the source and a wider drop at the mouth.
function banks(tiles: Tile[], seed: number) {
  const steps = tiles.length * 8;
  const stones: { x: number; y: number; size: number }[] = [];
  const left: number[][] = [],
    right: number[][] = [],
    foam: string[] = [];
  const origin = project(tiles[0]);
  for (let i = 0; i <= steps; i++) {
    const r = i / 8 - 0.5,
      t = i / steps;
    const h = hash(seed + '/riffle/' + i);
    const x = origin.x + r * 34 + 13 * Math.sin((tiles[0].r + r) * 1.22) + 3 * Math.sin(t * 22);
    const y = origin.y + r * 52;
    const width = 9 + 10 * t + 3 * Math.sin(r * 2.6) + 6 * Math.sin(t * 8) ** 2;
    const a = Math.round(x - width - (h % 5)),
      b = Math.round(x + width + ((h >>> 12) % 7));
    left.push([a, y]);
    right.push([b, y]);
    if (i % 3 === 1) {
      const bank = h % 2 ? b : a;
      stones.push({ x: bank + (h % 2 ? 3 : -3), y: y + 6, size: 8 + ((h >>> 4) % 18) });
    }
    if (h % 4 === 1) foam.push('M' + [a + 3, y] + 'q4 2 7 10m4 0l3 4');
    if (h % 7 === 0) foam.push('M' + [b - 9, y] + 'l5 5m-7 -1l2 3');
  }
  return { shape: 'M' + [...left, ...right.reverse()].join('L') + 'Z', foam: foam.join(''), stones };
}

export default memo(function Watercourse({ tiles, seed }: { tiles: Tile[]; seed: number }) {
  const path = useMemo(() => (tiles.length ? banks(tiles, seed) : undefined), [tiles, seed]);
  const id = useId();
  if (!path) return null;
  return (
    <g clipPath="url(#inland)">
      <defs>
        <linearGradient id={id} x1=".1" x2=".9" y1="0" y2="1">
          <stop stopColor="#42787a" />
          <stop offset=".42" stopColor="#104552" />
          <stop offset=".8" stopColor="#006669" />
          <stop offset="1" stopColor="#1b8990" />
        </linearGradient>
      </defs>
      <path
        d={path.shape}
        fill="#132d23"
        stroke="#192a22"
        opacity=".25"
        strokeWidth={21}
        transform="translate(3,4)"
      />
      <path d={path.shape} fill="#667755" stroke="#435538" strokeWidth={10} opacity=".74" />
      <path d={path.shape} fill={'url(#' + id + ')'} stroke="#d2c495" strokeWidth={4} />
      <path d={path.shape} fill="url(#paint3)" stroke="#52b8ad" strokeWidth={3} opacity=".56" />
      <path d={path.foam} fill="none" stroke="#ddffff" opacity=".76" strokeWidth={1.5} />
      {path.stones.map((p, i) => (
        <g transform={'translate(' + p.x + ' ' + p.y + ')'} key={i}>
          <Sprite kind="rock" size={p.size} />
        </g>
      ))}
    </g>
  );
});
