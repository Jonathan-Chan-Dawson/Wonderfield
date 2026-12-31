import { useState } from 'react';
import { examples } from '../data/reviewed/learningExamples';
import { CasePlayer } from './SubjectPractice';
import { reviewed } from '../services/reviewed';
import { CountLab, MotionLab, ObserverLab } from './SmallLabs';
import { LineLab } from './LineLab';
import { OrbitLab } from './OrbitLab';
import Study from './Study';
import './learningTools.css';

const tree = reviewed('minimax', 'full')?.expedition.modules.find(m => m.type === 'minimax');
const wordKey = 'wonderfield:practice:bank:v1';

function Word() {
  const [saved, save] = useState(() => {
    try { return localStorage.getItem(wordKey) === 'river'; } catch { return false; }
  });
  const [failed, report] = useState(false);
  return <>
    <p>“Willows line the <strong>bank</strong>.” Here, bank means land beside water. We sat on the river bank. A deposit at a bank uses the financial meaning.</p>
    <CasePlayer cases={[
      ['The canoe scraped the bank. Which meaning fits?', 'Land beside water', 'Financial institution', 'A canoe can scrape the edge of a river.'],
      ['The bank approved the loan. What changed?', 'The surrounding clues', 'The spelling of bank', 'Loan points to a financial institution. The spelling stayed the same.'],
    ]}/>
    <button type="button" onClick={() => {
      try {
        if (saved) localStorage.removeItem(wordKey);
        else localStorage.setItem(wordKey, 'river');
        save(!saved); report(false);
      } catch { report(true); }
    }}>{saved ? 'Remove saved card' : 'Save this card on this device'}</button>
    {failed && <p role="status">Couldn’t update this card. You can still practice.</p>}
    {saved && <details><summary>Saved card · Willows line the bank</summary>
      <p>What does bank mean here?</p><details><summary>Reveal meaning</summary>Land beside water.</details></details>}
  </>;
}


const labs = ['Minimax', 'Orbit', 'Slope', 'Counting loop', 'Constant speed', 'Two observers', 'Bank'];
const names = [...labs, ...Object.keys(examples)];

export function PracticeShelf({ requested }: { requested: string }) {
  const initial = names.find(n => n.toLowerCase() === requested.toLowerCase());
  const [name, select] = useState(initial ?? 'Minimax');
  const [open, expand] = useState(!!initial);
  return <details className="learn-tool" open={open} onToggle={e => expand(e.currentTarget.open)}>
    <summary>Practice by subject</summary>
    {open && <>
      <label>Local examples
        <select value={name} onChange={e => select(e.target.value)}>
          <optgroup label="Interactive practice">{labs.map(n => <option key={n}>{n}</option>)}</optgroup>
          <optgroup label="Short cases">{Object.keys(examples).map(n => <option key={n}>{n}</option>)}</optgroup>
        </select>
      </label>
      <small>Independent practice · No world scores. Changing activities clears the current exercise.</small>
      {name === 'Minimax' && tree && <Study module={tree} done={false} onDone={() => expand(false)} />}
      {name === 'Orbit' && <OrbitLab/>}
      {name === 'Slope' && <LineLab/>}
      {name === 'Counting loop' && <CountLab/>}
      {name === 'Constant speed' && <MotionLab/>}
      {name === 'Two observers' && <ObserverLab/>}
      {name === 'Bank' && <Word/>}
      {Object.prototype.hasOwnProperty.call(examples, name) && <CasePlayer key={name} cases={examples[name]}/>}
    </>}
  </details>;
}
