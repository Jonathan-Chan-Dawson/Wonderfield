import { useState } from 'react';

export function LineLab() {
  const [m, slope] = useState(2);
  const [b, intercept] = useState(1);
  const y = (x: number) => m * x + b;
  return <details className="folio-tool line-lab">
    <summary>Graph a straight line</summary>
    <p>Move the intercept. What happens to the rise between x = 0 and x = 1?</p>
    <svg viewBox="-100 -98 200 196" role="img" aria-label={'Line through (0, ' + b + ') and (1, ' + y(1) + ')'}>
      <path d="M-90 0H90M0 -90V90" stroke="#bdced0" />
      <path d={`M-68 ${-10*y(-2)}L68 ${-10*y(2)}`} stroke="#ffd575" strokeWidth="2" />
      {[0,1].map(x => <circle key={x} cx={34*x} cy={-10*y(x)} r="3" fill="white"/>)}
      <g fill="white" fontSize="10"><text x="85" y="12">x</text><text x="5" y="-85">y</text>
        <text x="32" y="13">1</text><text x="-12" y="-47">5</text></g>
    </svg>
    <label>Slope · {m}<input type="range" min="-3" max="3" value={m} onChange={e => slope(e.target.valueAsNumber)} /></label>
    <label>Intercept · {b}<input type="range" min="-2" max="2" value={b} onChange={e => intercept(e.target.valueAsNumber)} /></label>
    <p role="status">y = {m}x {b < 0 ? '−' : '+'} {Math.abs(b)}. From x = 0 to x = 1, y goes from {b} to {y(1)}. The change is {m}.</p>
    <button type="button" onClick={() => { slope(2); intercept(1); }}>Reset graph</button>
  </details>;
}
