import { useState } from 'react';
import { ArrowRight, Bookmark, ChevronDown } from 'lucide-react';
import { cue } from '../../audio';
import type { VillagePanelProps as Props } from '../interaction';
import { Dial } from './Dial';
import Crossing from './Crossing';
import {
  bypassWheel, evidence, initialWheel, journalLimit, observe, questionFor, records,
  restore, saveDesign, saveJournal, sighting, waterBudget, type Observation,
} from './state';
import './village.css';

function Workshop({ state, onChange, loreEnabled }: Props) {
  const [draft, set] = useState(state.workshop?.wheel ?? initialWheel);
  const { channel, reeds, problem } = waterBudget(draft);
  const live = state.wheel === 'flowing';
  const saved = state.workshop?.wheel;
  const same = saved?.flow === draft.flow && saved.bypass === draft.bypass;
  return <>
    <div className="lw-plate">
      <Dial face="wheel" value={channel} second={reeds} />
      <div className="lw-readings">
        <span>Wheel <b>{channel.toFixed(1)} L/s</b></span>
        <span>Reeds <b>{reeds.toFixed(1)} L/s</b></span>
      </div>
    </div>
    <p role="status">{live
      ? 'The wheel is turning. The station has power.'
      : 'Water runs past the idle wheel. Test the split before engaging the drive.'}</p>
    <h3>Design a water gate</h3>
    <p>Keep 3–6 L/s at the wheel and at least 2 L/s along the reed bed.</p>
    <label>Inlet flow · {draft.flow} L/s
      <input type="range" min="1" max="10" value={draft.flow} aria-label="Inlet flow"
        aria-valuetext={draft.flow + ' litres per second'}
        onChange={(e) => set({ ...draft, flow: e.target.valueAsNumber })} />
    </label>
    <label>Divert to reeds · {draft.bypass * 10}%
      <input type="range" min="0" max="10" value={draft.bypass} aria-label="Divert to reeds"
        aria-valuetext={draft.bypass * 10 + ' percent'}
        onChange={(e) => set({ ...draft, bypass: e.target.valueAsNumber })} />
    </label>
    <p aria-live="polite" className="lw-note">
      Model · {channel.toFixed(1)} + {reeds.toFixed(1)} = {draft.flow} L/s.
      {' '}{problem || 'Both channels are within range.'}
      {draft.flow < 5 && ' Even the minimums add up to 5 L/s. Increase the inlet.'}
    </p>
    <div className="lw-row">
      {live ? <button onClick={() => onChange(bypassWheel(state))}>Bypass wheel</button>
        : <button className="lw-main" disabled={!!problem} onClick={() => {
          onChange(restore(state, draft));
          cue('complete');
        }}>Restore wheel</button>}
      <button disabled={same} onClick={() => onChange(saveDesign(state, draft))}>
        {same ? 'Design saved' : 'Save design'}
      </button>
      {saved && !same && <button onClick={() => set(saved)}>Load design</button>}
    </div>
    <small>Simulation · Saving a design leaves the drive alone. Restore applies it and saves a copy.</small>
    <details><summary>How does the split work?</summary>
      <p>At 8 L/s a quarter would give the reeds 2 L/s. Try 20%, then 30%. Which setting leaves enough?</p>
      <p>This model holds depth and intake steady during each trial. It ignores leaks and storage. The limits belong to this installation. Estimating real power also needs the height drop and efficiency.</p>
    </details>
    {live && loreEnabled && <p>There’s a light over the survey table at the research station.</p>}
  </>;
}

