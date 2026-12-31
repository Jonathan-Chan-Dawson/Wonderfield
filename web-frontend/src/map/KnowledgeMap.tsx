import { useEffect, useMemo, useRef, useState } from 'react';
import { Background, BackgroundVariant, Controls, MiniMap, Panel, ReactFlow, ReactFlowProvider, useEdgesState, useNodesState, useReactFlow, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Point, Status, World } from '../types';
import { nextModule, statusOf } from '../utils/world';
import { CurveEdge, HaloNode, LessonNode, ProjectNode, RegionNode, RootNode, SIZE, type HaloData, type OrbData } from './nodes';

const nodeTypes = { root: RootNode, region: RegionNode, lesson: LessonNode, project: ProjectNode, halo: HaloNode };
const edgeTypes = { curve: CurveEdge };

interface Props {
  world: World;
  selectedId: string | null;
  focusId: string | null;
  onSelect: (id: string | null) => void;
  onMove: (id: string, p: Point) => void;
}

function buildGraph(world: World, selectedId: string | null, fresh: Set<string>) {
  const mods = world.modules;
  const nodes: Node[] = [];
  const regions = new Map<string, typeof mods>();
  mods.filter((m) => m.kind !== 'root').forEach((m) => regions.set(m.region, [...(regions.get(m.region) ?? []), m]));

  if (!world.expedition) regions.forEach((group, name) => {
    const cx = group.reduce((s, m) => s + m.position.x, 0) / group.length;
    const cy = group.reduce((s, m) => s + m.position.y, 0) / group.length;
    const r = Math.max(...group.map((m) => Math.hypot(m.position.x - cx, m.position.y - cy))) + 110;
    nodes.push({ id: `halo-${name}`, type: 'halo', position: { x: cx - r, y: cy - r }, data: { r, color: group[0].color, label: name } satisfies HaloData,
      selectable: false, draggable: false, focusable: false, zIndex: -1 });
  });

  mods.forEach((m) => {
    const group = m.kind === 'root' ? mods.filter((x) => x.kind !== 'root') : mods.filter((x) => x.region === m.region);
    const pct = group.length ? Math.round((group.filter((x) => x.completed).length / group.length) * 100) : 0;
    const size = SIZE[m.kind];
    nodes.push({ id: m.id, ariaRole:'button', ariaLabel:m.title, type: m.kind, position: { x: m.position.x - size / 2, y: m.position.y - size / 2 },
      data: { activity: world.expedition?.expedition.modules.find(item=>item.key===m.id)?.type, module: m, status: statusOf(world, m), pct, selected: m.id === selectedId, fresh: fresh.has(m.id) } satisfies OrbData, zIndex: 1 });
  });

  const byId = new Map(mods.map((m) => [m.id, m]));
  const edges: Edge[] = world.edges.map((e) => {
    const t = byId.get(e.target)!, s = byId.get(e.source)!;
    const state = t?.completed ? 'done' : s && statusOf(world, t) === 'current' ? 'active' : 'idle';
    return { id: e.id, source: e.source, target: e.target, type: 'curve', data: { state }, selectable: false };
  });
  return { nodes, edges };
}

