import { signalOrigin } from './render/SecondSignal';
import { areaChart } from './generation/atlas';
import { MapLabel } from './ui/MapOverlay';
import { Instrument, type Draft } from './render/Beacon';
import { landing, ventPoint } from '../world/volcanicPatch';
import { growRift } from './generation/rift';
import { validBeacon } from '../world/patch';
import { Travel, type MapActions } from './render/Travel';
import { bounds, safeBasin, surveyPoint } from './generation/village';
import { parseVillageState } from '../world/living/state';
import { villageScene } from '../world/living/story';
import { activeEffect, clearings } from '../world/events';

import { chapter } from '../world/story';
import { useId, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  useStore,
  useReactFlow,
  ViewportPortal,
  ReactFlow,
  type NodeProps,
  type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { activities } from '../activities/presentation';
import { Check, BookOpen } from 'lucide-react';
import type { World, Status, Point } from '../types';
import type { ExpeditionModule } from '../services/expedition';
import { statusOf } from '../utils/world';

import Landscape, { biomeAt } from './render/Landscape';
import { Sprite, building, climates, type Asset, type Material } from './art/Sprite';
import { project } from './generation/chart';
import './trail.css';

type StopData = {
  activity: ExpeditionModule['type'];
  title: string;
  status: Status;
  number: number;
  next: boolean;
  located: boolean;
  beaconLabel: boolean;
  guardian: boolean;
  route?: string;
  asset: Asset;
  material: Material;
};
function Stop({ data }: NodeProps) {
  const { activity, title, status, number, next, located, route } = data as StopData;
  const zoom = useStore((s) => s.transform[2]);
  const detail = zoom < 0.41 ? ' overview-only' : '';
  return (
    <div
      className={
        'trail-stop ' +
        status +
        (next ? ' next' : '') +
        (located ? ' located' : '') +
        (route ? ' route-start' : '') +
        detail
      }
    >
      <div className="trail-marker">
        <svg viewBox="-86 -160 172 168" width="162" height="158" aria-hidden="true">
          <Sprite
            kind={(data as StopData).asset}
            size={route ? 151 : 122 + ((number * 17) % 29)}
            material={(data as StopData).material}
            lit={status === 'completed'}
          />
          {(data as StopData).guardian && (
            <g transform="translate(-55 1)">
              <Sprite kind="dragon" size={76} />
            </g>
          )}
        </svg>
        <b style={{ scale: Math.min(2, Math.max(0.55, 1.12 / zoom)) }}>
          {status === 'completed' ? (
            <Check size={17} />
          ) : status === 'locked' ? (
            <BookOpen size={15} />
          ) : (
            number
          )}
        </b>
      </div>
      {!(data as StopData).beaconLabel && (
        <div
          className="map-stop-name"
          title={title}
          style={{ transform: 'translateX(-50%) scale(' + 1 / zoom + ')' }}
        >
          <MapLabel kind="stop">
            {route ?? (activity === 'flashcards' ? title.replace(/ Flashcards$/i, '') : title)}
          </MapLabel>
        </div>
      )}
    </div>
  );
}

const nodeTypes = { stop: Stop };

export function rememberedView(id: string, narrow: boolean) {
  try {
    const v = JSON.parse(localStorage.getItem('wf:valley:' + id + ':' + narrow) ?? 'null');
    if (
      v &&
      Number.isFinite(v.x) &&
      Number.isFinite(v.y) &&
      Number.isFinite(v.zoom) &&
      v.zoom >= 0.045 &&
      v.zoom <= 2.2
    )
      return {
        x: v.x as number,
        y: v.y as number,
        zoom: v.zoom as number,
        anchor: typeof v.anchor === 'string' ? v.anchor : undefined,
      };
  } catch {
    /* Saving the camera is optional. */
  }
}

export type MapTarget = { id: string; beacon?: boolean; locate?: boolean; question?: string; point?: Point };

// A navigation request is consumed once. Lesson dialogs and ordinary re-renders
// must never keep snapping the learner back after they pan away.
function Locate({ target, map }: { target: MapTarget; map: NonNullable<World['chart']> }) {
  const camera = useReactFlow();
  const width = useStore((s) => s.width),
    height = useStore((s) => s.height);
  const handled = useRef<MapTarget>();
  useEffect(() => {
    if (!width || !height || handled.current === target) return;
    const stop = map.plots.find((p) => p.id === target.id);
    if (validBeacon(target.point)) {
      handled.current = target;
      void camera.setCenter(target.point.x, target.point.y - 36, { zoom: 1.1 });
      return;
    }
    if (!stop) return;
    const p = project(stop);
    const spot = (target.beacon || (target.locate && width < 820)) && surveyPoint(map, target.id);
    const zoom = spot
      ? Math.min(
          1.16,
          (width - 18) / (Math.abs(spot.x - p.x) + 210),
          (height - 166) / (Math.abs(spot.y - p.y) + 186),
        )
      : Math.min(1.16, width / 298, height / 422);
    const x = spot ? p.x + (spot.x - p.x) * 0.55 : p.x;
    const y = spot ? (spot.y + p.y) / 2 - (spot.y < p.y ? -10 : 38) : p.y - 60;
    handled.current = target;
    void camera.setCenter(x, y, { zoom: Math.max(0.45, zoom) });
  }, [camera, map, target, width, height]);
  return null;
}

// The sheet borrows the camera, so dismissal returns to the exact pan and zoom.
// No lesson, focus or note action can modify the underlying chart.
function FrameSelection({ map, id }: { map: NonNullable<World['chart']>; id: string }) {
  const camera = useReactFlow();
  const width = useStore((s) => s.width),
    height = useStore((s) => s.height);
  useEffect(() => {
    const stop = map.plots.find((p) => p.id === id);
    if (!stop || !width || !height) return;
    const before = camera.getViewport(),
      p = project(stop);
    const spot = surveyPoint(map, id);
    const zoom = Math.max(0.46, Math.min(0.84, width / 452, height / 780));
    const bias = spot ? Math.sign(spot.x - p.x) * Math.min(94, (width * 0.21) / zoom) : 0;
    void camera.setCenter(p.x + bias, p.y + (height * 0.065) / zoom, { zoom });
    return () => {
      void camera.setViewport(before);
    };
  }, [camera, map, id, width, height]);
  return null;
}

export default function TrailMap({
  world,
  area = 0,
  travel,
  anchor,
  onSelect,
  onSite,
  target,
  previewTools,
  actions,
}: {
  actions?: MapActions;
  area?: number;
  travel?: (id: number) => void;
  target?: MapTarget;
  previewTools?: ReactNode;
  world: World;
  anchor?: string;
  onSite: (id: string) => void;
  onSelect: (id: string) => void;
  onDiscover?: (id: string) => void;
}) {
  const [narrow, setNarrow] = useState(() => window.innerWidth < 820);
  useEffect(() => {
    const query = matchMedia('(max-width:819px)');
    const change = () => setNarrow(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  const surface = useRef<HTMLDivElement>(null);
  const settle = useRef<number>();
  useEffect(() => () => window.clearTimeout(settle.current), []);
  // An interrupted zoom can report its end after the next zoom starts.
  // Keep the layer until the last actual camera update has settled.
  const moving = () => {
    surface.current?.toggleAttribute('data-moving', true);
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => surface.current?.removeAttribute('data-moving'), 180);
  };
  const flow = useRef<Pick<ReactFlowInstance, 'screenToFlowPosition'>>();
  const [draft, change] = useState<Draft>();
  const placing = draft?.step === 'place';
  const placeAt = (e: { clientX: number; clientY: number }) => {
    if (!placing || !flow.current) return;
    const point = flow.current.screenToFlowPosition({ x: e.clientX, y: e.clientY });
    change({ ...draft, point, step: 'ask', moving: false });
  };
  useEffect(() => {
    if (target?.beacon)
      change({ question: target.question ?? '', step: target.point ? 'ask' : 'place', point: target.point });
  }, [target]);
  const [inspected, inspect] = useState<string>();
  useEffect(() => {
    inspect(undefined);
  }, [target, narrow]);
  const home =
    climates[biomeAt(world.chart!, world.expedition?.expedition.plan?.regions, world.chart!.plots[0].id)];
  const map = useMemo(() => {
    const p = draft?.rift;
    if (!area && p?.change.kind === 'volcano') {
      const site = landing(world, p.change.point);
      if (site)
        return growRift(world.chart!, site, {
          ...site.cell,
          id: p.requestId,
          anchorId: p.anchorId,
          lesson: p.change.lesson,
          question: p.change.question,
        });
    }
    return areaChart(world, area);
  }, [world, area, draft?.rift]);
  const basin = safeBasin(map);
  const state = useMemo(
    () => parseVillageState(basin && world.villages?.[basin.id]),
    [basin, world.villages],
  );
  const scene = villageScene(state, !world.story?.off);
  const completed = useMemo(
    () => world.modules.filter((m) => m.completed || m.discovery).map((m) => m.id),
    [world.modules],
  );
  const terrainMask = useId().replace(/:/g, '') + '-terrain';
  const box = useMemo(() => bounds(map), [map]);
  const nodes = useMemo(() => {
    const modules = world.expedition!.expedition.modules;
    const current = world.modules.find((item) => statusOf(world, item) === 'current');
    const counts = new Map<string, number>();
    const nodes = modules.flatMap((m, i) => {
      const plot = map.plots.find((p) => p.id === m.key);
      if (!plot || area || map.rift?.id === m.key) return [];
      const status = statusOf(world, world.modules.find((item) => item.id === m.key)!);
      const { x, y } = project(plot);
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
          route: !inspected && !target && region?.id === 'route-' + i && i < 3 ? region.title : undefined,
          guardian: m.type === 'quiz' && !world.story?.off && status !== 'completed',
          asset,
          material,
          activity: m.type,
          title: m.title,
          status,
          number: i + 1,
          next: m.key === (previewTools ? anchor : current?.id),
          located: m.key === (inspected ?? anchor),
          beaconLabel: !!target?.point && target.id === m.key && !inspected,
        },
      };
    });
    return nodes;
  }, [world, map, anchor, previewTools, inspected, target, area]);
  const viewId = area ? world.id + '@' + area : world.id;
  const key = 'wf:valley:' + viewId + ':' + narrow;
  const camera = useMemo(
    () => (previewTools ? undefined : rememberedView(viewId, narrow)),
    [viewId, narrow, previewTools],
  );
  // The pan limit needs room for half a screen beyond a coastal lesson. Otherwise
  // React Flow clamps a correctly centered camera when it is restored on desktop.
  const padX = Math.max(150, Math.min(650, innerWidth * 0.44 - 235));
  const padY = Math.max(150, Math.min(480, innerHeight * 0.44 - 220));
  const { gate } = useMemo(() => clearings(map), [map]);
  const origin = world.modules.find((m) => m.id === anchor) ?? world.modules[0];
  const beacons = world.modules.filter((m) => validBeacon(m.beacon) && (m.area ?? 0) === area);
  // Only the selected instrument (otherwise the latest saved one) projects.
  const activeId =
    beacons.find((m) => m.id === (inspected ?? target?.id))?.id ??
    (world.requests ?? [])
      .slice()
      .reverse()
      .find((id) => id === map.rift?.id || beacons.some((m) => m.id === id));
  const index = world.modules.findIndex((m) => m.id === inspected);
  const selected = world.modules[index];
  const signal = useMemo(() => signalOrigin(world, area, activeId), [world, area, activeId]);
  const choose = (id: string) => {
    if (previewTools || area || !narrow) onSelect(id);
    else inspect(id);
  };
  const stage = area || world.story?.off ? 0 : chapter(world);
  return (
    <div
      ref={surface}
      className={'trail painted-trail' + (home.night ? ' night' : '')}
      data-inspect={!!selected}
      data-placing={placing}
    >
      {stage === 3 && !narrow && (
        <span className="field-signal" aria-label="Infinity signal">
          ∞
        </span>
      )}

      <ReactFlow
        key={key}
        nodes={nodes}
        onInit={(instance) => {
          flow.current = instance;
        }}
        edges={[]}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        minZoom={0.045}
        maxZoom={2.2}
        translateExtent={[
          [
            Math.min(box.x - padX, ...beacons.map((m) => m.beacon!.x - innerWidth * 0.52)),
            Math.min(box.y - padY, ...beacons.map((m) => m.beacon!.y - innerHeight * 0.58)),
          ],
          [
            Math.max(box.x + box.width + padX, ...beacons.map((m) => m.beacon!.x + innerWidth * 0.52)),
            Math.max(box.y + box.height + padY, ...beacons.map((m) => m.beacon!.y + innerHeight * 0.52)),
          ],
        ]}
        fitView={!area && !camera && !previewTools && !target}
        defaultViewport={
          camera ?? (area ? { x: innerWidth / 2, y: innerHeight / 2, zoom: narrow ? 0.64 : 0.82 } : undefined)
        }
        fitViewOptions={{
          nodes: nodes.slice(0, 3),
          padding: narrow
            ? {
                top: '90px',
                bottom: '165px',
                left: '22px',
                right: '22px',
              }
            : 0.28,
          maxZoom: nodes[0]?.data.route ? 0.93 : 1.23,
        }}
        onMove={moving}
        onMoveEnd={(_, v) => {
          if (previewTools || selected || draft?.rift) return;
          try {
            localStorage.setItem(key, JSON.stringify({ ...v, anchor: origin.id }));
          } catch {
            /* Storage optional */
          }
        }}
        onNodeClick={(e, node) => (placing ? placeAt(e) : choose(node.id))}
        onPaneClick={(e) => (placing ? placeAt(e) : inspect(undefined))}
        onKeyDown={(e) => {
          const id = (e.target as HTMLElement).closest<HTMLElement>('.react-flow__node')?.dataset.id;
          if (id && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            choose(id);
          }
        }}
      >
        {target && <Locate target={target} map={map} />}
        {selected && <FrameSelection map={map} id={selected.id} />}
        <ViewportPortal>
          <Landscape
            terrainMask={terrainMask}
            signal={draft || previewTools ? undefined : signal}
            state={state}
            scene={scene}
            effect={area ? undefined : activeEffect(world)}
            event={area || world.story?.off ? undefined : world.event}
            expedition={world.scenario === 'expedition'}
            regions={world.expedition?.expedition.plan?.regions}
            map={map}
            lit={completed.length > 0}
            lore={!world.story?.off}
            moved={world.story?.finds?.includes('refuge')}
          />
          {!previewTools &&
            beacons.map((m) => (
              <Instrument
                variant={!draft && activeId === m.id ? 'active' : 'idle'}
                key={m.id}
                point={m.beacon!}
                name={m.title}
                label={!draft && !selected && target?.id === m.id}
                open={() => choose(m.id)}
              />
            ))}
          {draft?.step === 'ask' && draft.point && (
            <Instrument name="" point={draft.rift && map.rift ? ventPoint(project(map.rift)) : draft.point} />
          )}
          {!draft && map.rift && !map.rift.lesson && (
            <Instrument
              variant={activeId === map.rift.id ? 'active' : 'idle'}
              name="Volcanic Rift"
              point={ventPoint(project(map.rift))}
            />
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
        {previewTools ??
          (actions && (
            <Travel
              terrainMask={terrainMask}
              scene={scene}
              state={state}
              world={world}
              anchor={origin.id}
              actions={actions}
              area={area}
              travel={travel}
              map={map}
              draft={draft}
              change={(value) => {
                inspect(undefined);
                change(value);
              }}
              selected={
                selected && {
                  id: selected.id,
                  number: index + 1,
                  title: selected.title,
                  type: activities[world.expedition!.expedition.modules[index].type].label,
                  saved: !!selected.discovery,
                  onOpen: () => onSelect(selected.id),
                  onClose: () => inspect(undefined),
                  onPlace:
                    world.modules.length < 20
                      ? () => {
                          inspect(undefined);
                          change({ step: 'place', question: '' });
                        }
                      : undefined,
                }
              }
              visit={onSite}
            />
          ))}
      </ReactFlow>
    </div>
  );
}