function Bank({ state, seed, site, loreEnabled, onChange }: Props) {
  const [cast, setCast] = useState<'reeds' | 'shelf'>();
  const [note, show] = useState('');
  const [action, setAction] = useState<Observation>();
  function mark(id: Observation) {
    setAction(id);
    show(records[id]);
    const next = observe(state, id);
    if (state !== next) onChange(next);
  }
  const animal = sighting(seed, state.wheel === 'flowing');
  return <>
    {site.kind === 'dock' && <>
      <Dial face="fish" value={cast === 'shelf' ? 12 : cast ? -10 : 0} />
      <p aria-live="polite">{cast === 'reeds' ? 'A silver fin breaks the surface. The line tightens.'
        : cast === 'shelf' ? 'A striped fish noses the line just below the shelf.'
        : 'The water is clear down to the third step. Where will you cast?'}</p>
      <div className="lw-row">
        {cast ? <button className="lw-main" onClick={() => { mark(cast); setCast(undefined); }}>Reel in &amp; release</button>
          : (['reeds', 'shelf'] as const).map((place) => <button key={place}
            onClick={() => { show(''); setCast(place); }}>{place === 'reeds' ? 'Cast by the reeds' : 'Cast into deep water'}</button>)}
      </div>
      {loreEnabled && <button onClick={() => mark('tracing')}>Look under the boards</button>}
    </>}
    {site.kind === 'wildlife' && <>
      <p>{state.wheel === 'flowing' ? 'A ribbon of current combs the reeds.' : 'The water is still beside the bank.'}</p>
      <button onClick={() => mark(animal)}>Watch quietly</button>
      {action === animal && <p>{animal === 'heron' ? 'One foot rises slowly. A little patch of mud slides off, but the head never moves.' : 'A trail of bubbles bends around the piling. Two dark eyes appear, then whiskers.'}</p>}
    </>}
    {site.kind === 'house' && <>
      <p>Sunlight lies across a long kitchen table. The shutters have come loose.</p>
      <div className="lw-row"><button onClick={() => mark('house')}>Open the shutters</button>
        {loreEnabled && <button onClick={() => mark('clock')}>Examine the clock</button>}</div>
      {loreEnabled && action === 'house' && <p>Infinity slides the better cup toward the empty chair. “Good manners, I think.”</p>}
    </>}
    {site.kind === 'station' && <>
      <p>The recorder has jammed. Beneath the pen, a brass scale shows where the river divides.</p>
      <button onClick={() => mark('gauge')}>Lift the recorder arm</button>
      {state.observations.includes('gauge') && <p>Inlet 8 L/s. Three tenths to the reeds. Try these settings at the wheel, then change just one.</p>}
    </>}
    {site.kind === 'ring' && <>
      <p>A curve of tarnished metal shows through the ripples.</p>
      {loreEnabled ? <button onClick={() => mark('ring')}>Follow the curve</button> :
        <button onClick={() => show('The reflection shifts as you move. The brass stays fixed against the stones.')}>Change viewing angle</button>}
    </>}
    {site.kind === 'observatory' && <>
      <p>The brass sight still turns. Its crosshairs line up with the old crossing.</p>
      <button onClick={() => show('A near post moves farther across the sight than the distant ridge when you step sideways. This shift is parallax.')}>Step to the second sight</button>
    </>}
    <div role="status">{note}</div>
  </>;
}

function Journal({ state, onChange, loreEnabled }: Props) {
  const [text, write] = useState(state.workshop?.journal ?? '');
  const entries = evidence(state, loreEnabled);
  const same = (state.workshop?.journal ?? '') === text;
  return <details className="lw-log">
    <summary><Bookmark size={16} />Field journal <ChevronDown size={16} /></summary>
    {entries.length > 0 && <ol>{entries.map((id) => <li key={id}>{records[id]}</li>)}</ol>}
    <label>My interpretation
      <textarea rows={3} maxLength={journalLimit} value={text} placeholder="What might explain what you saw?"
        onChange={(e) => write(e.target.value)} />
    </label>
    <small>Kept with this settlement on this device. Your writing stays out of AI questions. Unsaved edits clear on close.</small>
    <button disabled={same || (!text.trim() && !state.workshop?.journal)} onClick={() => {
      onChange(saveJournal(state, text));
      if (!text.trim()) write('');
    }}>{same && text ? 'Entry saved' : !text.trim() && state.workshop?.journal ? 'Clear entry' : 'Save entry'}</button>
  </details>;
}

export default function VillagePanel(props: Props) {
  const { site, state, loreEnabled, onClose, onDiscover } = props;
  const question = questionFor(site.kind, state);
  return <div className="lw-panel" key={site.id}>
    <div className="lw-kicker">{site.kind === 'wheel' ? 'Workshop   /   Flow study' : 'Lakeside   /   Field notes'}</div>
    {site.kind === 'wheel' ? <Workshop {...props} /> : <Bank {...props} />}
    {loreEnabled && <Crossing {...props} />}
    <Journal {...props} />
    {onDiscover && <details><summary>Ask Infinity</summary>
      <p>{question}</p>
      <button onClick={() => onDiscover(question)}>Edit question <ArrowRight size={16} /></button>
    </details>}
    <button className="lw-back" onClick={onClose}>Back to map</button>
  </div>;
}
