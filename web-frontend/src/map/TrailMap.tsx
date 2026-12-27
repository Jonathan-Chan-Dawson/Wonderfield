import { activeEffect, clearings } from '../world/events';
import FieldGuide from '../world/FieldGuide';
import { chapter } from '../world/story';
import { useEffect, useMemo, useState } from 'react';
import { Controls, useStore, MiniMap, ViewportPortal, ReactFlow, type NodeProps } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { activities } from '../activities/presentation';
import { Check, BookOpen } from 'lucide-react';
import type { World, Status } from '../types';
import type { ExpeditionModule } from '../services/expedition';
import { statusOf } from '../utils/world';
import { Sparkles } from 'lucide-react';
import Landscape, { biomeAt } from './render/Landscape';
import { Sprite, building, climates, type Asset, type Material } from './art/Sprite';
import { frontierGate, project } from './generation/chart';
import './trail.css';

type StopData = {
  activity: ExpeditionModule['type'];
  title: string;
  status: Status;
  number: number;
  next: boolean;
  guardian: boolean;
  asset: Asset;
  material: Material;
};
function Stop({ data }: NodeProps) {
  const { activity, title, status, number, next } = data as StopData;
  const detail = useStore((s) =>
    s.transform[2] < 0.41 ? ' overview-only' : s.transform[2] < 0.72 ? ' compact-stop' : '',
  );
  const { label, icon: Icon } = activities[activity];
  return (
    <div className={'trail-stop ' + status + (next ? ' next' : '') + detail}>
      <div className="trail-marker">
        <svg viewBox="-86 -160 172 168" width="162" height="158" aria-hidden="true">
          <Sprite
            kind={(data as StopData).asset}
            size={151}
            material={(data as StopData).material}
            lit={status === 'completed'}
          />
          {(data as StopData).guardian && (
            <g transform="translate(-55 1)">
              <Sprite kind="dragon" size={76} />
            </g>
          )}
        </svg>
        <b>
          {status === 'completed' ? (
            <Check size={17} />
          ) : status === 'locked' ? (
            <BookOpen size={15} />
          ) : (
            number
          )}
        </b>
      </div>
      <div className="trail-sign" title={title}>
        <small>
          <Icon size={14} style={{ display: 'inline' }} />{' '}
          {next ? 'Next · ' : status === 'locked' ? 'Practice · ' : ''}
          {label}
        </small>
        <strong>{activity === 'flashcards' ? title.replace(/ Flashcards$/i, '') : title}</strong>
      </div>
    </div>
  );
}

const nodeTypes = { stop: Stop };

