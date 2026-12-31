import { useState } from 'react';
import { useWorlds } from '../hooks/useWorlds';
import { familyLabel } from '../activities/presentation';
import { refineActivity } from '../activities/refine';
import { instruments, type ExpeditionModule, type Instrument } from '../services/expedition';
import type { World } from '../types';

export function RefineActivity({world, item}: {world: World; item: ExpeditionModule}) {
  const {commitWorld} = useWorlds();
  const [previous, remember] = useState<{item:ExpeditionModule; edited:boolean}>();
  const [message, report] = useState('');
  const [preview, show] = useState<ExpeditionModule>();
  const [index, pick] = useState(0);
  const [draft, change] = useState(item);
  const config = draft.config;
  const rows = 'sections' in config ? config.sections : 'questions' in config ? config.questions :
    'cards' in config ? config.cards : [];
  function field(label: string, value: string, update:(value:string)=>void) {
    return <label className="grid gap-1">{label}
      <textarea className="wf-input" aria-label={label} maxLength={600} value={value} onChange={e=>update(e.target.value)}/>
    </label>;
  }
  function edit(fn: (copy: ExpeditionModule)=>void) {
    const copy = structuredClone(draft);
    fn(copy);
    change(copy);
    show(undefined);
    report('');
  }
  function save(next: ExpeditionModule, undo = false) {
    const problem = commitWorld(world.id,w => refineActivity(w,item,next,undo ? previous?.edited : true));
    if (problem) { report(problem); return; }
    remember(undo ? undefined : {item, edited: !!world.modules.find(m=>m.id===item.key)?.edited});
    change(next);
    show(undefined);
    report(undo ? 'Previous activity restored.' : 'Saved. Your first result and notes are unchanged.');
  }
  return <details className="mt-4 rounded-xl border p-3 text-sm">
    <summary className="cursor-pointer font-semibold">Refine activity · {familyLabel(item)}</summary>
    <div className="grid gap-3 mt-3">
      {rows.length > 1 && <label>Part <select className="wf-input" value={index} onChange={e=>pick(Number(e.target.value))}>
        {rows.map((_,i)=><option key={i} value={i}>{i+1} of {rows.length}</option>)}
      </select></label>}
      {'sections' in config && <>
        {field('Explanation', config.sections[index].body, v=>edit(m=>{if(m.type==='overview')m.config.sections[index].body=v;}))}
        {field('Worked example', config.sections[index].example, v=>edit(m=>{if(m.type==='overview')m.config.sections[index].example=v;}))}
        <label>Experiment
          <select value={config.lab ?? ''} className="wf-input" onChange={e=>edit(m=>{
            if (m.type !== 'overview') return;
            if (!e.target.value) delete m.config.lab;
            else m.config.lab = e.target.value as Instrument;
          })}>
            <option value="">Recommended</option>
            {instruments.map(lab=><option key={lab} value={lab}>{{orbit:'Orbit lab',loop:'Counting loop',motion:'Constant speed',line:'Line graph',none:'No experiment'}[lab]}</option>)}
          </select>
        </label>
      </>}
      {'cards' in config && <>
        {field('Front',config.cards[index].front,v=>edit(m=>{if(m.type==='flashcards')m.config.cards[index].front=v;}))}
        {field('Back',config.cards[index].back,v=>edit(m=>{if(m.type==='flashcards')m.config.cards[index].back=v;}))}
      </>}
      {'questions' in config && <>
        {field('Question',config.questions[index].prompt,v=>edit(m=>{if(m.type==='quiz')m.config.questions[index].prompt=v;}))}
        <label>Correct choice
          <select className="wf-input" value={config.questions[index].answer} onChange={e=>edit(m=>{
            if(m.type==='quiz')m.config.questions[index].answer=Number(e.target.value);
          })}>{config.questions[index].options.map((text,i)=><option key={i} value={i}>{text}</option>)}</select>
        </label>
        {field('Feedback',config.questions[index].explanation,v=>edit(m=>{if(m.type==='quiz')m.config.questions[index].explanation=v;}))}
      </>}
      {'scores' in config && config.scores.map((n,i)=><label key={i}>
        Exit {i+1} · {n} <input type="range" min={-9} max={9} value={n} onChange={e=>edit(m=>{
          if(m.type==='minimax')m.config.scores[i]=e.target.valueAsNumber;
        })}/>
      </label>)}
      {preview ? <div className="rounded-xl border p-3">
        <strong>Preview · {familyLabel(preview)}</strong>
        {preview.type === 'overview' && <><p>{preview.config.sections[index].body}</p><p>{preview.config.sections[index].example}</p></>}
        {preview.type === 'flashcards' && <p>{preview.config.cards[index].front} → {preview.config.cards[index].back}</p>}
        {preview.type === 'quiz' && <p>{preview.config.questions[index].prompt} · {preview.config.questions[index].options[preview.config.questions[index].answer]} · {preview.config.questions[index].explanation}</p>}
        {preview.type === 'minimax' && <p>{preview.config.scores.join(' · ')}</p>}
        <button className="wf-primary" onClick={()=>save(preview)}>Save activity</button>
      </div> : <button className="wf-link min-h-11" onClick={()=>{
        try {
          const checked = refineActivity(world,item,draft);
          if (checked === world) throw Error();
          show(checked.expedition?.expedition.modules.find(m=>m.key===item.key));
        } catch { report('Check your changes. Use plain text and fill in every required field.'); }
      }}>Preview changes</button>}
      {previous && <button className="wf-link min-h-11" onClick={()=>save(previous.item,true)}>Undo activity edit</button>}
      <p role="status">{message}</p>
    </div>
  </details>;
}
