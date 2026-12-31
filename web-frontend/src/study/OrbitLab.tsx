import { useState } from 'react';
import { launches, orbitPath, type Launch } from '../activities/orbit';
import './orbitLab.css';

const labels = {
  impact: 'Hits the planet', circle: 'Stays circular',
  ellipse: 'Returns on a wider ellipse', escape: 'Escapes',
  unsure: 'I’m not sure',
};
type Guess = keyof typeof labels;
type Run = { id: Launch; guess: Guess; help: boolean };
const explanations = {
  low: 'The path bends too tightly. It reaches the surface before it can swing around.',
  circle: 'The satellite falls inward just enough to keep missing the surface at the same distance.',
  fast: 'It moves farther out, then returns. Even at 1.2 it is below escape speed (about 1.414).',
  escape: 'At 1.5 it exceeds escape speed (about 1.414). Gravity still bends its path.',
  weak: 'The launch speed stays at 1. Reducing gravity lowers escape speed to about 0.894, so the satellite can leave.',
  check: 'At 1.1 the speed is above circular but below escape. It returns after moving farther out.',
  retry: 'At 1.45 the launch exceeds escape speed. It will never return in this model.',
};
const speeds = ['low', 'circle', 'fast', 'escape'] as const;

function Diagram({ id }: { id: Launch }) {
  const { points, outcome, speed } = orbitPath(id);
  const end = points[points.length - 1];
  return <svg viewBox="-2.85 -2.95 5.7 5.9" role="img"
    aria-label={'Launch from the right, moving upward. ' + labels[outcome] + '. Dashed circle shows speed 1 at normal gravity.'}>
    <circle r="1" stroke="#b1cdd4" strokeDasharray=".07 .08" strokeWidth=".025" fill="none" />
    <circle r=".25" fill="#83d7ca" />
    <path d="M-.2 -.09Q-.08 .02 .04 -.13L.1 -.21Q-.08 -.29 -.2 -.09" fill="#fff6cb" />
    <polyline points={points.map(p => p.x.toFixed(5) + ',' + p.y.toFixed(5)).join(' ')}
      stroke="#ffd575" strokeWidth=".038" fill="none" />
    <circle cx="1" r=".084" fill="white" />
    <path d={'M1 0v-' + speed * .66 + 'm-.09 .13L1 ' + (-speed * .66) + 'l.09 .13'}
      stroke="white" strokeWidth=".036" fill="none" />
    {outcome === 'escape' && <circle cx={end.x} cy={end.y} r=".065" fill="#ffd575" />}
  </svg>;
}

