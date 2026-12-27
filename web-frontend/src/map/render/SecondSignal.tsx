import { useRef } from 'react';
import { key, project, type Chart } from '../generation/chart';
import type { World, Point } from '../../types';
import { validBeacon } from '../../world/patch';

// One rotation list for the existing broken ring and its answering socket.
export const segments = [0, 27, 64, 91, 113, 174, 204, 230, 278, 318];

export function signalOrigin(world: World, area: number) {
  if (area || world.story?.off || !world.chart) return;
  const rift = world.chart.rift;
  const ids = world.requests ?? [];
  for (let i = ids.length - 1; i >= 0; i--) {
    if (rift && rift.id === ids[i] && world.chart.tiles.some((c) => key(c) === key(rift)))
      return project(rift);
    const stop = world.modules.find((m) => m.id === ids[i] && !m.area && m.discovery);
    if (stop && validBeacon(stop.beacon)) return stop.beacon;
  }
}

// The same SVG transform used by Sky applies to the centre (120,-1089).
// Prefer a plate visible above the coast. Avoid routing through the island.
export function socketFor(map: Chart, source: Point) {
  const cells = map.tiles.map(project);
  return segments
    .map((angle) => {
      const turn = angle + (map.seed % 60);
      const a = (turn * Math.PI) / 180;
      const x = 120 * Math.cos(a) + 1089 * Math.sin(a),
        y = 120 * Math.sin(a) - 1089 * Math.cos(a);
      const clearance = Math.min(...cells.map((p) => Math.hypot(p.x - x, p.y - y)));
      const rank = Math.hypot(x - source.x, y - source.y) + Math.max(0, 300 - clearance) * 8;
      return { x, y, turn, rank };
    })
    .sort((a, b) => a.rank - b.rank)[0];
}

export function SecondSignal({ map, source, id }: { map: Chart; source: Point; id: string }) {
  const socket = socketFor(map, source);
  const dx = socket.x - source.x,
    dy = socket.y - source.y;
  return (
    <g aria-hidden="true" pointerEvents="none" data-signal="warm">
      <defs>
        <radialGradient id={id + '-gold'}>
          <stop stopColor="#ffd880" stopOpacity=".83" />
          <stop offset="1" stopColor="#ff970f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + '-ice'}>
          <stop stopColor="#e1ffff" />
          <stop offset=".2" stopColor="#6ce6ff" stopOpacity=".62" />
          <stop offset="1" stopColor="#36aaff" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={id + '-path'}
          gradientUnits="userSpaceOnUse"
          x1={source.x}
          y1={source.y}
          x2={socket.x}
          y2={socket.y}
        >
          <stop stopColor="#ffcf64" />
          <stop offset="1" stopColor="#86d6ff" />
        </linearGradient>
      </defs>
      <circle cx={source.x} cy={source.y} r={44} fill={'url(#' + id + '-gold)'} opacity=".66" />
      <g className="outer-sky" data-signal="answer">
        <path
          d={
            'M' +
            source.x +
            ' ' +
            source.y +
            'q' +
            (dx * 0.5 - dy * 0.12) +
            ' ' +
            (dy * 0.5 + dx * 0.12) +
            ' ' +
            dx +
            ' ' +
            dy
          }
          fill="none"
          stroke={'url(#' + id + '-path)'}
          strokeWidth="3.6"
          strokeDasharray="1 24"
          opacity=".8"
        />
        <circle cx={source.x} cy={source.y} r={16} fill="#ffe59c" />
        <g transform={'rotate(' + socket.turn + ')'}>
          <use href={'#' + id + '-plate'} opacity=".9" />
          <g transform="translate(120 -1089)">
            <circle r="114" fill={'url(#' + id + '-ice)'} />
            <circle r="22" stroke="#9adeff" strokeWidth="4" fill="#18396d" />
            <circle r="13" fill="#d4faff" />
          </g>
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
