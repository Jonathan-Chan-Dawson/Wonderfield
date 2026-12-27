import { bounds } from '../generation/village';
import { useRef } from 'react';
import { key, project, type Chart } from '../generation/chart';
import type { World, Point } from '../../types';
import { validBeacon } from '../../world/patch';

// One rotation list for the existing broken ring and its answering socket.
export const segments = [0, 27, 64, 91, 113, 174, 204, 230, 278, 318];

export function signalOrigin(world: World, area: number, activeId?: string) {
  if (area || world.story?.off || !world.chart) return;
  const rift = world.chart.rift;
  const ids = activeId ? [activeId] : (world.requests ?? []);
  for (let i = ids.length - 1; i >= 0; i--) {
    if (rift && rift.id === ids[i] && world.chart.tiles.some((c) => key(c) === key(rift)))
      return project(rift);
    const stop = world.modules.find((m) => m.id === ids[i] && !m.area && m.discovery);
    if (stop && validBeacon(stop.beacon)) return stop.beacon;
  }
}

// Project a circular assembly in its own plane. The camera and the beam
// both use this transform, independent of the terrain mask or screen DPR.
export function orbitFrame(map: Chart) {
  const b = bounds(map);
  const radius = Math.max(b.width / 1.46, b.height) * 1.04;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, sx: (1.46 * radius) / 1096, sy: radius / 1096 };
}
export function orbitZoom(map: Chart, width: number, height: number) {
  const f = orbitFrame(map);
  return Math.min((width - 28) / (2370 * f.sx), Math.max(80, height - 210) / (2380 * f.sy));
}
export function socketFor(map: Chart, source: Point) {
  const frame = orbitFrame(map);
  return segments
    .map((angle) => {
      const turn = angle + (map.seed % 60),
        a = (turn * Math.PI) / 180;
      const x = frame.x + (120 * Math.cos(a) + 1089 * Math.sin(a)) * frame.sx;
      const y = frame.y + (120 * Math.sin(a) - 1089 * Math.cos(a)) * frame.sy;
      // Prefer the source-facing side, clear of the top disclosure.
      const rank =
        Math.hypot(x - source.x, y - source.y) +
        (y < frame.y && Math.abs(x - frame.x) < frame.sx * 505 ? frame.sy * 950 : 0);
      return { x, y, turn, rank };
    })
    .sort((a, b) => a.rank - b.rank)[0];
}
export function SecondSignal({ map, source, id }: { map: Chart; source: Point; id: string }) {
  const socket = socketFor(map, source),
    f = orbitFrame(map);
  const ray = 'M' + source.x + ' ' + source.y + 'L' + socket.x + ' ' + socket.y;
  return (
    <g aria-hidden="true" pointerEvents="none" data-signal="warm">
      <defs>
        <radialGradient id={id + '-gold'}>
          <stop stopColor="#ffefb4" />
          <stop offset=".34" stopColor="#ffad29" stopOpacity=".68" />
          <stop offset="1" stopColor="#ff970f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + '-ice'}>
          <stop stopColor="#f1ffff" />
          <stop offset=".22" stopColor="#75edff" stopOpacity=".8" />
          <stop offset="1" stopColor="#1084ec" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={id + '-path'}
          gradientUnits="userSpaceOnUse"
          x1={source.x}
          y1={source.y}
          x2={socket.x}
          y2={socket.y}
        >
          <stop stopColor="#fff19e" />
          <stop offset=".78" stopColor="#ffbd4c" />
          <stop offset="1" stopColor="#dafaff" />
        </linearGradient>
      </defs>
      <circle cx={source.x} cy={source.y} r="44" fill={'url(#' + id + '-gold)'} opacity=".66" />
      <g className="outer-sky" data-signal="answer">
        <g stroke={'url(#' + id + '-path)'} fill="none">
          <path d={ray} strokeWidth={f.sy * 48} opacity=".13" />
          <path d={ray} strokeWidth={f.sy * 21} opacity=".39" />
          <path d={ray} strokeWidth={f.sy * 10} />
          <path d={ray} stroke="#fff6cf" strokeWidth={f.sy * 4.5} />
        </g>
        <g transform={'translate(' + source.x + ' ' + source.y + ') scale(' + f.sy + ')'}>
          <circle r="92" fill={'url(#' + id + '-gold)'} />
          <circle r="16" fill="#fff6cd" />
        </g>
        <g transform={'translate(' + socket.x + ' ' + socket.y + ') scale(' + f.sy + ')'}>
          <circle r="159" fill={'url(#' + id + '-ice)'} />
          <circle r="27" stroke="#8be9ff" strokeWidth="5" fill="#216b97" />
          <circle r="16" fill="#d4faff" />
        </g>
      </g>
    </g>
  );
}
export function InspectSignal() {
  const panel = useRef<HTMLDetailsElement>(null);
  function close() {
    if (!panel.current) return;
    panel.current.open = false;
    panel.current.querySelector('summary')?.focus();
  }
  return (
    <details
      ref={panel}
      className="second-signal nowheel nopan nodrag"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && panel.current?.open) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <summary>Inspect signal</summary>
      <strong>The Second Signal</strong>
      <p>Your Wonder Beacon glows gold. One socket in the broken ring answers in blue.</p>
      <p>The signal came back twice.</p>
      <button onClick={close}>Later</button>
    </details>
  );
}