export default function TrailMap({
  world,
  onSelect,
  onDiscover,
}: {
  world: World;
  onSelect: (id: string) => void;
  onDiscover: (id: string) => void;
}) {
  const [narrow, setNarrow] = useState(() => window.innerWidth < 820);
  useEffect(() => {
    const query = matchMedia('(max-width:819px)');
    const change = () => setNarrow(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  const [overview, toggle] = useState(() => innerHeight > 680);
  const home =
    climates[biomeAt(world.chart!, world.expedition?.expedition.plan?.regions, world.chart!.plots[0].id)];
  const map = world.chart!;
  const nodes = useMemo(() => {
    const modules = world.expedition!.expedition.modules;
    const current = world.modules.find((item) => statusOf(world, item) === 'current');
    const counts = new Map<string, number>();
    const nodes = modules.map((m, i) => {
      const status = statusOf(world, world.modules.find((item) => item.id === m.key)!);
      const { x, y } = project(map.plots[i]);
      const position = { x: x - 90, y: y - 132 };
      const plan = world.expedition!.expedition.plan;
      const role =
        plan?.landmarks.find((l) => l.id === m.key)?.assetKey ??
        (m.type === 'quiz'
          ? 'tower'
          : m.type === 'minimax'
            ? 'gate'
            : m.type === 'flashcards' || i
              ? 'archive'
              : 'hall');
      const n = counts.get(role) ?? 0;
      counts.set(role, n + 1);
      const asset = building(role, n);
      const region = plan?.regions.find((r) => r.conceptIds.includes(m.key));
      const material =
        (world.expedition!.origin === 'reviewed' && region?.id === 'home' ? undefined : region?.material) ??
        (['marble', 'copper', 'sandstone'] as const)[(map.seed + i) % 3];
      return {
        id: m.key,
        type: 'stop',
        width: 180,
        height: 206,
        position,
        ariaRole: 'button' as const,
        ariaLabel: [
          i + 1,
          activities[m.type].label,
          m.title,
          status === 'current' ? 'ready' : status === 'locked' ? 'practice' : status,
        ].join(' · '),
        data: {
          guardian: m.type === 'quiz' && !world.story?.off && status !== 'completed',
          asset,
          material,
          activity: m.type,
          title: m.title,
          status,
          number: i + 1,
          next: m.key === current?.id,
        },
      };
    });
    return nodes;
  }, [world, map]);
  const key = 'wf:valley:' + world.id + ':' + narrow;
  const camera = useMemo(() => {
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? 'null');
      return v &&
        Number.isFinite(v.x) &&
        Number.isFinite(v.y) &&
        Number.isFinite(v.zoom) &&
        v.zoom >= 0.25 &&
        v.zoom <= 1.8
        ? v
        : null;
    } catch {
      return null;
    }
  }, [key]);
  const { gate } = useMemo(() => clearings(map), [map]);
  const end = map.plots[map.plots.length - 1].id;
  const frontier = useMemo(() => frontierGate(map, end), [map, end]);
  const stage = world.story?.off ? 0 : chapter(world);
  return (
    <div className={'trail painted-trail' + (home.night ? ' night' : '')}>
      <FieldGuide world={world} travel={onSelect} />
      {map.plots.length < 20 && (
        <button className="unwritten" onClick={() => onDiscover(end)}>
          <Sparkles size={18} /> The Unwritten
        </button>
      )}
      {stage === 3 && overview && (
        <span className="field-signal" aria-label="Infinity signal">
          ∞
        </span>
      )}

      <ReactFlow
        key={key}
        nodes={nodes}
        edges={[]}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        minZoom={0.25}
        maxZoom={1.8}
        fitView={!camera}
        defaultViewport={camera ?? undefined}
        fitViewOptions={{
          nodes: nodes.slice(0, 3),
          padding: narrow
            ? { top: '54px', bottom: overview ? '147px' : '73px', left: '16px', right: '16px' }
            : 0.28,
          maxZoom: 1.23,
        }}
        onMoveEnd={(_, v) => {
          try {
            localStorage.setItem(key, JSON.stringify(v));
          } catch {
            /* Storage optional */
          }
        }}
        onNodeClick={(_, node) => onSelect(node.id)}
        onKeyDown={(e) => {
          const id = (e.target as HTMLElement).closest<HTMLElement>('.react-flow__node')?.dataset.id;
          if (id && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onSelect(id);
          }
        }}
      >
        <ViewportPortal>
          <Landscape
            effect={activeEffect(world)}
            event={world.story?.off ? undefined : world.event}
            expedition={world.scenario === 'expedition'}
            regions={world.expedition?.expedition.plan?.regions}
            map={map}
            lit={world.modules.some((m) => m.completed)}
          />
          {frontier && (
            <button
              className="ghost-landmark nodrag nopan"
              aria-label="Expand the frontier"
              onClick={() => onDiscover(end)}
              style={{ left: project(frontier).x - 53, top: project(frontier).y - 83 }}
            >
              <svg width="106" height="96" viewBox="-53 -93 106 96">
                <Sprite kind="ghost" size={99} />
              </svg>
              <span>+ Discover</span>
            </button>
          )}
          {stage >= 2 && gate && (
            <svg
              aria-hidden="true"
              width="1"
              height="1"
              style={{ position: 'absolute', pointerEvents: 'none', overflow: 'visible' }}
            >
              <g
                transform={'translate(' + project(gate).x + ' ' + project(gate).y + ')'}
                className="field-ring"
              >
                {stage === 2 && (
                  <g transform="translate(0 -28)" opacity=".88">
                    <path
                      d="M-42 20V-9l7-13 7 13V0h6v-24h10v-14L0-56l11 18v21h8v-9l7-9 7 9v12h8v34Z"
                      stroke="#a2fff9"
                      strokeWidth="2"
                      fill="#39245e"
                    />
                    <path d="M-35 -5v9m19-21v10M0-31v11m26-2v9" stroke="#fffcb6" strokeWidth="3" />
                  </g>
                )}
                <circle
                  r="52"
                  strokeWidth={4}
                  fill="#492876"
                  fillOpacity=".3"
                  stroke={world.story?.sealed ? '#ee9344' : '#a4f9fc'}
                  strokeDasharray={world.story?.choice === 'Study' ? '4 6' : undefined}
                />
                <g transform="translate(0 31)">
                  <Sprite
                    kind={world.story?.sealed ? 'arch' : 'gate'}
                    size={91}
                    lit={world.story?.choice === 'Stabilize'}
                  />
                </g>
              </g>
            </svg>
          )}
        </ViewportPortal>
        {overview && (
          <MiniMap
            pannable
            zoomable
            position="bottom-left"
            ariaLabel="Map overview"
            style={{ width: narrow ? 100 : 168, height: narrow ? 65 : 94 }}
            maskColor="rgba(23,61,50,.24)"
            maskStrokeColor="#285844"
            maskStrokeWidth={3}
            nodeBorderRadius={88}
            nodeStrokeWidth={3}
            nodeStrokeColor="#275643"
            nodeColor={(node) =>
              node.data.status === 'completed' ? '#58b989' : node.data.next ? '#f98259' : '#f1cb68'
            }
          />
        )}
        <Controls
          showInteractive={false}
          position="bottom-right"
          fitViewOptions={{
            padding: narrow
              ? { top: '54px', bottom: overview ? '147px' : '73px', left: '16px', right: '16px' }
              : 0.28,
            maxZoom: 1.23,
          }}
        />
      </ReactFlow>
      <button className="trail-hint" aria-expanded={overview} onClick={() => toggle(!overview)}>
        {overview ? 'Hide minimap' : 'Show minimap'}
      </button>
    </div>
  );
}
