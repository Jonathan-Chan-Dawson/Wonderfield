import { useEffect, useMemo, useState } from 'react';
import { Controls, Handle, Position, ReactFlow, type NodeProps, type EdgeProps } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { BookOpen, Check, Copy, GitFork, Lock, Trophy } from 'lucide-react';
import type { World, Status } from '../types';
import type { ExpeditionModule } from '../services/expedition';
import { statusOf } from '../utils/world';
import './trail.css';

const activities = {
  overview: { label: 'Lesson', icon: BookOpen, color: '#b7ef81' },
  flashcards: { label: 'Flashcards', icon: Copy, color: '#8de1db' },
  quiz: { label: 'Quiz', icon: Trophy, color: '#ffd26a' },
  minimax: { label: 'Practice', icon: GitFork, color: '#ffac92' },
};

type StopData = { activity: ExpeditionModule['type']; title: string; status: Status; number: number };
function Stop({data}: NodeProps) {
  const { activity, title, status, number } = data as StopData;
  const { label, icon: Icon, color } = activities[activity];
  return <div className={'trail-stop ' + status}>
    <Handle type="target" position={Position.Top}/>
    <Handle type="source" position={Position.Bottom}/>
    <div className="trail-marker">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M43 6 Q50 2 57 6 L88 24 Q94 28 94 35 V65 Q94 72 88 76 L57 94 Q50 98 43 94 L12 76 Q6 72 6 65 V35 Q6 28 12 24 Z"
          stroke="#204939" strokeWidth="3" fill={status==='locked'?'#e1e9cf':color}/>
        <path d="M15 46 V36 Q15 32 20 29 L46 14" fill="none" stroke="#fff" strokeOpacity=".7" strokeLinecap="round" strokeWidth="5"/>
      </svg>
      <Icon size={36} strokeWidth={2.2}/>
      <b>{status==='completed'?<Check size={17}/>:status==='locked'?<Lock size={15}/>:number}</b>
    </div>
    <div className="trail-sign"><small>{label}</small><strong>{activity==='flashcards' ? title.replace(/ Flashcards$/i,'') : title}</strong></div>
  </div>;
}

function Road({sourceX:x, sourceY:y, targetX:a, targetY:b}:EdgeProps) {
  const horizontal = Math.abs(x-a)>Math.abs(y-b);
  const d = horizontal ? 'M'+x+' '+y+' C'+(x+a)/2+' '+y+' '+(x+a)/2+' '+b+' '+a+' '+b
    : 'M'+x+' '+y+' C'+x+' '+(y+b)/2+' '+a+' '+(y+b)/2+' '+a+' '+b;
  return <g fill="none" strokeLinecap="round">
    <path d={d} stroke="#bfba86" strokeWidth={23}/>
    <path d={d} stroke="#ffedb9" strokeWidth={19}/>
    <path d={d} stroke="#c3a365" strokeDasharray="3 9" strokeWidth={3}/>
  </g>;
}
const nodeTypes = { stop: Stop };
const edgeTypes = { road: Road };

export default function TrailMap({world,onSelect}:{world:World;onSelect:(id:string)=>void}) {
  const [narrow, setNarrow] = useState(()=>window.innerWidth<820);
  useEffect(()=>{
    const query = matchMedia('(max-width:819px)');
    const change = ()=>setNarrow(query.matches);
    query.addEventListener('change',change);
    return ()=>query.removeEventListener('change',change);
  },[]);
  const {nodes,edges} = useMemo(()=>{
    const modules = world.expedition!.expedition.modules;
    // The road suggests reading order. Only explicit prerequisites can block a stop.
    const nodes = modules.map((m,i)=>{
      const status = statusOf(world,world.modules.find(item=>item.id===m.key)!);
      const position = narrow ? {x:(i%2)*198,y:i*141} : {x:i*215,y:[160,0,130,268][i%4]};
      return { id:m.key, type:'stop', position, ariaRole:'button' as const,
        ariaLabel:[i+1,activities[m.type].label,m.title,status==='current'?'ready':status].join(' · '),
        data:{activity:m.type,title:m.title,status,number:i+1} };
    });
    const edges = nodes.slice(1).map((n,i)=>({id:'road-'+i,source:nodes[i].id,target:n.id,type:'road'}));
    return {nodes,edges};
  },[world,narrow]);
  const key = 'wf:trail:'+world.id+':'+narrow;
  const camera = useMemo(()=>{
    try { return JSON.parse(sessionStorage.getItem(key) ?? 'null'); } catch { return null; }
  },[key]);
  return <div className="trail">
    <ReactFlow key={key} nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
      nodesDraggable={false} nodesConnectable={false} elementsSelectable={false}
      panOnScroll zoomOnScroll={false} minZoom={.55} maxZoom={1.8}
      fitView={!camera} defaultViewport={camera ?? undefined} fitViewOptions={{padding:.14,maxZoom:1.22}}
      onMoveEnd={(_,v)=>{try { sessionStorage.setItem(key,JSON.stringify(v)); } catch { /* Storage optional */ }}}
      onNodeClick={(_,node)=>onSelect(node.id)}
      onKeyDown={e=>{
        const id=(e.target as HTMLElement).closest<HTMLElement>('.react-flow__node')?.dataset.id;
        if (id && (e.key==='Enter'||e.key===' ')) { e.preventDefault(); onSelect(id); }
      }}>
      <Controls showInteractive={false} position="bottom-right" fitViewOptions={{padding:.14,maxZoom:1.22}}/>
    </ReactFlow>
    <span className="trail-hint">Drag or scroll to explore</span>
  </div>;
}
