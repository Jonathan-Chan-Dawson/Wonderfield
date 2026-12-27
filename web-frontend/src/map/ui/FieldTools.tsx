import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Mountain, ChevronDown, ChevronUp, List, MapPin, X } from 'lucide-react';
import type { Point, World } from '../../types';
import { contour, project } from '../generation/chart';
import { highlandFeatures } from '../render/reliefGeometry';
import { validBeacon } from '../../world/patch';
import { lake, safeBasin, bounds } from '../generation/village';
import { MapCamera } from './MapOverlay';
import { layout } from './layout';
import { BeaconMenu } from './StudyDock';
import { BeaconGlyph } from './BeaconGlyph';
import { MapIcon } from './MapIcon';
import './fieldTools.css';

type Action = () => void;
type Panel = { onClose: Action; children?: ReactNode };

// These panels share the map with the learner. Do not trap focus or block the canvas.
function usePanel(close: Action) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const before = document.activeElement;
    const node = panel.current!;
    (node.querySelector('textarea') ?? node).focus({ preventScroll: true });
    return () => {
      if (
        before instanceof HTMLElement &&
        before.isConnected &&
        (document.activeElement === document.body || node.contains(document.activeElement))
      ) {
        before.focus({ preventScroll: true });
      }
    };
  }, []);
  useEffect(() => {
    function dismiss(e: KeyboardEvent) {
      if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented || document.querySelector('dialog[open]'))
        return;
      e.preventDefault();
      close();
    }
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [close]);
  return panel;
}

const surface = 'wf-field wf-map-glass nowheel nopan nodrag ';

export function FieldKit({ onPlace, onClose, children }: Panel & { onPlace: Action }) {
  const panel = usePanel(onClose);
  useEffect(() => {
    const node = panel.current;
    const header = node?.parentElement?.querySelector('.wf-map-top');
    if (!node || !header) return;
    // At large text sizes the world title and tool buttons wrap to two rows.
    const fit = () =>
      node.style.setProperty(
        '--wf-header',
        header.getBoundingClientRect().bottom - node.parentElement!.getBoundingClientRect().top + 10 + 'px',
      );
    const observer = new ResizeObserver(fit);
    observer.observe(header);
    fit();
    return () => observer.disconnect();
  }, [panel]);
  return (
    <section className={surface + 'wf-kit'} aria-label="Field Kit" tabIndex={-1} ref={panel}>
      <div className="wf-field-head">
        <h2>Field Kit</h2>
        <button type="button" aria-label="Close Field Kit" onClick={onClose}>
          <X />
        </button>
      </div>
      <h3>
        <BeaconGlyph size={32} />
        Wonder Beacon
      </h3>
      <p>Choose a spot, then preview a discovery before saving it.</p>
      <button type="button" className="wf-field-primary" onClick={onPlace}>
        <MapIcon name="place" />
        Place on map
      </button>
      {children}
    </section>
  );
}

type Placement = { onConfirm: Action; onCancel: Action };

export function PlacementBar({ onConfirm, onCancel }: Placement) {
  const panel = usePanel(onCancel);
  return (
    <section className={surface + 'wf-placing'} aria-label="Position Wonder Beacon" tabIndex={-1} ref={panel}>
      <p>Tap anywhere or use the arrow keys.</p>
      <div className="wf-field-row">
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" onClick={onConfirm} className="wf-field-primary">
          Place here
        </button>
      </div>
    </section>
  );
}

type Composer = Placement & {
  local?: string;
  ideas?: ReactNode;
  example?: () => void;
  question: string;
  onQuestion: (text: string) => void;
  placed: boolean;
  onMove: Action;
  /** Upper edge of the panel in client pixels, for the host to keep the marker visible. */
  onPanelTop?: (top: number) => void;
  busy?: boolean;
  error?: string;
  provider?: string | false;
  onCheck?: Action;
  children?: ReactNode;
};

