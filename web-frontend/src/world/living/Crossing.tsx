import { useState } from 'react';
import { cue } from '../../audio';
import type { VillagePanelProps as Props } from '../interaction';
import { Dial } from './Dial';
import { observe, type Observation } from './state';
import { apertures, chooseCrossing, endings, loadBalance, replay, survey, villageScene } from './story';

const decisions = {
  open: ['Keep two accounts', 'Two lanterns mark the banks. A keeper must check both names before every crossing.'],
  guard: ['Listen only', 'The village can hear the far bank but cannot call it back. One lamp remains in the window.'],
  archive: ['File one route', 'A single straight road is easy to follow. The second family’s name is now only in the register.'],
};
const directions = ['North', 'East', 'South', 'West'];

function Receiver({ seed, onFind }: { seed: number; onFind: () => void }) {
  const { start, last, spans, times, arrival } = survey(seed);
  const [guess, set] = useState(8);
  const [checked, check] = useState(false);
  return <>
    <h3>A fifth route</h3>
    <p>The bell struck at tick {start}. Each span takes one tick. The old survey shows a longer route continuing under the lake.</p>
    <table><caption>Relay survey · simulated ticks</caption>
      <tbody>
        <tr><th scope="row">Spans</th>{[...spans, last].map((n) => <td key={n}>{n}</td>)}</tr>
        <tr><th scope="row">Arrival</th>{times.map((n) => <td key={n}>{n}</td>)}<td>?</td></tr>
      </tbody>
    </table>
    <label>Listen at tick {guess}
      <input type="range" min="8" max="16" value={guess} onChange={(e) => { set(e.target.valueAsNumber); check(false); }} />
    </label>
    <button className="lw-main" onClick={() => guess === arrival ? onFind() : check(true)}>Tune receiver</button>
    <div role="status">{checked && (guess < arrival ? 'Too early.' : 'Too late.')} {checked && 'Add the launch tick to the last route length.'}</div>
    <details><summary>Work through a shorter route</summary>
      <p>The first return arrived at tick {times[0]}. Take away the {spans[0]} spans of travel and the bell rang at tick {start}. The fifth return left at exactly the same moment.</p>
    </details>
  </>;
}

function Message({ onFind }: { onFind: () => void }) {
  const [call, send] = useState<1 | 2>();
  const [miss, retry] = useState(false);
  return <>
    <h3>The same missing beat</h3>
    <p>The fifth trace arrived on time, with the same flaw as the first four. One old bell could have made all five.</p>
    <details><summary>Science behind the story</summary>
      <p>Gravity can bend light so we see the same distant event at different times along different paths. Astronomers predicted a later image of supernova Refsdal. This fictional relay uses fixed delays instead. A gravitational lens cannot write a reply.</p>
    </details>
    <p>“Ask the other bank for one more flash than we send.” — Infinity</p>
    <div className="lw-row">{([1, 2] as const).map((n) =>
      <button key={n} aria-pressed={call === n} onClick={() => { send(n); retry(false); cue('signal'); }}>
        Send {n === 1 ? 'one flash' : 'two flashes'}
      </button>)}</div>
    {call && <>
      <p>Which trace gives the requested answer?</p>
      <div className="lw-row">{[2, 1, 3].map((n) =>
        <button key={n} onClick={() => n === call + 1 ? onFind() : retry(true)}>{n} {n === 1 ? 'flash' : 'flashes'}</button>)}</div>
      <div role="status">{miss && 'Look for the requested change. An unchanged replay could take many routes.'}</div>
    </>}
  </>;
}

function Pilgrim({ onFind }: { onFind: () => void }) {
  const [tanks, move] = useState(1);
  const { left, right, level } = loadBalance(tanks);
  return <>
    <h3>The Pilgrim</h3>
    <p>The lake turns on a hinge. Two whole towns rise with it. Keep the ferry deck level while both cabins cross.</p>
    <Dial face="ferry" value={left} second={right} />
    <p>Equal arms. The left cabin weighs 2 units, the right 4. Slide six equal tanks between them.</p>
    <label>Left tanks · {tanks} / 6<input type="range" min="0" max="6" value={tanks} onChange={(e) => move(e.target.valueAsNumber)} /></label>
    <p role="status">Left load {left} · Right load {right}. {level ? 'Level. Both doors line up.' : left > right ? 'Left side low.' : 'Right side low.'}</p>
    <button className="lw-main" disabled={!level} onClick={onFind}>Carry both cabins</button>
    <details><summary>Check the balance</summary><p>There are 12 units in total. Each side needs 6. The left cabin brings 2 of its own.</p></details>
  </>;
}