function Inner({ world, selectedId, focusId, onSelect, onMove }: Props) {
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const prev = useRef<Map<string, Status> | null>(null);
  // Detect modules that just went from locked to unlocked and burst them once.
  useEffect(() => {
    const cur = new Map(world.modules.map((m) => [m.id, statusOf(world, m)]));
    if (prev.current) {
      const now = world.modules.filter((m) => prev.current!.get(m.id) === 'locked' && cur.get(m.id) !== 'locked').map((m) => m.id);
      if (now.length) { setFresh(new Set(now)); setTimeout(() => setFresh(new Set()), 2600); }
    }
    prev.current = cur;
  }, [world]);
  const graph = useMemo(() => buildGraph(world, selectedId, fresh), [world, selectedId, fresh]);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(graph.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(graph.edges);
  const cameraKey = 'wf:camera:' + world.id;
  const camera = useMemo(() => {
    try { return JSON.parse(sessionStorage.getItem(cameraKey) || 'null') }
    catch { return null }
  }, [cameraKey]);
  const { fitView } = useReactFlow();

  useEffect(() => { setNodes(graph.nodes); setEdges(graph.edges); }, [graph, setNodes, setEdges]);

  useEffect(() => {
    if (!focusId) return;
    const t = setTimeout(() => fitView({ nodes: [{ id: focusId }], duration: 700, maxZoom: 1.1, padding: 1.4 }), 60);
    return () => clearTimeout(t);
  }, [focusId, fitView]);

  // At phone scale framing all decorative halos makes the text unreadable.
  // Start at the next action. The Fit control still shows the entire outline.
  const start = window.innerWidth < 680 && !world.expedition ? nextModule(world) : undefined;
  return (
    <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
      onNodeClick={(_, n) => n.type !== 'halo' && onSelect(n.id)} onPaneClick={() => onSelect(null)}
      onNodeDragStop={(_, n) => n.type !== 'halo' && onMove(n.id, { x: n.position.x + SIZE[n.type as keyof typeof SIZE] / 2, y: n.position.y + SIZE[n.type as keyof typeof SIZE] / 2 })}
      nodesConnectable={false} elementsSelectable panOnScroll zoomOnScroll={false}
      defaultViewport={camera ?? undefined} fitView={!camera}
      onMoveEnd={(_,v)=>{try { sessionStorage.setItem(cameraKey, JSON.stringify(v)) } catch { /* Private browsing */ }}}
      onKeyDown={event=>{
        if (!['Enter',' '].includes(event.key)) return;
        const id=(event.target as HTMLElement).closest<HTMLElement>('.react-flow__node')?.dataset.id;
        if (id && world.modules.some(m=>m.id===id)) { event.preventDefault(); onSelect(id); }
      }} fitViewOptions={start ? { nodes:[{id:start.id}],maxZoom:1,padding:0.6 } : { padding: world.expedition ? (window.innerWidth < 680 ? .36 : .16) : .06 }} minZoom={0.2} maxZoom={1.8} className="map-canvas" proOptions={{ hideAttribution: false }}>
      <Background variant={BackgroundVariant.Dots} gap={36} size={1.5} color="#2D6652" />
      <Controls showInteractive={false} position="bottom-left" fitViewOptions={{ padding: 0.15, duration: 500 }} />
      <MiniMap pannable zoomable className="!hidden md:!block" maskColor="rgba(14,42,33,.72)" nodeColor={(n) => (n.type === 'halo' ? 'transparent' : (n.data as OrbData).module.color)} />
      <Panel position="top-left" className="hidden rounded-2xl border border-forest-600 bg-forest/90 px-4 py-3 text-xs text-sage shadow-xl sm:block">
        <p className="mb-1.5 font-semibold text-ivory">Legend</p>
        <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-lime" /> Completed</p>
        <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-2 border-coral" /> Ready to learn</p>
        <p className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-2 border-dashed border-sage" /> Locked</p>
      </Panel>
    </ReactFlow>
  );
}

const SPARKS = Array.from({ length: 14 }, (_, i) => ({ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, size: 3 + (i % 3) * 2, delay: -(i * 1.3), color: ['#C7F36B', '#FF795D', '#F2C66D', '#A8B9A0'][i % 4] }));

export default function KnowledgeMap(props: Props) {
  return (
    <div className="relative h-full w-full bg-[radial-gradient(circle_at_50%_40%,#21503F_0%,#173D32_50%,#0E2A21_100%)]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {SPARKS.map((p, i) => <span key={i} className="drift absolute rounded-full" style={{ left: p.left, top: p.top, width: p.size, height: p.size, background: p.color, animationDelay: `${p.delay}s` }} />)}
      </div>
      <ReactFlowProvider><Inner {...props} /></ReactFlowProvider>
    </div>
  );
}
