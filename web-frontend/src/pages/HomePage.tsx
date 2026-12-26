import { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Brain, Code2, Coffee, Orbit, Waves, Waypoints, Plus } from 'lucide-react';
import { ReactFlow, Background, Controls, Handle, Position, type NodeProps } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useWorlds } from '../hooks/useWorlds';
import { useCreateWorld } from '../hooks/useCreateWorld';
import { getNickname } from '../lowglass/useSurvey';
import { reviewed } from '../services/reviewed';
import { makeWorld } from '../lowglass/studyWorld';
import Button from '../common/Button';
import './home.css';

const topics = [
  { title:'Python', detail:'Study map', icon:Code2, color:'#c7f36b' },
  { title:'Minimax', detail:'Study map', icon:Waypoints, color:'#80dcc2' },
  { title:'Space', detail:'Sample map', icon:Orbit, color:'#ffc27d' },
  { title:'The brain', detail:'Sample map', icon:Brain, color:'#ff9e80' },
  { title:'Lowglass', detail:'Minimax puzzle', icon:Waves, color:'#8fddf2', route:'/lowglass' },
  { title:'Midnight Counter', detail:'CPU simulation', icon:Coffee, color:'#f5cd72', route:'/counter' },
];
const connections = [[0,1],[0,4],[0,3],[0,2],[0,5],[0,6],[2,5],[1,6]].map(([a,b])=>({
  id:a+'-'+b,source:String(a),target:String(b),type:'straight',style:{stroke:'#779c86',strokeWidth:2,strokeDasharray:a?'4 5':undefined},
}));

function Topic({data}:NodeProps) {
  const topic = topics[Number(data.index)-1];
  return <div className={topic ? 'wf-place' : 'wf-start'}>
    <Handle type="target" position={Position.Top} />
    {topic ? <><span style={{background:topic.color}}><topic.icon size={24} /></span>
      <div><b>{topic.title}</b><small>{topic.detail}</small></div></>
      : <><Plus size={28}/><b>New world</b></>}
    <Handle type="source" position={Position.Bottom} />
  </div>;
}
const nodeTypes = { topic:Topic };

export default function HomePage() {
  const [prompt, setPrompt] = useState('');
  const [small, resize] = useState(()=>window.innerWidth<720);
  const { worlds, addWorld } = useWorlds();
  const { create, loading, creationError } = useCreateWorld();
  const navigate = useNavigate();
  const latest = [...worlds].sort((a,b)=>b.lastOpenedAt.localeCompare(a.lastOpenedAt))[0];
  useEffect(()=>{
    const media = matchMedia('(max-width:719px)');
    const update = () => resize(media.matches);
    media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[]);
  const nodes = useMemo(()=>{
    const positions = small
      ? [[0,0],[-103,-230],[103,-230],[103,230],[-103,230],[103,-108],[-103,108]]
      : [[0,0],[-265,-129],[265,-129],[0,175],[-265,136],[265,136],[0,-175]];
    return positions.map(([x,y],index)=>({
      id:String(index),type:'topic',data:{index},position:{x,y},
      ariaLabel:topics[index-1]?.title ?? 'New world',ariaRole:'button' as const,
    }));
  },[small]);
  function start(id:string) {
    if (loading) return;
    const topic = topics[Number(id)-1];
    if (!topic) return navigate('/create',{state:{bytePrompt:prompt}});
    if (topic.route) return navigate(topic.route);
    const previous = worlds.find(w=>w.prompt===topic.title);
    if (previous) return navigate('/world/'+previous.id);
    const sample = reviewed(topic.title,'full');
    if (!sample) return void create(topic.title);
    const world = makeWorld(sample,topic.title);
    addWorld(world);
    navigate('/world/'+world.id);
  }
  return <div className="wf-home">
    <div className="wf-welcome">
      <h1>What do you want to <i>learn?</i></h1>
      <form onSubmit={e=>{e.preventDefault();start('0')}}>
        <input value={prompt} maxLength={600} onChange={e=>setPrompt(e.target.value)} aria-label="Learning topic" placeholder="Try a topic or a question…" />
        <Button type="submit">Create <ArrowRight size={17}/></Button>
      </form>
    </div>
    <div className="wf-context">
      <span>Explore a map or try a simulation</span>
      {latest && <Link to={'/world/'+latest.id}>Resume {latest.title} →</Link>}
    </div>
    {(loading || creationError) && <p role="status">{creationError || 'Opening map…'}</p>}
    <section className="wf-chart" aria-label="Interactive topic map">
      <ReactFlow key={String(small)} nodes={nodes} edges={connections} nodeTypes={nodeTypes}
        nodeOrigin={[.5,.5]} nodesDraggable={false} nodesConnectable={false}
        onNodeClick={(_,node)=>start(node.id)} onKeyDown={e=>{
          if (e.key!=='Enter' && e.key!==' ') return;
          const id=(e.target as HTMLElement).closest<HTMLElement>('.react-flow__node')?.dataset.id;
          if (id) { e.preventDefault(); start(id); }
        }}
        fitView fitViewOptions={{padding:small?.18:.13,maxZoom:1.18}} panOnScroll zoomOnScroll={false}
        minZoom={.45} maxZoom={2} nodeClickDistance={5}>
        <Background color="#547964" gap={28} size={1.2}/>
        <Controls position={small?"top-right":"bottom-right"} showInteractive={false}/>
      </ReactFlow>
      <div className="wf-hint"><img src="/lowglass/surveyor.webp" alt={getNickname()} />Drag or scroll to move</div>
    </section>
  </div>;
}