function FreshCheck() {
  const [id, change] = useState<'check' | 'retry'>('check');
  const [path, choose] = useState('');
  const [reason, explain] = useState('');
  const [result, show] = useState('');
  const [first, remember] = useState('');
  const { outcome, speed } = orbitPath(id);
  function check() {
    const ok = path === outcome && reason === outcome;
    const message = ok ? 'Both fit.' : path === outcome ? 'Right path. Reconsider the speed threshold.' : 'Compare both thresholds.';
    if (!first) remember(message);
    show(message);
  }
  return <details>
    <summary>Try a fresh launch</summary>
    <p>Launch at {speed} with normal gravity. Circular speed is 1. Escape speed is about 1.414.</p>
    <label>What happens?
      <select value={path} disabled={!!result} onChange={e => choose(e.target.value)}>
        <option value="">Choose a path</option>
        {Object.entries(labels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
      </select>
    </label>
    <label>Why?
      <select value={reason} disabled={!!result} onChange={e => explain(e.target.value)}>
        <option value="">Choose a reason</option>
        <option value="escape">It exceeds escape speed.</option>
        <option value="circle">Any sideways launch stays circular.</option>
        <option value="ellipse">It’s between circular and escape speeds.</option>
        <option value="unsure">I’m not sure.</option>
      </select>
    </label>
    {!result && <button type="button" disabled={!path || !reason} onClick={check}>Check my reasoning</button>}
    <div role="status">{result && <p>{result} {explanations[id]}</p>}</div>
    {first && id === 'retry' && <small>First check · {first}</small>}
    {result && id === 'check' && <button type="button" onClick={() => {
      change('retry'); choose(''); explain(''); show('');
    }}>Different launch</button>}
  </details>;
}

function Claim({ story }: { story: boolean }) {
  const [response, answer] = useState('');
  return <details onToggle={e => { if (!e.currentTarget.open) answer(''); }}>
    <summary>{story ? 'Zero’s trial' : 'Test a claim'}</summary>
    <p>Claim to test · “Turning down gravity makes the satellite start slower.”</p>
    <p>Compare the initial arrows for speed 1 under normal and weaker gravity.</p>
    <div className="orbit-pair">{(['circle', 'weak'] as const).map(id =>
      <figure key={id}><Diagram id={id}/><figcaption>Gravity ×{launches[id].gravity}</figcaption></figure>)}</div>
    <button type="button" onClick={() => answer('Compare the lengths of the white arrows.')}>Starts slower</button>
    <button type="button" onClick={() => answer('Exactly. The pull changes after release.')}>Same launch speed</button>
    <p role="status">{response && response + ' Both launch at 1. Only the weaker field lets it escape.'}</p>
    <button type="button" onClick={e => {
      const box = e.currentTarget.closest('details')!;
      box.open = false;
      box.querySelector('summary')?.focus();
    }}>Leave trial</button>
  </details>;
}

export function OrbitLab({ story = false }: { story?: boolean }) {
  const [id, select] = useState<Launch>('fast');
  const [runs, record] = useState<Run[]>([]);
  const [guess, predict] = useState<Guess | ''>('');
  const [help, hint] = useState(false);
  const last = runs[0];
  const shown = last?.id === id ? last : undefined;
  function prepare(next: Launch) {
    select(next); predict(''); hint(false);
  }
  return <details className="folio-tool orbit-lab">
    <summary>Orbit lab · Change the launch</summary>
    <p>Orbiting means falling around a planet. A dropped stone falls too, but has too little sideways speed to miss the ground.</p>
    <div className="orbit-pair">
      <figure><Diagram id="circle"/><figcaption>Example · 1, normal pull<br/>Circular orbit</figcaption></figure>
      <figure><Diagram id={last?.id ?? 'circle'}/><figcaption>{last
        ? 'Last run · ' + launches[last.id].speed + ', gravity ×' + launches[last.id].gravity
        : 'Same starting point'}</figcaption></figure>
    </div>
    <small>White arrow · launch direction and speed. Gold · path. Dashed · reference orbit. Escape paths continue beyond the drawing.</small>
    <label>Choose one change
      <select value={id} onChange={e => prepare(e.target.value as Launch)}>
        {speeds.map(key => <option key={key} value={key}>Speed {launches[key].speed} · normal gravity</option>)}
        <option value="weak">Speed 1 · weaker gravity (×0.4)</option>
      </select>
    </label>
    <label>Predict the path
      <select value={guess} onChange={e => predict(e.target.value as Guess)}>
        <option value="">Choose a prediction</option>
        {Object.entries(labels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
      </select>
    </label>
    <button type="button" disabled={!guess} onClick={() => {
      if (guess) record([{ id, guess, help }, ...runs].slice(0, 2));
      predict('');
    }}>Launch</button>
    <button type="button" onClick={() => prepare('circle')}>Reset controls</button>
    {!help && <button type="button" onClick={() => hint(true)}>{story ? 'Infinity’s hint' : 'Hint'}</button>}
    {help && <p>Which way does the white arrow point? Gravity bends that sideways motion toward the center. A faster launch needs more pull to stay circular.</p>}
    <div role="status">{shown && <p><strong>{shown.guess === orbitPath(id).outcome ? 'You predicted it. ' : ''}
      {labels[orbitPath(id).outcome]}.</strong> {explanations[id]}</p>}</div>
    {runs.map((run, i) => <p key={i}><small>{i ? 'Previous' : 'Last'} · Speed {launches[run.id].speed}, gravity ×{launches[run.id].gravity}
      {' · '}{run.help ? 'With hint' : 'No hint'} · Prediction “{labels[run.guess]}” → {labels[orbitPath(run.id).outcome]}</small></p>)}
    <FreshCheck />
    <Claim story={story} />
    <small>Local practice · Fixed spherical planet of radius 0.25, start distance 1 from its center. Relative units, tangential launch, no air or thrust. Only the selected cases are modeled. Runs are temporary.</small>
  </details>;
}