function Warden({ onFind }: { onFind: () => void }) {
  const [outer, turn] = useState(0);
  const [inner, adjust] = useState(0);
  const { first, second, clear } = apertures(outer, inner);
  return <>
    <h3>The Warden</h3>
    <p>Thousands of arches stand up. Their openings can shelter the ferry all the way home. Bring both gaps to north. The outer ring carries the inner one with it.</p>
    <Dial face="ring" value={first} second={second} />
    <p role="status">Outer · {directions[first]} / Inner · {directions[second]}. {clear && 'A clear passage north.'}</p>
    <div className="lw-row">
      <button onClick={() => turn((outer + 1) % 4)}>Turn both 90°</button>
      <button onClick={() => adjust((inner + 1) % 4)}>Turn inner 90°</button>
    </div>
    <button className="lw-main" disabled={!clear} onClick={onFind}>Guide the ferry home</button>
    <details><summary>How to align the gaps</summary><p>Turn both clockwise until the outer opening points north, then turn just the inner opening.</p></details>
  </>;
}

export default function Crossing({ site, seed, state, onChange }: Props) {
  const scene = villageScene(state, true);
  const dock = site.kind === 'dock';
  const receiver = site.kind === 'ring' || site.kind === 'observatory';
  const station = site.kind === 'station';
  if (!dock && !receiver && !station) return null;
  const has = (id: Observation) => state.observations.includes(id);
  function find(id: Observation) {
    cue('signal');
    onChange(observe(state, id));
  }
  const returns = survey(seed).times.join(', ');
  const back = scene === 'home' || endings.some((e) => e === scene);
  return <section className="lw-thread" aria-label="Crossing record">
    <div className="lw-kicker">Crossing record · Fiction</div>
    {dock && !has('bell') && <>
      <p>A brass counter tends the empty crossing. It polishes the same little bell after every gust.</p>
      <button onClick={() => find('bell')}>Ring the bell</button>
    </>}
    {station && !has('survey') && <>
      <p>Two charts are stuck together. The upper one ends at the bank.</p>
      <button onClick={() => find('survey')}>Overlay the survey beneath</button>
    </>}
    {station && has('survey') && <p>A faint fifth line continues under the lake. The shore marked “here” on one survey is “there” on the other.</p>}
    {scene === 'quiet' && !dock && <p>A wire leads to a brass bell on the dock.</p>}
    {scene === 'echo' && <>
      <Dial face="pulse" />
      <p role="status">One strike. Four returns at ticks {returns}. Each skips the same beat.</p>
      <p>{!has('survey') ? 'Compare the charts at the research station.' : 'Restore the waterwheel to power the recorder.'}</p>
    </>}
    {scene !== 'quiet' && scene !== 'echo' && !back && !receiver &&
      <p>The recorder holds a trace. Read it at the submerged ring or the observatory.</p>}
    {receiver && <>
      {scene === 'edge' && <Receiver seed={seed} onFind={() => find('bearing')} />}
      {scene === 'passage' && <Message onFind={() => find('reply')} />}
      {scene === 'watch' && <>
        <h3>A second sunrise</h3>
        <p>The changed answer rules out a simple echo. It could still be a machine. A white eye rises above the lake. In its glare the road loses its destination, though every stone remains.</p>
        <p>Infinity · “It cut the line just as I gave my name.”</p>
        <button onClick={() => find('watch')}>Replay from across the water</button>
      </>}
      {scene === 'pilgrim' && <>
        <p>From outside, the eye faces away. Zero shielded the village. “You asked me to hide you, Infinity. I broke the routes before the last ferry made it.”</p>
        <Pilgrim onFind={() => find('pilgrim')} />
      </>}
      {scene === 'warden' && <Warden onFind={() => find('warden')} />}
    </>}
    {back && !dock && <p>Both cabins are safe. Return to the bell at the dock to read the passenger book.</p>}
    {back && dock && <>
      <h3>The blank beside each name</h3>
      <p>The counter has been waiting for this ferry for centuries. The Atlas marked two families as duplicates. The empty place beside each name was for a witness.</p>
      <p>Infinity · “I asked Zero to take my memory of the route. I still set out the second cup.”</p>
      <div className="lw-row">{endings.map((key) => <button key={key} aria-pressed={scene === key}
        onClick={() => onChange(chooseCrossing(state, key))}>{decisions[key][0]}</button>)}</div>
      {(scene === 'open' || scene === 'guard' || scene === 'archive') &&
        <p role="status">{decisions[scene][1]} Under the second cup a slip asks, “What did they call this river?”</p>}
      <details><summary>Replay the crossing</summary>
        <p>Clear the crossing sequence and decision only. Keep the wheel, journal, other observations and learning progress.</p>
        <button onClick={() => onChange(replay(state))}>Start the crossing again</button>
      </details>
    </>}
  </section>;
}
