import { useState, lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Compass, Settings2, Telescope, Library, RotateCcw, Search, Plus, Minus, Sparkles, Waypoints, Check, ChevronRight } from 'lucide-react';
import { choose, tune, evaluate, type Survey } from './model';
import { useSurvey } from './useSurvey';
import Island from './Island';
import Sheet from './Sheet';
import './lowglass.css';

const Atlas = lazy(() => import('./Atlas'));
const Challenges = lazy(() => import('./Challenges'));
const FieldDesk = lazy(() => import('./FieldDesk'));
const sheets = { atlas:'Practice atlas', journal: 'Field journal', options: 'Survey settings', tower: 'The second shoreline', tests: 'Keeper trials', desk: 'Explore a question', preview: 'The tide laboratory' };

function lesson(s: Survey) {
  const result = evaluate(s.scores);
  if (!s.pick) return ['Which gate keeps the beacon lit?', 'You need at least 4 lights. Choose a gate. The Keeper always leaves you the lower number.'];
  const n = result[s.pick];
  if (result.winner === 'Either' && s.tied) return ['The tie is in your journal.', 'Both gates guarantee 4. One step higher and West wins.'];
  if (result.winner === 'Either') return ['Two gates, one guarantee.', 'Both leave 4 lights. Choose either gate to record the tie, or raise West once more.'];
  if (n < 4) return ['The beacon went dark.', 'West offers 8, but the Keeper can leave you ' + n + '. Try East. What can you guarantee there?'];
  if (n < result.best) return ['It’s lit. Can you do better?', 'East keeps 4 lights. West can now guarantee ' + result.West + '. Try it.'];
  if (result.winner === 'West') return ['West has the advantage.', 'The Keeper leaves ' + n + ' on West and 4 on East. One change reversed the best move.'];
  return [s.scores[1] === 2 ? 'Four beats eight.' : 'East wins.', 'East guarantees 4. West only guarantees ' + result.West + '. Raise West’s second number until the better gate changes.'];
}

