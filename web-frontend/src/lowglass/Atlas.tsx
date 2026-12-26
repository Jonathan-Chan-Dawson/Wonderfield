import { useMemo, useState } from 'react';
import { evaluate } from './model';
import { chart, settings } from './terrain';

export default function Atlas({ seed, changeSeed }: { seed:number; changeSeed:(n:number)=>void }) {
  const places = useMemo(()=>chart(seed),[seed]);
  const [index, select] = useState(0);
  const [context, through] = useState<number>();
  const [answer, pick] = useState('');
  const place = places[index];
  const theme = context===undefined ? place.theme : settings[context];
  const [a,b,c,d] = place.scores;
  const result = evaluate(place.scores);
  function travel(i:number) {select(i);pick('');through(undefined);}
  return <div className="lg-form">
    <small>Minimax practice · Chart {seed}</small>
    <div className="lg-atlas">
      <svg viewBox="0 0 360 175" aria-hidden>
        <polyline points={places.map(p=>p.x+','+p.y).join(' ')} stroke="#9a702e" strokeWidth="2" strokeDasharray="4 6" fill="none"/>
        {places.map((p,i)=><g key={i} transform={'translate('+p.x+' '+p.y+')'}>
          <polygon points={p.coast} fill="#dbb778" stroke="#fffbde" strokeWidth="7"/>
          <polygon points={p.coast} transform="scale(.88)" fill={i===index?'#1e6757':'#7c9d77'}/>
        </g>)}
      </svg>
      {places.map((p,i)=><button key={i} aria-pressed={i===index} aria-label={'Visit '+p.theme.place}
        style={{left:p.x/3.6+'%',top:p.y/1.75+'%'}} onClick={()=>travel(i)}>{i+1}</button>)}
    </div>
    <label>Explain through<select value={settings.indexOf(theme)} onChange={e=>through(+e.target.value)}>
      {settings.map((t,i)=><option key={t.place} value={i}>{t.place}</option>)}
    </select></label>
    <p>Keep as many {theme.unit} as you can. {theme.opponent} Which route guarantees more, or do they tie?</p>
    <div className="lg-tabs">{(['West','Either','East'] as const).map((side,i)=><button key={side} aria-pressed={answer===side} onClick={()=>pick(side)}>
      {side}<br/>{[a+' / '+b,'Tie',c+' / '+d][i]}
    </button>)}</div>
    {answer && <div role="status"><strong>{answer===result.winner ? 'Correct.' : 'Check both minima.'}</strong>
      <p>West guarantees {result.West}. East guarantees {result.East}. {result.winner==='Either' ? 'Both work.' : result.winner+' wins.'}</p>
      <p className="mt-2">{theme.limit}</p>
    </div>}
    <button className="lg-solid" onClick={()=>travel((index+1)%3)}>Next island</button>
    <button className="lg-link" onClick={()=>changeSeed((seed+1)%100000000)}>Chart a different route</button>
  </div>;
}
