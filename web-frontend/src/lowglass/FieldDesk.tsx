import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { requestExpeditionResult, type ExpeditionResult, ExpeditionError, type ExpeditionPath } from '../services/expedition';
import { useWorlds } from '../hooks/useWorlds';
import { evaluate, type Survey } from './model';
import { makeWorld, sourceLabel } from './studyWorld';

function explain(question: string, s: Survey) {
  const r = evaluate(s.scores);
  if (/tie|equal|switch|reverse|threshold/i.test(question))
    return 'West ties East when its second outlet is 4. Any integer from 5 to 9 makes West better. At 9, the Keeper can still take 8.';
  if (/python|code|function/i.test(question))
    return 'max(min(pair) for pair in moves) returns the best guaranteed score, ' + r.best + '. To choose the gate, keep every pair whose minimum equals that score.';
  if (/keeper|gate|west|east|light|minimax|eight|8|four|4|win|best|why/i.test(question))
    return 'You choose first. The Keeper chooses second and minimizes your lights. West guarantees ' + r.West + ', East guarantees 4. ' + r.winner + ' is optimal. A random flood would need a different model.';
  return 'This local guide covers the Keeper, ties and Minimax in Python. Try “When do the gates tie?”';
}

export default function FieldDesk({survey,onPreview,onAtlas}:{survey:Survey;onAtlas:()=>void;onPreview:()=>void}) {
  const [intent, mode] = useState('Discover');
  const [question, edit] = useState('');
  const [path, depth] = useState<ExpeditionPath>('quick');
  const [answer, setAnswer] = useState('');
  const [result, preview] = useState<ExpeditionResult>();
  const [busy, wait] = useState(false);
  const request = useRef<AbortController>();
  const accepted = useRef(false);
  const navigate = useNavigate();
  const { addWorld } = useWorlds();
  useEffect(() => () => request.current?.abort(), []);
  function change(next:string) { edit(next); preview(undefined); setAnswer(''); }
  async function send() {
    if (request.current || !question.trim()) return;
    if (intent === 'Ask') { setAnswer(explain(question,survey)); return; }
    const controller = request.current = new AbortController();
    wait(true); setAnswer('');
    try {
      const proposal = await requestExpeditionResult(question,path,controller.signal);
      if (!controller.signal.aborted) preview(proposal);
    } catch (e) {
      if (!controller.signal.aborted) setAnswer(e instanceof ExpeditionError ? e.message : 'Unable to reach the catalog.');
    } finally {
      request.current = undefined;
      if (!controller.signal.aborted) wait(false);
    }
  }
  return <div className="lg-form">
    <div className="lg-tabs">{['Discover','Ask','Explore'].map(t =>
      <button key={t} disabled={busy} aria-pressed={intent===t} onClick={() => { mode(t); change(t==='Explore' ? 'Minimax in Python' : ''); }}>{t}</button>)}</div>
    {intent === 'Discover' ? <>
      <small>Reviewed experiments</small>
      <Link className="lg-postcard" to="/counter"><strong>Midnight Counter</strong>Can one coffee machine keep three travelers happy?</Link>
      <button className="lg-row text-left" onClick={onAtlas}>Practice atlas · Try three Minimax scenarios</button>
      <button className="lg-row text-left" onClick={onPreview}>What if the Keeper helped you?</button>
      <button className="lg-row text-left" onClick={() => { mode('Ask'); change('When do the gates tie?'); }}>When do the gates tie?</button>
      <Link className="lg-link" to="/create">Make a local sample map</Link>
    </> : <form className="lg-form" onSubmit={e => { e.preventDefault(); void send(); }}>
      <label>{intent==='Ask' ? 'Ask about these gates' : 'Study a topic'}
        <textarea maxLength={600} rows={2} value={question} required disabled={busy} onChange={e=>change(e.target.value)} />
      </label>
      {intent==='Ask' ? <p>Local guide · Lowglass · West {survey.scores[0]}/{survey.scores[1]} · East 4/6</p> :
        <label>Catalog path · Python or Minimax<select disabled={busy} value={path} onChange={e=>{ depth(e.target.value as ExpeditionPath); change(question); }}>
          <option value="quick">Quick</option><option value="full">Full</option>
        </select></label>}
      {!result && <button className="lg-solid" disabled={busy || !question.trim()}>{busy ? 'Requesting path…' : intent==='Ask' ? 'Explain' : 'Preview path'}</button>}
      {answer && <p role="status">{answer}</p>}
      {answer && intent==='Explore' && <button type="button" className="lg-link" onClick={onPreview}>Try the local tide laboratory</button>}
      {result && <>
        <small>{sourceLabel(result.origin)}</small>
        <strong>{result.expedition.title}</strong><p>{result.expedition.objective}</p>
        <ol>{result.expedition.modules.map((m,i)=><li key={m.key}>{i+1}. {m.title}</li>)}</ol>
        <button className="lg-solid" type="button" onClick={() => {
          if (accepted.current) return;
          accepted.current = true;
          const world = makeWorld(result,question); addWorld(world); navigate('/world/'+world.id);
        }}>Save and study</button>
        <button className="lg-link" type="button" onClick={()=>preview(undefined)}>Cancel preview</button>
      </>}
    </form>}
  </div>;
}
