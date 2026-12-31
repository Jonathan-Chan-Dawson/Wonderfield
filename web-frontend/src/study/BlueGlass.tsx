import { useId } from 'react';
import './blueGlass.css';

// Each source supplies a subset of the same three bands. An ideal passive
// blue filter removes the other two. The drawing does not model brightness.
const lamps = {
  White: { bands: ['red', 'green', 'blue'], color: '#fff9dc' },
  Red: { bands: ['red'], color: '#ff675f' },
  Blue: { bands: ['blue'], color: '#58acff' },
  'Red + blue': { bands: ['red', 'blue'], color: '#ee81de' },
};
type Lamp = keyof typeof lamps;
export function screenUnder(lamp: Lamp) {
  return lamps[lamp].bands.includes('blue') ? 'Blue spot' : 'Dark';
}

export function OpticalBench({ lamp }: { lamp: Lamp }) {
  const id = useId();
  const blue = screenUnder(lamp) === 'Blue spot';
  const source = lamps[lamp].color;
  return (
    <figure className="glass-bench">
      <svg viewBox="0 0 360 94" aria-hidden="true">
        <defs>
          <linearGradient id={id}>
            <stop stopColor="#91d7ff" />
            <stop offset=".5" stopColor="#2572c2" />
            <stop offset="1" stopColor="#064177" />
          </linearGradient>
        </defs>
        <path d="M18 83H342" stroke="#658887" />
        <path d="M55 34 176 25V67L55 58Z" fill={source} opacity=".56" />
        <path d="M55 39H176V53H55Z" fill={source} opacity=".72" />
        <path d="M18 34H49V58H18ZM33 58V80M18 81H49" stroke="#bd9d68" strokeWidth="4" fill="#264646" />
        <path d="M39 32 59 26V66L39 60Z" fill="#d5b275" />
        <ellipse cx="59" cy="46" rx="5" ry="20" fill={source} />
        <path
          d="M165 81H195M180 74V81M153 9H189L203 18V75H166L153 67Z"
          fill="none"
          stroke="#ceb48c"
          strokeWidth="3"
        />
        <path d="M155 11 201 18V73L155 66Z" fill={`url(#${id})`} />
        <path d="M166 14 155 34M176 15 155 49" stroke="#bdedff" strokeWidth="3" opacity=".65" />
        <path
          d="M312 78V83M301 81H329M297 17 331 8V72L297 78Z"
          fill="#405459"
          stroke="#c8d1c1"
          strokeWidth="2"
        />
        {blue && (
          <>
            <path d="M202 26 314 20V70L202 65Z" fill="#4f9fff" opacity=".48" />
            <path d="M202 38H314V53H202Z" fill="#68caff" opacity=".76" />
            <ellipse cx="314" cy="45" rx="12" ry="24" fill="#459cff" stroke="#90d7ff" strokeWidth="2" />
          </>
        )}
      </svg>
      <figcaption>
        <span>{lamp} lamp</span>
        <span>Blue glass</span>
        <strong>{screenUnder(lamp)}</strong>
      </figcaption>
    </figure>
  );
}