export default function Lowglass() {
  const [params] = useSearchParams();
  const from = params.get('from');
  const { survey: s, discoveries, detour, save, warning } = useSurvey();
  const [panel, open] = useState<keyof typeof sheets | null>(null);
  const [name, setName] = useState(s.nickname);
  const [headline, explanation] = lesson(s);
  const update = (patch: Partial<Survey>) => save({ survey: { ...s, ...patch } });
  const records = [
    [s.solved, 'First light', 'Keep the beacon lit with the original gates.'],
    [s.tied, 'Still water', 'Adjust West until both gates guarantee the same score. Choose either one.'],
    [s.reversed, 'The other shore', 'Make West strictly better, then choose it.'],
  ] as const;
  const count = records.filter(r => r[0]).length;
  const close = () => open(null);
  const result = evaluate(s.scores);
  return <main className={'lg-world' + (s.reducedMotion ? ' no-motion' : '')}>
    <nav className="lg-nav" aria-label="Expedition navigation">
      <Link to="/" className="lg-brand"><Compass strokeWidth={1.4} />Wonderfield</Link>
      <button onClick={() => open('desk')} aria-label="Explore a question"><Search /> <span>Explore</span></button>
      <Link to={from ? '/world/'+encodeURIComponent(from) : '/'} aria-label="Back to map"><Library /> <span>Back to map</span></Link>
      <button onClick={() => open('journal')} aria-label={'Field journal, ' + count + ' of 3'}><BookOpen /><span>Journal</span><b>{count}/3</b></button>
      <button aria-label="Survey settings" onClick={() => { setName(s.nickname); open('options'); }}><Settings2 /></button>
    </nav>
    {warning && <p className="lg-warning" role="alert">{warning}</p>}
    <section className="lg-scene" aria-label="Keeper’s Gate">
      <Island survey={s} select={side => save({ survey: choose(s, side) })} inspect={() => open('tower')} />
      <div className={'lg-location' + (s.lens ? ' inverse' : '')}>
        <small><span /> {s.lens ? 'THE LENS' : 'ISLE 01'} <span /></small>
        <h1>{s.lens ? 'Minimax' : 'Lowglass'}</h1>
        <p>{s.lens ? 'Decision tree' : 'Keeper’s Gate'}</p>
      </div>
      <button className="lg-lens" onClick={() => update({ lens: !s.lens })} aria-pressed={s.lens}>
        <span>{s.lens ? <Compass /> : <Telescope />}</span>{s.lens ? 'Island' : 'The Lens'}
      </button>
    </section>
    <section className="lg-console">
      <div className="lg-brief">
        {!s.quiet && <button className="lg-bot" onClick={() => open('tower')} aria-label={'Inspect ' + s.nickname}>
          <img src="/lowglass/surveyor.webp" alt="" />
        </button>}
        <div className="lg-copy" aria-live="polite" aria-atomic="true">
          <small>{s.quiet ? 'Keeper’s Gate' : s.nickname} <em>✦</em> {s.quiet ? 'Minimax' : 'WF-001'}</small>
          <h2>{headline}</h2><p>{explanation}</p>
        </div>
      </div>
      <div className="lg-tools">
        {s.pick && <div className="lg-tuner">
          <span>West outlet</span>
          <button aria-label="Decrease West outlet" disabled={!s.scores[1]} onClick={() => save({survey:tune(s,s.scores[1]-1)})}><Minus /></button>
          <output>{s.scores[1]}</output>
          <button aria-label="Increase West outlet" disabled={s.scores[1] === 9} onClick={() => save({survey:tune(s,s.scores[1]+1)})}><Plus /></button>
          <button aria-label="Restore West outlet to 2" onClick={() => save({survey:tune(s,2)})}><RotateCcw /></button>
        </div>}
        <button className="lg-action" onClick={() => open('tests')}><Waypoints />Keeper trials <ChevronRight /></button>
      </div>
    </section>
    {panel && <Sheet title={sheets[panel]} close={close}>
      <Suspense fallback={<p>Opening field notes…</p>}>
      {panel === 'options' && <form className="lg-form" onSubmit={e => { e.preventDefault(); if (name.trim()) { update({ nickname:name.trim() }); close(); } }}>
        <label>WF-001 nickname<input value={name} maxLength={32} required onChange={e => setName(e.target.value)} /></label>
        <label><input type="checkbox" checked={s.quiet} onChange={() => update({quiet:!s.quiet})} />Hide companion</label>
        <label><input type="checkbox" checked={s.reducedMotion} onChange={() => update({reducedMotion:!s.reducedMotion})} />Reduce motion</label>
        <p>Reviewed island · Survey {s.seed}. The seed changes practice islands and water glints. Your gate scores stay put.</p>
        <button type="button" className="lg-link" onClick={() => update({ seed:(s.seed+1)%100000000 })}>Change practice seed</button>
        <button className="lg-solid" disabled={!name.trim()}>Done</button>
      </form>}
      {panel === 'tower' && <div className="lg-story">
        <img src="/lowglass/surveyor.webp" alt="" />
        <small>{s.nickname} · WF-001</small>
        <p>The old surveyors built me to remember every coast. Then I drew one that wasn’t there.</p>
        <p>{s.pick ? '“Faulty instrument,” they wrote. But the gold line was the shore they expected. The blue one was the shore they found.' : 'Pick a gate. I’ll show you what they missed.'}</p>
        {s.pick && <div className="lg-gauge">
          <span>Best possible · {Math.max(...s.scores.slice(s.pick === 'West' ? 0 : 2,s.pick === 'West' ? 2 : 4))}</span>
          <i style={{width:(s.pick === 'West' ? Math.max(8,s.scores[1]) : 6)*10+'%'}} />
          <span>Guaranteed · {result[s.pick]}</span><i style={{width:result[s.pick]*10+'%'}} />
        </div>}
        <button className="lg-solid" onClick={close}>Return to the gates</button>
      </div>}
      {panel === 'journal' && <div className="lg-journal">
        <small>Lowglass · {count}/3 discoveries</small>
        {records.map(([done,title,body]) => <div className="lg-row" key={title}>{done ? <Check /> : <Sparkles />}<div><strong>{title}</strong><p>{body}</p></div></div>)}
        <button className="lg-solid" onClick={() => open('atlas')}>Explore practice islands</button>
        <button className="lg-solid" onClick={() => open('tests')}>Keeper trials · {discoveries.length}/4</button>
        <button className="lg-link" onClick={() => open('preview')}>{detour ? 'Open tide laboratory' : 'Preview optional path'}</button>
        <p>Reviewed sample · {s.attempts} gate choices · {warning ? 'Temporary session' : 'Saved on this device'}</p>
      </div>}
      {panel === 'tests' && <Challenges nickname={s.nickname} completed={discoveries} onComplete={id => save({ discoveries: [...new Set([...discoveries,id])] })} />}
      {panel === 'atlas' && <Atlas key={s.seed} seed={s.seed} changeSeed={seed=>update({seed})} />}
      {panel === 'desk' && <FieldDesk onAtlas={() => open('atlas')} survey={s} onPreview={() => open('preview')} />}
      {panel === 'preview' && <div className="lg-form">
        <p>{detour ? 'Try a different rule below. The actual Keeper still minimizes your score.' : 'Optional experiment · What if the Keeper helped you instead? Compare both rules without changing the original island or its three discoveries.'}</p>
        {detour ? <>
          <Tide value={s.scores[1]} />
          <button className="lg-link" onClick={() => { save({detour:false}); open('journal'); }}>Undo path</button>
        </> : <button className="lg-solid" onClick={() => save({ detour:true })}>Add to journal</button>}
        <button className="lg-link" onClick={close}>{detour ? 'Back to island' : 'Cancel'}</button>
      </div>}
      </Suspense>
    </Sheet>}
  </main>;
}

function Tide({ value }: { value:number }) {
  const [west, change] = useState(value);
  const [ally, switchRule] = useState(true);
  const rule = ally ? Math.max : Math.min;
  const a = rule(8,west), b = rule(4,6);
  return <>
    <label>West outlet · {west}<input type="range" min={0} max={9} value={west} onChange={e => change(+e.target.value)} /></label>
    <label><input type="checkbox" checked={ally} onChange={() => switchRule(!ally)} />Helpful Keeper</label>
    <p aria-live="polite">Taking the {ally ? 'higher' : 'lower'} number gives West {a} and East {b}. {a === b ? 'Either gate works.' : (a>b ? 'West' : 'East')+' wins.'}</p>
  </>;
}
