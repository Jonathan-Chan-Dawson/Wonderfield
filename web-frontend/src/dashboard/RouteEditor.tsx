import { outline } from './outline';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Pin, Undo2, X } from 'lucide-react';
import { parseExpedition, type ExpeditionResult } from '../services/expedition';
import { activities, familyLabel } from '../activities/presentation';
import './routeEditor.css';

type Props = {
  result: ExpeditionResult;
  change: (result: ExpeditionResult) => void;
  edit: () => void;
  study: boolean;
  setStudy: (value: boolean) => void;
  open: () => void;
  question: string;
};

export default function RouteEditor({ result, change, study, setStudy, edit, open, question }: Props) {
  const [pins, pin] = useState<string[]>([]);
  const [past, remember] = useState<{ result: ExpeditionResult; pins: string[] }[]>([]);
  const [message, announce] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const path = result.expedition;
  const { modules, plan } = path;
  // Only linear practice paths can be rewired locally. Preserve authored dependencies and plan IDs.
  const linear = !plan && path.connections.length === modules.length - 1 &&
    path.connections.every((edge,i) => edge.relationship === 'practice' &&
      edge.source === modules[i].key && edge.target === modules[i+1].key);
  function revise(index: number, offset: number) {
    const next = modules.slice();
    const [item] = next.splice(index, 1);
    if (offset) next.splice(index + offset, 0, item);
    const connections = next.slice(1).map((m, i) => ({source: next[i].key, target: m.key, relationship: 'practice'}));
    const expedition = parseExpedition({...path, modules: next, connections});
    remember([...past.slice(-19), {result,pins}]);
    change({...result, expedition});
    announce(offset ? item.title + ' moved to stop ' + (index + offset + 1) : item.title + ' removed.');
  }
  return <div className="wf-itinerary">
    <div>
      <h2 ref={heading} tabIndex={-1} className="wf-heading">{path.title}</h2>
      <p className="mt-2">{path.objective}</p>
      {!linear && <p className="wf-muted mt-3">Linked stops stay together. In Quick Study, use Outline to switch topics.</p>}
      <ol>
        {outline(plan, modules, m => m.key).map(({item:m, heading},i) => {
          const Icon = activities[m.type].icon;
          const pinned = pins.includes(m.key);
          return <li key={m.key}>
            {heading && <h3 className="wf-topic-heading">{heading}</h3>}
            <Icon size={21} aria-hidden />
            <div><strong>{i+1}. {m.title}</strong><small>{familyLabel(m)} · {activities[m.type].label} · {plan?.landmarks.find(l => l.id === m.key)?.minutes ?? 3} min</small></div>
            {linear && modules.length > 1 && <div className="wf-route-tools">
              <button aria-label={'Pin ' + m.title} aria-pressed={pinned} title="Protect this position" onClick={() => pin(pinned ? pins.filter(key => key !== m.key) : [...pins,m.key])}><Pin size={17}/></button>
              <button aria-label={'Move up ' + m.title} disabled={pinned || !i || pins.includes(modules[i-1]?.key)} onClick={() => revise(i,-1)}><ArrowUp size={17}/></button>
              <button aria-label={'Move down ' + m.title} disabled={pinned || i === modules.length-1 || pins.includes(modules[i+1]?.key)} onClick={() => revise(i,1)}><ArrowDown size={17}/></button>
              <button aria-label={'Remove ' + m.title} disabled={modules.slice(i).some(n=>pins.includes(n.key))} onClick={() => revise(i,0)}><X size={17}/></button>
            </div>}
          </li>;
        })}
      </ol>
      <span className="sr-only" role="status">{message}</span>
      {past.length > 0 && <button className="wf-link min-h-11" onClick={() => {const previous = past[past.length-1]; change(previous.result); remember(past.slice(0,-1)); pin(previous.pins); announce('Restored previous order and pins.');}}><Undo2 size={16}/> Undo last edit</button>}
    </div>
    <aside>
      <strong>Your question</strong><p>{question}</p>
      <p>{result.origin === 'provider' ? 'AI generated. Check important facts.' : result.origin === 'reviewed' ? 'Reviewed starter. Check that it covers your question. No AI request.' : 'Local example. No AI request.'}</p>
      <label>Start in<select className="wf-input mt-1" value={study ? 'study' : 'map'} onChange={e=>setStudy(e.target.value==='study')}>
        <option value="map">World map</option><option value="study">Quick Study</option>
      </select></label>
      <button className="wf-primary" onClick={open}>{study ? 'Save and study' : 'Save and explore'}</button>
      <button className="wf-link min-h-11" onClick={() => {
        if ((!past.length && !pins.length) || window.confirm('Replace this preview and clear its route edits and pins? Your question stays.')) edit();
      }}>Edit question</button>
    </aside>
  </div>;
}
