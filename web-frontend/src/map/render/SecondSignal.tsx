import { bounds } from '../generation/village';
import { BeaconIdeas } from '../ui/BeaconIdeas';
import { WonderBeacon } from '../art/WonderBeacon';
import { useRef, useState } from 'react';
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
const echo = 'How could we tell an echo from a second transmitter?';

function Receiver() {
  return (
    <div className="reply-receiver" aria-hidden="true">
      <span />
      <WonderBeacon size={78} variant="abandoned" />
      <svg viewBox="0 0 160 105" fill="none">
        <path d="M33 100Q77 95 55 72T65 37M112 99Q92 95 102 84T109 64" stroke="#798451" strokeWidth="2" />
        <path
          d="M54 68Q33 68 38 54Q48 55 54 68M61 81Q61 66 70 65Q71 77 61 81M52 48Q55 34 44 31Q40 43 52 48M104 84Q101 70 118 72Q112 83 104 84M96 95Q90 90 88 79Q99 83 96 95"
          fill="#93a862"
        />
      </svg>
    </div>
  );
}

export function InspectSignal({ world, ask }: { world: World; ask: (question: string) => void }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const [traced, trace] = useState(false);
  function close() {
    if (!panel.current) return;
    panel.current.open = false;
    trace(false);
    panel.current.querySelector('summary')?.focus();
  }
  function follow(question: string) {
    close();
    ask(question);
  }
  return (
    <details
      ref={panel}
      className="second-signal nowheel nopan nodrag"
      onToggle={(e) => {
        if (!e.currentTarget.open) trace(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && panel.current?.open) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <summary>
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M15 4a8.5 8.5 0 1 1-6 0M5 13c-12 11 26-2 15-4" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <circle cx="12" cy="2" r="1" />
        </svg>
        Inspect signal
      </summary>
      {!traced && (
        <>
          <strong>The Second Signal</strong>
          <p>Your Wonder Beacon glows gold. One socket in the broken ring answers in blue.</p>
          <p>The signal came back twice.</p>
        </>
      )}
      <button className="trace-reply" aria-expanded={traced} onClick={() => trace(!traced)}>
        {traced ? 'Back to signal' : 'Trace reply'}
      </button>
      {traced && (
        <section aria-label="Abandoned Wonder Beacon">
          <Receiver />
          <strong>Abandoned Wonder Beacon</strong>
          <p className="reply-source">Story · Recovered note</p>
          <blockquote>
            <del aria-label="Crossed out I">I</del> We shut down the transmitter. The receiver kept answering.
          </blockquote>
          <details className="ink">
            <summary>Inspect the correction</summary>
            <p>Someone crossed out “I” and wrote “we”.</p>
            <p>
              <b>Infinity</b> “That’s my handwriting. I don’t remember writing this.”
            </p>
          </details>
          <button className="reply-question" onClick={() => follow(echo)}>
            Explore a related question
          </button>
          <button onClick={() => follow('')}>Ask my own</button>
          <BeaconIdeas world={world} kind="abandoned" choose={follow} />
        </section>
      )}
      <button onClick={close}>Later</button>
    </details>
  );
}
