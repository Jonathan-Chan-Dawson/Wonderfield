import { nextModule } from '../../utils/world';
import { layout } from '../ui/layout';
import { InspectSignal, signalOrigin, orbitZoom } from './SecondSignal';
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
import Beacon, { type Draft } from './Beacon';
import MapPanel, { FieldNotes, type Panel } from './MapPanel';

import { House, Map, Orbit, Compass } from 'lucide-react';
import type { World, Point } from '../../types';
import { usePreferences } from '../../hooks/usePreferences';
import { project } from '../generation/chart';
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

export function Travel({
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
  const { shadow, quiet: prefersQuiet } = usePreferences();
  const quiet = prefersQuiet || matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    void camera.setCenter(x, y, { zoom: Math.max(0.045, Math.min(2.2, zoom)), duration });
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
  const next = layout && nextModule(world);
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
        study={layout ? outer
          ? { label: 'Return', title: 'Back to stop', open: home }
          : next
            ? { label: world.modules.some(m => m.completed && m.kind !== 'root') ? 'Continue' : 'Start lesson',
                title: next.title, open: () => open(next.id) }
            : { label: 'Review', title: 'All stops', open: actions.list }
          : undefined}
        title={area ? current.name : world.title}
        mode={draft?.step === 'place' ? 'place' : 'explore'}
        hideDock={!!draft || opened === 'satchel'}
        placesOpen={opened === 'places'}
        selected={selected}
        onBack={() => navigate('/')}
        onDetails={() => setPanel('details')}
        onSettings={() => setPanel('settings')}
        onGuide={() => setPanel('guide')}
        onJournal={() => setParams({ journal: '1' })}
        onSatchel={() => setPanel('satchel')}
        onPlace={() => start('place')}
        onExplore={() => {
          actions.explore();
          island();
        }}
        onPlaces={() => {
          showAreas(false);
          setPanel('places');
        }}
        onDiscover={() => {
          if (layout) return start('ask');
          closePanel();
          actions.discover({ step: 'ask', question: '' });
        }}
      />
      {opened === 'satchel' ? (
        <FieldKit onClose={closePanel} onPlace={() => start('place')}>
          {layout && <button className="sd-guide" onClick={() => setPanel('guide')}>Infinity · Field guide</button>}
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
                  <Link key={o.id} to={'/world/' + o.id}>
                    {o.title}
                  </Link>
                ))}
              </details>
            )}
          </div>
        </MiniAtlas>
      ) : opened ? (
        <div className="nowheel nopan nodrag">
          <MapPanel panel={opened} world={world} close={closePanel} open={open} />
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
                <Link key={o.id} to={'/world/' + o.id}>
                  {o.title}
                </Link>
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
