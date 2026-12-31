import { nextModule } from '../../utils/world';
import { volcanoExample } from '../../world/volcano';
import { InspectSignal, signalOrigin, orbitZoom, wonderverseZoom } from './SecondSignal';
import { Waymark } from '../ui/Waymark';
import { address, areaCount } from '../generation/atlas';
import FrontMap from './FrontMap';
import { canCommand } from '../generation/front';
import type { VillageState } from '../../world/interaction';
import type { Scene } from '../../world/living/story';
import { useMemo, useState } from 'react';
import { useReactFlow, useStore, ViewportPortal } from '@xyflow/react';
import MapOverlay, { type MapSelection } from '../ui/MapOverlay';
import { FieldKit, MiniAtlas } from '../ui/FieldTools';
import { FieldMission } from '../ui/Eclipse';
import Beacon, { type Draft } from './Beacon';
import MapPanel, { FieldNotes, type Panel } from './MapPanel';

import { House, Map, Orbit, Compass, Telescope } from 'lucide-react';
import type { World, Point } from '../../types';
import { setPreferences, usePreferences } from '../../hooks/usePreferences';
import { project } from '../generation/chart';
import { seedSite, suggestion } from '../../world/seeds';
import { bounds, lake, safeBasin } from '../generation/village';
import { cue } from '../../audio';
import { useWorlds } from '../../hooks/useWorlds';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import './travel.css';

export type MapActions = {
  added: (id: string, point: Point) => void;
  discover: (draft: Draft) => void;
  study: (id: string) => void;
  list: () => void;
  explore: () => void;
};

function WorldGate({ destination }: { destination: World }) {
  return <details>
    <summary>{destination.title}</summary>
    <p>{destination.prompt || destination.expedition?.expedition.objective}</p>
    <p>Use your browser’s Back button to return to this map.</p>
    <Link to={'/world/' + destination.id}>Visit {destination.title}</Link>
  </details>;
}