export function DiscoverHere({
  local,
  example,
  ideas,
  question,
  onQuestion,
  placed,
  onMove,
  onCancel,
  onConfirm,
  busy,
  error,
  provider,
  onCheck,
  onPanelTop,
  children,
}: Composer) {
  const panel = usePanel(onCancel);
  const id = useId();
  const [menu, setMenu] = useState(layout === 'b' && !placed && !question);
  const choosing = menu && !placed && !question;
  useEffect(() => {
    if (layout && !choosing) panel.current?.querySelector('textarea')?.focus({ preventScroll: true });
  }, [choosing, panel]);
  const notify = useRef(onPanelTop);
  useEffect(() => {
    notify.current = onPanelTop;
  }, [onPanelTop]);
  // The visual viewport contracts over a soft keyboard even when the layout viewport does not.
  useEffect(() => {
    const viewport = window.visualViewport;
    const node = panel.current;
    if (!node) return;
    let lastTop: number | undefined;
    const resize = () => {
      const height = viewport?.height ?? innerHeight;
      const bottom = Math.max(0, innerHeight - height - (viewport?.offsetTop ?? 0));
      node.style.setProperty('--wf-keyboard', bottom + 'px');
      node.style.setProperty('--wf-visible', height + 'px');
      const top = node.getBoundingClientRect().top;
      if (top !== lastTop) notify.current?.(top);
      lastTop = top;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => {
      observer.disconnect();
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
    };
  }, [panel, choosing]);
  return (
    <section className={surface + 'wf-beacon-composer'} ref={panel} tabIndex={-1}
      data-layout={layout} aria-label={choosing ? 'Wonder Beacon' : 'Discover here'}>
      {choosing ? <BeaconMenu ask={() => setMenu(false)} place={onMove}
        example={example && (() => { setMenu(false); example(); })} close={onCancel} /> : <>
      <div className="bm-body">
      <label htmlFor={id}>
        <BeaconGlyph />
        {layout && !placed ? 'Wonder Beacon' : 'Discover here'}
      </label>
      <textarea
        id={id}
        rows={2}
        maxLength={600}
        value={question}
        readOnly={busy}
        placeholder="What do you wonder?"
        onChange={(e) => onQuestion(e.currentTarget.value)}
      />
      {example && !question && (
        <button className="bm-example" type="button" onClick={example}>
          {layout ? <><Mountain size={22} /><span>Grow volcanic land<small>Local preview · Optional lesson</small></span><ArrowRight size={18} /></> : 'Try a volcanic extension'}
        </button>
      )}
      {ideas}
      <div className="wf-field-source" role="status">
        {local ??
          (busy
            ? 'Preparing preview…'
            : provider === false
              ? onCheck
                ? 'Live AI unavailable'
                : 'Live AI is off in Settings.'
              : provider
                ? 'Live AI · ' + provider
                : 'Live AI preview')}
        {!local && onCheck && !busy && (provider === false || error) && (
          <button onClick={onCheck} type="button">
            Check again
          </button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {!local && children && (!layout || question || placed) && (
        <details>
          <summary>More options</summary>
          {children}
        </details>
      )}
      </div>
      <div className="wf-field-row">
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
        {placed && (
          <button type="button" disabled={busy} onClick={onMove}>
            Move
          </button>
        )}
        <button
          type="button"
          className="wf-field-primary"
          disabled={busy || (placed && (!question.trim() || (!local && provider === false)))}
          onClick={placed ? onConfirm : onMove}
        >
          {placed ? (local ? 'Preview terrain' : 'Preview lesson') : layout && !question ? 'Place on map' : 'Choose location'}
        </button>
      </div>
      </>}
    </section>
  );
}

type Atlas = Panel & {
  terrainMask?: string;
  world: World;
  viewport: Point & { width: number; height: number; zoom: number };
  onCenter: (x: number, y: number) => void;
  onList: Action;
  onZoomIn: Action;
  onZoomOut: Action;
  onRecenter: Action;
  point?: Point;
};

// A custom Beacon may be beyond the generated coastline. Leave room for its ring.
export function atlasFrame(box: Point & { width: number; height: number }, points: (Point | undefined)[]) {
  let left = box.x,
    top = box.y,
    right = box.x + box.width,
    bottom = box.y + box.height;
  for (const p of points) {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
    left = Math.min(left, p.x);
    top = Math.min(top, p.y);
    right = Math.max(right, p.x);
    bottom = Math.max(bottom, p.y);
  }
  const pad = Math.max(right - left, bottom - top) * 0.045;
  return [left - pad, top - pad, right - left + 2 * pad, bottom - top + 2 * pad];
}

export function MiniAtlas({
  terrainMask,
  world,
  viewport: v,
  point,
  onCenter,
  onClose,
  onList,
  children,
  ...camera
}: Atlas) {
  const panel = usePanel(onClose);
  const [expanded, expand] = useState(true);
  const chart = world.chart;
  const regions = world.expedition?.expedition.plan?.regions;
  const drag = useRef<{ id: number; offset: Point; start: Point; moved: boolean }>();
  const local = (el: HTMLButtonElement, x: number, y: number) => {
    const matrix = el.querySelector('svg')?.getScreenCTM();
    return matrix && new DOMPoint(x, y).matrixTransform(matrix.inverse());
  };
  const land = useMemo(() => {
    if (!chart) return;
    const box = bounds(chart);
    const roads = chart.roads
      .map(
        (road) =>
          'M' +
          road
            .map((tile) => {
              const p = project(tile);
              return p.x + ',' + p.y;
            })
            .join('L'),
      )
      .join('');
    const shore = safeBasin(chart);
    const river = chart.tiles
      .filter((t) => t.river)
      .sort((a, b) => a.r - b.r)
      .map((t) => {
        const { x, y } = project(t);
        return [x + 16 * Math.sin(t.r * 1.22), y].join(',');
      })
      .join(' ');
    const ridge = highlandFeatures({ map: chart, regions })
      .filter((s) => s.art <= 2)
      .map(
        (p) =>
          'M' +
          (p.x - p.width * 0.48) +
          ' ' +
          p.y +
          'l' +
          p.width * 0.46 +
          ' ' +
          -p.height * 0.77 +
          'l' +
          p.width * 0.48 +
          ' ' +
          p.height * 0.77 +
          'Z',
      )
      .join('');
    return { ...box, coast: contour(chart.tiles), roads, river, ridge, basin: shore && lake(shore) };
  }, [chart, regions]);
  const z = Math.max(0.001, v.zoom);
  const targets = new Map(world.modules.map((m) => [m.id, validBeacon(m.beacon) ? m.beacon : undefined]));
  const frame = land && atlasFrame(land, [...targets.values(), point]);
  const unit = frame ? Math.max(frame[2], frame[3]) / 100 : 1;
  return (
    <section ref={panel} tabIndex={-1} className={surface + 'wf-atlas'} aria-label="Places">
      <div className="wf-field-head">
        <button type="button" aria-expanded={expanded} onClick={() => expand(!expanded)}>
          <MapIcon name="places" /> Places {expanded ? <ChevronDown /> : <ChevronUp />}
        </button>
        <output aria-label="Map zoom">{Math.round(z * 100)}%</output>
        <button type="button" aria-label="Close Places" onClick={onClose}>
          <X />
        </button>
      </div>
      {expanded && (
        <>
          {chart && land && frame && (
            <button
              type="button"
              className="wf-atlas-map"
              aria-label="Center map here"
              style={{ touchAction: 'none' }}
              onPointerDown={(e) => {
                const p = local(e.currentTarget, e.clientX, e.clientY);
                if (!p || e.button !== 0 || !e.isPrimary) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                const x = (v.width / 2 - v.x) / z,
                  y = (v.height / 2 - v.y) / z;
                const inside =
                  Math.abs(x - p.x) < v.width / (2 * z) && Math.abs(y - p.y) < v.height / (2 * z);
                drag.current = {
                  id: e.pointerId,
                  offset: inside ? { x: p.x - x, y: p.y - y } : { x: 0, y: 0 },
                  start: { x: e.clientX, y: e.clientY },
                  moved: false,
                };
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (
                  !d ||
                  d.id !== e.pointerId ||
                  Math.hypot(d.start.x - e.clientX, d.start.y - e.clientY) < 3
                )
                  return;
                const p = local(e.currentTarget, e.clientX, e.clientY);
                if (!p) return;
                d.moved = true;
                onCenter(p.x - d.offset.x, p.y - d.offset.y);
              }}
              onPointerCancel={() => {
                drag.current = undefined;
              }}
              onPointerUp={(e) => {
                const d = drag.current;
                if (d?.id !== e.pointerId) return;
                drag.current = undefined;
                const p = local(e.currentTarget, e.clientX, e.clientY);
                if (!d.moved && p) onCenter(p.x, p.y);
              }}
              onClick={(e) => {
                if (e.detail === 0) camera.onRecenter();
              }}
            >
              <svg aria-hidden="true" viewBox={frame.join(' ')}>
                <g mask={terrainMask ? 'url(#' + terrainMask + ')' : undefined}>
                  <path d={land.coast} fill="#45796b" stroke="#9ac7ac" strokeWidth={unit * 0.36} />
                  <path d={land.ridge} fill="#abc1aa" opacity=".66" />
                  {land.river && (
                    <polyline points={land.river} stroke="#6be1ed" strokeWidth={unit * 1.35} fill="none" />
                  )}
                  {land.basin && (
                    <>
                      <path d={land.basin.shape} fill="#155477" stroke="#69dbeb" strokeWidth={unit * 0.48} />
                      <circle cx={land.basin.x} cy={land.basin.y} r={unit * 1.5} fill="#ffb365" />
                    </>
                  )}
                </g>
                <path d={land.roads} strokeWidth={unit * 0.58} stroke="#fcd48b" fill="none" />
                <rect
                  x={-v.x / z}
                  y={-v.y / z}
                  width={v.width / z}
                  height={v.height / z}
                  stroke="#fffbed"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={1.7}
                  fill="#ffffff18"
                />
                {[...targets].map(([id, beacon]) => {
                  const plot = chart.plots.find((p) => p.id === id);
                  const target = beacon ?? (plot && project(plot));
                  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return null;
                  const { x, y } = target;
                  return beacon ? (
                    <path
                      key={id}
                      d="M0 -2.5L2.5 0 0 2.5 -2.5 0Z"
                      transform={`translate(${x} ${y}) scale(${unit})`}
                      fill="#c9f66e"
                      stroke="#123032"
                      strokeWidth=".6"
                    />
                  ) : (
                    <circle
                      key={id}
                      cx={x}
                      cy={y}
                      r={unit * 1.45}
                      stroke="#123032"
                      strokeWidth={unit * 0.55}
                      fill="#ffefbf"
                    />
                  );
                })}
                {point && (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={unit * 3}
                    stroke="#fff"
                    fill="none"
                    strokeWidth={unit}
                  />
                )}
              </svg>
            </button>
          )}
          {point && (
            <p className="wf-atlas-point">
              <MapPin size={15} />
              Selected point · {Math.round(point.x)}, {Math.round(point.y)}
            </p>
          )}
          <div className="wf-field-row">
            <MapCamera {...camera} />
            <button type="button" onClick={onList}>
              <List size={18} />
              List
            </button>
          </div>
          {children}
        </>
      )}
    </section>
  );
}
