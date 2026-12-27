import { useState } from 'react';
import { FloodStone } from './art/stonebanks/FloodStone';
import { ReedMooring } from './art/reed-cities/ReedMooring';

const stops = ['Flood archive', 'Reed mooring', 'High mirror'];
const notes = [
  'The Stonebanks cut every flood into the pier. The oldest mark is higher than the town plan allows. One mason has started cutting away the wall that protects the archive. It blocks the old spillway.',
  'Reed Cities homes travel under sail. The chart ends at an empty berth. The pilots want the next crew to follow the current. A child has drawn the missing street back in.',
  'The mirror catches both banks. The same double loop holds a sounding line on each side. The unfinished chart and the high mark describe two courses of one river.',
];

export function RiverWalk({ changed }: { changed: boolean }) {
  const [stop, visit] = useState(0);
  const [earlier, compare] = useState(false);
  const later = changed && !earlier;
  const descriptions = [
    later ? 'A fresh cut lies above the old white line. The stone peg still carries a double loop.'
      : 'A white line crosses the pier. A double loop circles the peg beneath it.',
    later ? 'Three homes under sail have come alongside the empty mooring. The double loop is still there.'
      : 'Three homes ride the far bend. A double loop hangs from the empty jetty.',
    later ? 'The two knots line up. A visiting district has tied a floating walk to the old stone peg.'
      : 'Seen from the mountain, two matching knots lie on opposite banks. The old watercourse still shows.',
  ];
  return <details className="lw-walk">
    <summary>Follow the aqueduct</summary>
    <div className="lw-props">
      {stops.map((name, i) => <button type="button" key={name} onClick={() => visit(i)}
        aria-pressed={i === stop}>{name}</button>)}
    </div>
    <div className="lw-print">
      <svg preserveAspectRatio={['xMinYMid meet','xMaxYMid meet','xMidYMid meet'][stop]} viewBox={['0 0 120 115', '120 0 120 115', '0 0 240 115'][stop]} aria-hidden="true">
        <path fill="#456461" d="M0 26l46-8 32 9 32-19 42 34 13-21 21 10 20-19 34 22v80H0Z"/>
        <path fill="#77948a" d="M87 29l23-21 42 34-28-16-11 7-9-9Z"/>
        <path fill="#f9d583" d="M110 0l2 7 8 2-8 2-2 6-2-6-7-2 7-2Z"/>
        <path fill="#30677a" d="M0 78Q80 89 164 47L240 77V116H0Z" />
        <path d="M13 96l30 2m87-31 12-3m39 35 24 1m-105-9 44-3" stroke="#b9e1ce" strokeWidth="2"/>
        <FloodStone later={later} />
        {later && <path fill="#79bdb8" opacity=".39" d="M0 86Q36 78 82 53L163 91 0 107Z"/>}
        <ReedMooring later={later} />
        {later && stop === 2 && <path d="M47 79Q102 97 156 88" stroke="#cea567" strokeWidth="6"
          strokeDasharray="7 1" fill="none" />}
      </svg>
    </div>
    <p role="status">{descriptions[stop]}</p>
    {changed && <button type="button" onClick={() => compare(!earlier)}>
      {earlier ? 'Return to today' : 'Compare the earlier view'}
    </button>}
    <details><summary>Read the margin notes</summary><p>{notes[stop]}</p></details>
  </details>;
}
