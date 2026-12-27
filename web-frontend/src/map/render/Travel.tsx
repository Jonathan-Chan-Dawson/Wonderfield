import { useMemo, useState } from 'react';
import { useReactFlow, useStore, ViewportPortal } from '@xyflow/react';
import { House, Map, Orbit, Compass, MapPin, ArrowLeft, Check, Plus, Minus, LocateFixed } from 'lucide-react';
import type { World } from '../../types';
import { usePreferences } from '../../hooks/usePreferences';
import { contour, project } from '../generation/chart';
import { bounds, lake, safeBasin } from '../generation/village';
import { cue } from '../../audio';
import { useWorlds } from '../../hooks/useWorlds';
import { Link } from 'react-router-dom';
import './travel.css';

export function Travel({world,visit,overview,toggle}:{world:World;visit:(id:string)=>void;overview:boolean;toggle:(visible:boolean)=>void}) {
  const map=world.chart!, camera=useReactFlow();
  const {worlds}=useWorlds();
  const other = worlds.filter(w=>w.id!==world.id && w.chart?.tiles?.length);
  const box=useMemo(()=>bounds(map),[map]);
  const coast=useMemo(()=>contour(map.tiles),[map]);
  const village=safeBasin(map);
  const basin=useMemo(()=>village && lake(village),[village]);
  const [tx,ty,z]=useStore(s=>s.transform);
  const w=useStore(s=>s.width),h=useStore(s=>s.height);
  const quiet=usePreferences().quiet || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [labels,setLabels]=useState(false);
  const width=box.width, height=box.height;
  const fit=Math.min((w-32)/width, Math.max(100,h-104)/height);
  const outer=z<fit*.57;
  const close=z>Math.max(.45,fit*1.14);
  const cx=box.x+width/2,cy=box.y+height/2;
  const duration=quiet ? 0 : 520;
  function focus(x:number,y:number,zoom:number) {
    cue('turn');
    void camera.setCenter(x,y,{zoom:Math.max(.045,Math.min(2.2,zoom)),duration});
  }
  function home(){const p=project(map.plots[0]);focus(p.x,p.y-50,1.02)}
  function shore() {
    if (!basin) return;
    focus(basin.x,basin.y-38,Math.min(1.75,Math.max(.52,Math.min(w/596,h/490))));
  }
  const rect=[box.x,box.y,width,height].join(' ');
  return <>
    <div className="travel" role="group" aria-label="Map scale" data-scale={outer?'far':close?'near':'land'}>
      {basin && <button onClick={shore} title="Return to the lake"><House/>Village</button>}
      <button aria-pressed={!outer&&!close} onClick={()=>focus(cx,cy,fit)}><Map/>Island</button>
      <button aria-pressed={outer} onClick={()=>focus(cx,cy,fit*.24)}><Orbit/>{outer?'Beyond':'Wider view'}</button>
    </div>
    <div className="travel-tools">
      {basin && <button onClick={()=>visit('places')}><Compass/>Places</button>}
      {basin && close && <button aria-label="Show place names" title="Place names" aria-pressed={labels} onClick={()=>setLabels(!labels)}><MapPin/>{labels&&<Check/>}</button>}
    </div>
    {outer && <div className="travel-atlas">
      <button onClick={()=>focus(cx,cy,fit)}><ArrowLeft/> {world.title}</button>
      {other.length>0 && <details><summary>Other worlds · {other.length}</summary>{other.map(o=><Link key={o.id} to={'/world/'+o.id}>{o.title}</Link>)}</details>}
    </div>}
    <ViewportPortal>
      {basin && !outer && (close ? basin.sites.map(s=>
        <button className={'shore-point nopan nodrag'+(labels?' labeled':'')} key={s.id} aria-label={s.label}
          style={{left:s.x,top:s.y-s.width*.38,transform:'translate(-50%,-50%) scale('+1/z+')'}}
          onClick={()=>visit(s.id)}>
          <span>{s.label}</span>
        </button>) : <button className="shore-point port nopan nodrag" aria-label="Visit lakeside village" onClick={shore}
          style={{left:basin.x,top:basin.y,transform:'translate(-50%,-50%) scale('+1/z+')'}}><House/><span>Lakeside</span></button>)}
    </ViewportPortal>
    {!outer && <div className="travel-inset">
      {overview && <button aria-label="Center map here" className="inset-map" onClick={e=>{
        const svg=e.currentTarget.querySelector('svg')!, inv=svg.getScreenCTM()?.inverse();
        if(!inv || e.detail===0){home();return;}
        const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(inv);
        focus(Math.max(box.x,Math.min(p.x,box.x+width)),Math.max(box.y,Math.min(p.y,box.y+height)),z);
      }}>
        <svg viewBox={rect} width="100%" height="100%">
          <path d={coast} fill="#4a8f79" stroke="#8bb09d" strokeWidth={7}/>
          <path d={map.roads.map(r=>'M'+r.map(t=>[project(t).x,project(t).y]).join('L')).join('')} stroke="#eabc72" strokeWidth={16} fill="none"/>
          {map.plots.map((p,i)=><circle key={p.id} cx={project(p).x} cy={project(p).y} r={35} fill={world.modules[i]?.completed?'#99f7be':'#ffd076'}/>)}
          {basin && <path d={basin.shape} fill="#37cbe0"/>}
          <rect x={-tx/z} y={-ty/z} width={w/z} height={h/z} fill="#bffffe" fillOpacity=".14" stroke="#fff" strokeWidth={15} rx="26"/>
        </svg>
      </button>}
      <button className="inset-toggle" onClick={()=>toggle(!overview)} aria-expanded={overview}>{overview?'Hide minimap':'Minimap'}</button>
    </div>}
    <div className="travel-zoom">
      <button aria-label="Zoom in" onClick={()=>void camera.zoomIn({duration})}><Plus/></button>
      <button aria-label="Zoom out" onClick={()=>void camera.zoomOut({duration})}><Minus/></button>
      <button className="react-flow__controls-fitview" aria-label="Back to first lesson" title="First stop" onClick={home}><LocateFixed/></button>
    </div>
  </>
}