export function Travel({
  wildSeeds, toggleSeeds,
  terrainMask,
  world,
  area,
  travel,
  map,
  visit,
  anchor,
  actions,
  selected,
  draft,
  change,
  state,
  scene,
}: {
  terrainMask: string;
  wildSeeds: boolean;
  toggleSeeds: () => void;
  world: World;
  area: number;
  map: NonNullable<World['chart']>;
  travel?: (id: number) => void;
  state: VillageState;
  scene: Scene;
  visit: (id: string) => void;
  anchor: string;
  actions: MapActions;
  selected?: MapSelection;
  draft?: Draft;
  change: (v?: Draft) => void;
}) {
  const camera = useReactFlow();
  const count = areaCount(world);
  const current = address(world, area);
  const local = useMemo(
    () => ({ ...world, chart: map, modules: world.modules.filter((m) => (m.area ?? 0) === area) }),
    [world, map, area],
  );
  const [charting, showAreas] = useState(false);
  const { worlds } = useWorlds();
  const other = worlds.filter((w) => w.id !== world.id && w.chart?.tiles?.length);
  const box = useMemo(() => bounds(map), [map]);
  const village = safeBasin(map);
  const basin = useMemo(() => village && lake(village), [village]);
  const w = useStore((s) => s.width),
    h = useStore((s) => s.height);
  const { mapTheme, shadow, quiet: prefersQuiet } = usePreferences();
  const quiet = prefersQuiet || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [previous, setBack] = useState<{area: number; world: string; viewport: ReturnType<typeof camera.getViewport>}>();
  const back = previous?.area === area && previous.world === world.id ? previous.viewport : undefined;
  const [temporaryView, warnView] = useState(false);
  const [labels, setLabels] = useState(false);
  const [panel, setPanel] = useState<Panel | 'satchel' | 'places'>();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const opened = params.has('journal') ? 'journal' : panel;
  function closePanel() {
    if (params.has('journal'))
      setParams(
        (prev) => {
          prev.delete('journal');
          return prev;
        },
        { replace: true },
      );
    setPanel(undefined);
  }
  const width = box.width,
    height = box.height;
  const fit = Math.min((w - 32) / width, Math.max(100, h - 104) / height);
  const far = Math.max(0.05, fit * 0.57);
  // In the far view only the open Places minimap needs live coordinates.
  // Still update immediately when crossing the boundary in either direction.
  const [tx, ty, z] = useStore(
    (s) => s.transform,
    (a, b) => a === b || (opened !== 'places' && a[2] < far && b[2] < far),
  );
  const outer = z < far;
  const command = !draft && outer && !!village && canCommand(scene);
  const close = z > Math.max(0.45, fit * 1.14);
  const cx = box.x + width / 2,
    cy = box.y + height / 2;
  const duration = quiet ? 0 : 520;
  function focus(x: number, y: number, zoom: number) {
    closePanel();
    cue('turn');
    void camera.setCenter(x, y, { zoom: Math.max(wonderverseZoom, Math.min(2.2, zoom)), duration });
  }
  function visitRegion(ids: string[]) {
    const points = map.plots.filter(p => ids.includes(p.id)).map(project);
    if (!points.length) return;
    const xs = points.map(p => p.x), ys = points.map(p => p.y);
    const left = Math.min(...xs), top = Math.min(...ys);
    const dx = Math.max(...xs)-left, dy = Math.max(...ys)-top;
    setBack({area, world: world.id, viewport: camera.getViewport()});
    focus(left+dx/2, top+dy/2-40, Math.min(1.05, (w-42)/(dx+220), Math.max(100,h-230)/(dy+245)));
  }
  function returnView() {
    if (!back) return;
    closePanel();
    void camera.setViewport(back, {duration});
    setBack(undefined);
  }
  function home() {
    const p =
      local.modules.find((m) => m.id === anchor)?.beacon ??
      project(map.plots.find((p) => p.id === anchor) ?? map.plots[0]);
    focus(p.x, p.y - 50, 1.02);
  }
  function shore() {
    if (!basin) return;
    focus(basin.x, basin.y - 38, Math.min(1.75, Math.max(0.52, Math.min(w / 596, h / 490))));
  }
  const controls = {
    onZoomIn: () => {
      closePanel();
      void camera.zoomIn({ duration });
    },
    onZoomOut: () => {
      closePanel();
      void camera.zoomOut({ duration });
    },
    onRecenter: home,
  };
  const island = () => focus(cx, cy, fit);
  const next = nextModule(world);
  const start = (step: 'ask' | 'place') => {
    closePanel();
    change({ ...draft, question: draft?.question ?? '', step });
  };
  const point = draft?.point ?? local.modules.find((m) => m.id === anchor)?.beacon;
  const open = (id: string) => {
    closePanel();
    actions.study(id);
  };
  const centre = (x: number, y: number) => void camera.setCenter(x, y, { zoom: z });
  return (
    <>
      <span hidden data-scale={outer ? 'far' : close ? 'near' : 'land'} className="map-scale" />
      {command && <FrontMap world={world} state={state} quiet={quiet} home={island} />}
      <MapOverlay
        {...controls}
        theme={mapTheme}
        study={outer
          ? { label: 'Return to map', title: 'Current stop', open: home }
          : next
            ? { label: world.modules.some(m => m.completed && m.kind !== 'root') ? 'Continue' : 'Start lesson',
                title: next.title, open: () => open(next.id) }
            : { label: 'Review', title: 'All stops', open: actions.list }}
        onGrow={!area && !world.chart?.rift ? () => {
          closePanel();
          change({ step: 'ask', question: volcanoExample, terrainMode: true });
        } : undefined}
        title={area ? current.name : world.title}
        hideDock={!!draft || opened === 'satchel'}
        placesOpen={opened === 'places'}
        selected={selected}
        onBack={() => navigate('/')}
        onDetails={() => setPanel('details')}
        onSettings={() => setPanel('settings')}
        onJournal={() => setParams({ journal: '1' })}
        onSatchel={() => setPanel('satchel')}
        onPlace={() => start('place')}
        onPlaces={() => {
          showAreas(false);
          setPanel('places');
        }}
        onDiscover={() => {
          closePanel();
          actions.discover({ step: 'ask', question: '' });
        }}
      />
      {opened === 'satchel' ? (
        <FieldKit onClose={closePanel} onPlace={() => start('place')}>
          <FieldMission world={world} />
          <label className="flex items-center gap-2 py-3">
            <input type="checkbox" checked={wildSeeds} onChange={toggleSeeds} />
            Show suggested Wonderseeds
          </label>
          <button className="sd-guide" onClick={() => setPanel('guide')}>Infinity · Field guide</button>
          <FieldNotes world={world} open={open} />
        </FieldKit>
      ) : opened === 'places' ? (
        <MiniAtlas
          terrainMask={shadow === 'off' ? undefined : terrainMask}
          world={local}
          viewport={{ x: tx, y: ty, zoom: z, width: w, height: h }}
          point={point}
          onCenter={centre}
          onList={() => {
            closePanel();
            actions.list();
          }}
          onClose={closePanel}
          onZoomIn={() => void camera.zoomIn({ duration })}
          onZoomOut={() => void camera.zoomOut({ duration })}
          onRecenter={home}
        >
          <div className="map-places">
            <label style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              Visibility · all maps
              <select className="min-h-11 w-full rounded-lg bg-white px-2 text-forest" value={shadow}
                onChange={e => {
                  const value = e.target.value;
                  if (value === 'mist' || value === 'deep' || value === 'off')
                    warnView(!setPreferences({ shadow: value }));
                }}>
                <option value="off">Open · no shadow</option>
                <option value="mist">Guided · soft mist</option>
                <option value="deep">Expedition · deep shadow</option>
              </select>
            </label>
            {temporaryView && <small role="status">Visibility changed for this session only.</small>}
            {count > 1 && (
              <button className="atlas-choose" aria-expanded={charting} onClick={() => showAreas(!charting)}>
                {current.name} · {count} areas {charting ? '⌃' : '⌄'}
              </button>
            )}
            {charting && (
              <div className="atlas-areas">
                <p>Pick a region to travel. A light marks saved discoveries.</p>
                <div style={{ gridTemplateColumns: 'repeat(' + Math.min(6, Math.sqrt(count)) + ',1fr)' }}>
                  {Array.from({ length: count }, (_, i) => {
                    const dest = address(world, i);
                    const saved = world.modules.some((m) => m.discovery && (m.area ?? 0) === i);
                    return (
                      <button
                        key={i}
                        aria-label={'Travel to ' + dest.name + (saved ? ' · saved discoveries' : '')}
                        title={dest.name}
                        aria-current={i === area ? 'location' : undefined}
                        className={saved ? 'has-discovery' : ''}
                        onClick={() => {
                          closePanel();
                          travel?.(i);
                        }}
                      >
                        {i === 0 ? 'Home' : dest.code}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {area > 0 && !charting && (
              <button className="atlas-choose" onClick={() => travel?.(0)}>
                Return to Home
              </button>
            )}
            <div className="map-locations">
              <button onClick={() => setPanel('details')}><Compass />Overview</button>
              {back && <button onClick={returnView}><Map />Return to previous view</button>}
              {basin && (
                <button
                  onClick={() => {
                    closePanel();
                    visit('places');
                  }}
                >
                  <Compass />
                  Village places
                </button>
              )}
              {basin && (
                <button onClick={shore}>
                  <House />
                  Village
                </button>
              )}
              <button onClick={island}>
                <Map />
                Island
              </button>
              <button onClick={() => focus(cx, cy, Math.min(orbitZoom(map, w, h), fit * 0.52))}>
                <Orbit />
                Wider view
              </button>
              <button onClick={() => focus(cx, cy, wonderverseZoom)}>
                <Telescope />
                Wonderverse
              </button>
            </div>
            {basin && (
              <label>
                <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Show
                village names
              </label>
            )}
            {other.length > 0 && (
              <details>
                <summary>Other worlds · {other.length}</summary>
                {other.map((o) => (
                  <WorldGate key={o.id} destination={o} />
                ))}
              </details>
            )}
          </div>
        </MiniAtlas>
      ) : opened ? (
        <div className="nowheel nopan nodrag">
          <MapPanel visitRegion={area ? undefined : visitRegion} returnView={back ? returnView : undefined}
            plant={area || world.modules.length >= 20 ? undefined : id => {
              closePanel();
              const point = seedSite(world,id);
              change({ anchorId:id, point, step: point ? 'ask' : 'place', question:suggestion(world,id)?.question ?? '' });
            }}
            panel={opened} world={world} close={closePanel} open={open} />
        </div>
      ) : null}
      {draft && (
        <div hidden={!!opened}>
          <Beacon
            area={area}
            world={world}
            draft={draft}
            change={change}
            added={(id, point) => actions.added(id, point ?? draft.point!)}
            more={() => {
              change();
              actions.discover(draft);
            }}
          />
        </div>
      )}
      {outer && !draft && !opened && !selected && signalOrigin(world, area) && (
        <InspectSignal world={world} ask={(question) => actions.discover({ step: 'ask', question })} />
      )}
      {outer && !draft && !opened && (count > 1 || other.length > 0) && (
        <div className="map-passages nopan nowheel">
          {count > 1 && (
            <button
              className="min-h-11"
              onClick={() => {
                showAreas(true);
                setPanel('places');
              }}
            >
              Travel · {count} areas
            </button>
          )}
          {other.length > 0 && (
            <details>
              <summary>Saved worlds · {other.length}</summary>
              {other.map((o) => (
                <WorldGate key={o.id} destination={o} />
              ))}
            </details>
          )}
        </div>
      )}
      <ViewportPortal>
        {!!area &&
          !draft &&
          !opened &&
          !outer &&
          map.plots.slice(0, 2).map((site, i) => {
            const destination = i ? (area + 1) % count : area - 1;
            const pos = project(site);
            const sx = tx + pos.x * z,
              sy = ty + pos.y * z;
            if (sx < 65 || sx > w - 65 || sy < 110 || sy > h - (w < 820 ? 196 : 114)) return null;
            return (
              <button
                type="button"
                className="atlas-pass nopan nodrag"
                key={site.id}
                onClick={() => travel?.(destination)}
                style={{ left: pos.x, top: pos.y, transform: 'translate(-50%,-50%) scale(' + 1 / z + ')' }}
              >
                <Compass size={18} />
                {address(world, destination).name}
              </button>
            );
          })}
        {basin &&
          !outer &&
          !draft &&
          (close && z >= 0.64 ? (
            basin.sites.map((s) => (
              <button
                className={'shore-point nopan nodrag' + (labels ? ' labeled' : '')}
                key={s.id}
                aria-label={s.label}
                style={{
                  left: s.x,
                  top: s.y - s.width * 0.38,
                  transform: 'translate(-50%,-50%) scale(' + 1 / z + ')',
                }}
                onClick={() => visit(s.id)}
              >
                <span>{s.label}</span>
              </button>
            ))
          ) : (
            <button
              className="shore-point port nopan nodrag"
              aria-label="Visit lakeside village"
              onClick={shore}
              style={{ left: basin.x, top: basin.y, transform: 'translate(-50%,-50%) scale(' + 1 / z + ')' }}
            >
              <Waymark kind="lakeside" size={31} />
              <span>Lakeside</span>
            </button>
          ))}
      </ViewportPortal>
    </>
  );
}
