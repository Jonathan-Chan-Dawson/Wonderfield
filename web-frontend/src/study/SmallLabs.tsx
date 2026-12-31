import { useState } from 'react';
import { countingFrames, probe, track } from '../activities/learningCases';

function Slider({ label, min, max, n, set }: {label: string; min: number; max: number; n: number; set: (n: number) => void}) {
  return <label>{label} · {n}<input type="range" value={n} min={min} max={max}
    onChange={e => set(e.target.valueAsNumber)} /></label>;
}

export function CountLab() {
  const [values, set] = useState([2, 3, 4]);
  const [start, step, repeats] = values;
  const [frame, go] = useState(-1);
  const [guess, write] = useState('');
  const frames = countingFrames(start, step, repeats);
  const current = frames[frame];
  function reset(next: number[]) { set(next); go(-1); write(''); }
  return <section className="learn-tool">
    <p>Follow a Python loop. Each turn adds the same amount to the total.</p>
    {['Start', 'Add each turn', 'Turns'].map((label, i) =>
      <Slider key={label} label={label} n={values[i]} min={i ? 1 : 0} max={[5,3,6][i]}
        set={n => reset(values.map((v,j) => j === i ? n : v))} />)}
    <ol>{['total = ' + start, 'for i in range(' + repeats + '):', '    total += ' + step, 'print(total)'].map((line,i) =>
      <li aria-current={current?.line === i + 1 ? 'step' : undefined} key={i}><code>{line}</code></li>)}</ol>
    <label>What will print?<input type="text" placeholder="A number or unsure" maxLength={18} readOnly={frame >= 0} value={guess} onChange={e => write(e.target.value)} /></label>
    <p role="status">{current && 'Line ' + current.line + ' · total = ' + current.total + '. ' + current.note}
      {frame === frames.length - 1 && (Number(guess) === current.total ? ' Your prediction fits.' : ' Start at ' + start + ' and add ' + repeats + ' × ' + step + '.')}</p>
    <button type="button" disabled={frame < 0} onClick={() => go(frame-1)}>Back</button>
    <button type="button" disabled={!guess.trim() || frame === frames.length-1} onClick={() => go(frame+1)}>Step</button>
    <button type="button" onClick={() => reset([2,3,4])}>Reset</button>
  </section>;
}

export function MotionLab() {
  const [speed, change] = useState(3);
  const [time, clock] = useState(4);
  const [guess, write] = useState('');
  const [last, keep] = useState({speed: 3, time: 4});
  const [shown, show] = useState(false);
  const distance = track(speed,time);
  function clear() { show(false); write(''); }
  return <section className="learn-tool">
    <p>At 3 m/s for 4 seconds a cart travels 12 m. Double just the time. Assume constant speed on a straight track.</p>
    <Slider label="Speed (m/s)" n={speed} min={1} max={10} set={n => { change(n); clear(); }}/>
    <Slider label="Time (s)" n={time} min={1} max={10} set={n => { clock(n); clear(); }}/>
    <label>Predicted distance in metres<input maxLength={20} placeholder="Number or unsure" readOnly={shown} value={guess} onChange={e => write(e.target.value)}/></label>
    <button type="button" disabled={!guess.trim() || shown} onClick={() => show(true)}>Run cart</button>
    <button type="button" onClick={() => { change(3); clock(4); keep({speed:3,time:4}); clear(); }}>Reset</button>
    <p>Reference · {last.speed} m/s × {last.time} s = {track(last.speed,last.time)} m</p>
    <progress aria-label="Reference distance in metres" max={100} value={track(last.speed,last.time)}/>
    <div role="status">{shown && <>
      <p>{Number(guess) === distance ? 'That fits.' : 'Count one length for each second.'} {speed} m/s × {time} s = {distance} m</p>
      <progress aria-label="New distance in metres" max={100} value={distance}/>
      <button type="button" onClick={() => { keep({speed,time}); clear(); }}>Use as reference</button>
    </>}</div>
  </section>;
}

export function ObserverLab() {
  const [speed, change] = useState(3);
  const [time, move] = useState(0);
  const [a, predict] = useState('');
  const [b, relative] = useState('');
  const { fixed, ship } = probe(speed,time);
  function reset(n: number) { change(n); move(0); predict(''); relative(''); }
  return <section className="learn-tool">
    <p>A ship and a probe start together, moving right. The ship travels at 3 m/s. A telescope stays on shore.</p>
    <label>Probe speed<select value={speed} onChange={e => reset(Number(e.target.value))}><option value="3">3 m/s</option><option value="4">4 m/s</option></select></label>
    <p>How far will the probe move in two seconds? Enter metres or “unsure”.</p>
    <label>From shore<input value={a} readOnly={time > 0} maxLength={20} onChange={e => predict(e.target.value)}/></label>
    <label>From the ship<input value={b} readOnly={time > 0} maxLength={20} onChange={e => relative(e.target.value)}/></label>
    {a.trim() && b.trim() && <Slider label="Elapsed seconds" n={time} min={0} max={2} set={move}/>}
    <p role="status">{time > 0 && 'Shore sees ' + fixed + ' m. Ship sees ' + ship + ' m.'}
      {time === 2 && (Number(a) === fixed && Number(b) === ship ? ' Both predictions fit. ' : ' Subtract the ship’s 6 m. ')}</p>
    {time === 2 && <details><summary>Try a train</summary><p>A bag stays on its seat. Who measures zero speed, a seated passenger or someone on the platform as the train passes?</p>
      <details><summary>Compare reasoning</summary>The passenger. The bag and passenger move together relative to the platform.</details></details>}
    <button type="button" onClick={() => reset(3)}>Reset</button>
  </section>;
}
