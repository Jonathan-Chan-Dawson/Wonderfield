import { useEffect, useRef, useState } from 'react';
import { useWorlds } from '../hooks/useWorlds';
import { familyLabel } from '../activities/presentation';
import { refineActivity } from '../activities/refine';
import { instruments, requestExpeditionResult, type ExpeditionModule, type Instrument } from '../services/expedition';
import { usePreferences } from '../hooks/usePreferences';
import SurveyPreview from '../world/SurveyPreview';
import type { World } from '../types';

export function RefineActivity({world, item}: {world: World; item: ExpeditionModule}) {
  const {commitWorld} = useWorlds();
  const [previous, remember] = useState<{item:ExpeditionModule; edited:boolean; regenerated:boolean}>();
  const [message, report] = useState('');
  const [preview, show] = useState<ExpeditionModule>();
  const [index, pick] = useState(0);
  const [draft, change] = useState(item);
  const {liveAI} = usePreferences();
  const [instruction, setInstruction] = useState('');
  const [busy, wait] = useState(false);
  const [generated, propose] = useState<ExpeditionModule>();
  const pending = useRef<AbortController>();
  useEffect(()=>()=>pending.current?.abort(),[liveAI]);
  async function regenerate() {
    const course = world.expedition?.expedition;
    if (!course || !liveAI || pending.current || item.type === 'minimax') return;
    const controller = new AbortController();
    pending.current = controller;
    wait(true);
    report('');
    propose(undefined);
    show(undefined);
    try {
      const result = await requestExpeditionResult(instruction.trim() || 'Teach this same topic with fresh examples.',
        'quick',controller.signal,undefined,{activity:item.type, level:course.difficulty,
          context:course.title + ' / ' + item.title});
      if (controller.signal.aborted) return;
      const [m] = result.expedition.modules;
      if (result.origin !== 'provider' || result.expedition.plan || result.expedition.modules.length !== 1 ||
          m.type !== item.type) throw Error('This response does not match the activity.');
      const next = {...m, key:item.key, title:item.title};
      if (next.type === 'overview' && item.type === 'overview' && item.config.lab) next.config.lab = item.config.lab;
      if (refineActivity(world,item,next) === world) throw Error('This activity has changed. Reopen it first.');
      propose(next);
    } catch(err) {
      if (!controller.signal.aborted) report(err instanceof Error ? err.message : 'No changes made.');
    } finally {pending.current = undefined; wait(false);}
  }
  const config = draft.config;
  const rows = 'sections' in config ? config.sections : 'questions' in config ? config.questions :
    'cards' in config ? config.cards : [];
  function field(label: string, value: string, update:(value:string)=>void) {
    return <label className="grid gap-1">{label}
      <textarea className="wf-input" aria-label={label} maxLength={600} value={value} onChange={e=>update(e.target.value)}/>
    </label>;
  }
  function edit(fn: (copy: ExpeditionModule)=>void) {
    pending.current?.abort();
    propose(undefined);
    const copy = structuredClone(draft);
    fn(copy);
    change(copy);
    show(undefined);
    report('');
  }
  function save(next: ExpeditionModule, undo = false) {
    pending.current?.abort();
    const original = world.modules.find(m=>m.id===item.key);
    const problem = commitWorld(world.id,w => refineActivity(w,item,next,undo ? previous?.edited : true,
      undo ? previous?.regenerated : next === generated || original?.regenerated));
    if (problem) { report(problem); return; }
    remember(undo ? undefined : {item, edited: !!original?.edited, regenerated:!!original?.regenerated});
    change(next);
    pick(0);
    propose(undefined);
    show(undefined);
    report(undo ? 'Previous activity restored.' : 'Saved. Your first result and notes are unchanged.');
  }
  return <details className="mt-4 rounded-xl border p-3 text-sm">
    <summary className="cursor-pointer font-semibold">Refine activity · {familyLabel(item)}</summary>
    <div className="grid gap-3 mt-3">
      {liveAI && item.type !== 'minimax' && <details>
        <summary className="cursor-pointer py-2">Regenerate with AI</summary>
        <p>Send the titles “{world.title} / {item.title}”, level and the instruction below. Uses provider credits. Review before replacing this activity.</p>
        <textarea aria-label="Regeneration instruction" className="wf-input" maxLength={600} disabled={busy}
          placeholder="Teach this same topic with fresh examples." value={instruction}
          onChange={e=>{setInstruction(e.target.value);propose(undefined);}}/>
        {busy ? <button onClick={()=>pending.current?.abort()}>Cancel request</button> :
          <button className="wf-link min-h-11" onClick={regenerate}>Generate replacement</button>}
        {generated && world.expedition && <div className="p-3 border rounded-xl">
          <b>AI preview · {generated.title}</b>
          <SurveyPreview activity={{...world.expedition.expedition,plan:undefined,connections:[],modules:[generated]}}/>
          <button className="wf-primary" onClick={()=>save(generated)}>Replace this activity</button>
          <button className="wf-link p-2" onClick={()=>propose(undefined)}>Discard</button>
        </div>}
      </details>}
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
        {field('Example',config.cards[index].explanation ?? '',v=>edit(m=>{
          if(m.type==='flashcards')m.config.cards[index].explanation=v.trim() ? v : undefined;
        }))}
      </>}
      {'questions' in config && <>
        {field('Question',config.questions[index].prompt,v=>edit(m=>{if(m.type==='quiz')m.config.questions[index].prompt=v;}))}
        {config.questions[index].options.map((choice,i)=><div key={i}>{field('Choice '+(i+1),choice,
          v=>edit(m=>{if(m.type==='quiz')m.config.questions[index].options[i]=v;}))}</div>)}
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
        {preview.type === 'flashcards' && <p>{preview.config.cards[index].front} → {preview.config.cards[index].back} · {preview.config.cards[index].explanation}</p>}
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
