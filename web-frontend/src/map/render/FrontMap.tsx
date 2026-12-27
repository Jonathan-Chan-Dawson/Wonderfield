import { memo, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Undo2, SlidersHorizontal, X, Plus, Flag, Trash2, Pause, Play } from 'lucide-react';
import type { World } from '../../types';
import type { Front, VillageState } from '../../world/interaction';
import { useWorlds } from '../../hooks/useWorlds';
import { saveVillage } from '../../world/settlement';
import { revision } from '../../world/patch';
import { cue } from '../../audio';
import { type Beacon, projectOrders, suggestedOrders, readOrders } from '../generation/front';
import { Fleet, point } from './Fleet';
import './front.css';

const limit = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
function replace(order: Front, i: number, p: Beacon) {
  const beacons = [...order.beacons];
  beacons[i] = p;
  return { ...order, beacons };
}
export default memo(function FrontMap({
  world,
  state,
  quiet,
  home,
}: {
  world: World;
  state: VillageState;
  quiet: boolean;
  home: () => void;
}) {
  const village = world.chart!.village!;
  const { updateWorld } = useWorlds();
  const plan = useMemo(
    () => readOrders(world.villages?.[village.id]?.front) ?? suggestedOrders(village.seed),
    [village, world.villages],
  );
  const [history, remember] = useState<Front[]>([]);
  const [edit, show] = useState(false);
  const [paused, pause] = useState(false);
  const [draft, setDraft] = useState<Front>();
  const drag = useRef<{ index: number; pointer: number } | null>(null);
  const [selected, select] = useState(0);
  const order = draft ?? plan;
  const { priority, beacons, guard, wing } = order;
  const layout = useMemo(() => projectOrders(village.seed, order), [order, village.seed]);
  function commit(next: Front, undo = false) {
    setDraft(undefined);
    if (!readOrders(next) || JSON.stringify(plan) === JSON.stringify(next)) return;
    remember((h) => (undo ? h.slice(0, -1) : [...h.slice(-19), plan]));
    updateWorld(world.id, (w) => saveVillage(w, village.id, revision(world), { ...state, front: next }));
    cue('turn');
  }
  const [pick, choose] = useState(false);
  function add(p: Beacon) {
    if (beacons.length >= 6) return;
    select(beacons.length);
    commit({ ...order, beacons: [...beacons, p] });
    choose(false);
  }
  function position(e: PointerEvent<SVGSVGElement>) {
    const screen = e.currentTarget.getScreenCTM()!;
    const v = new DOMPoint(e.clientX, e.clientY).matrixTransform(screen.inverse());
    return { x: limit(v.x / 10), y: limit(v.y / 6.4) };
  }
  const index = Math.min(selected, beacons.length - 1);
  const active = beacons[index];
  function number(label: string, n: number, fn: (v: number) => void) {
    return (
      <label>
        {label}
        <input type="range" min="0" max="100" value={n} onChange={(e) => fn(e.target.valueAsNumber)} />
        <output>{n}</output>
      </label>
    );
  }
  return (
    <section
      className="front-map nopan nowheel nodrag"
      aria-label="Warden crossing"
      data-still={paused || quiet}
    >
      <header>
        <div>
          <small>THE CROSSING</small>
          <strong>Warden formation</strong>
        </div>
        <button
          aria-expanded={edit}
          onClick={() => {
            show(!edit);
            choose(false);
          }}
        >
          <SlidersHorizontal />
          Orders
        </button>
        <button
          aria-label="Undo last order"
          disabled={!history.length}
          onClick={() => commit(history[history.length - 1], true)}
        >
          <Undo2 />
        </button>
        {!quiet && (
          <button aria-label={paused ? 'Resume motion' : 'Pause motion'} onClick={() => pause(!paused)}>
            {paused ? <Play /> : <Pause />}
          </button>
        )}
      </header>
      <svg
        className="front-field"
        viewBox="-35 -38 1070 716"
        aria-label="Drag a beacon or use Orders to move it by coordinates"
        data-pick={pick}
        onPointerDown={(e) => {
          const node = (e.target as Element).closest('[data-beacon]');
          if (!node) {
            if (pick) add(position(e));
            return;
          }
          const i = Number(node.getAttribute('data-beacon'));
          select(i);
          drag.current = { index: i, pointer: e.pointerId };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current?.pointer === e.pointerId) setDraft(replace(plan, drag.current.index, position(e)));
        }}
        onPointerCancel={() => {
          drag.current = null;
          setDraft(undefined);
        }}
        onPointerUp={(e) => {
          if (drag.current?.pointer !== e.pointerId) return;
          drag.current = null;
          if (draft) commit(replace(plan, index, position(e)));
        }}
      >
        <Fleet world={world} front={order} {...layout} />
        {beacons.map((p, i) => (
          <g key={i} transform={'translate(' + point(p) + ')'} data-beacon={i} className="wf-beacon">
            <circle r="44" fill="transparent" />
            <path
              d="M0 -17L13 0L0 17L-13 0Z"
              fill="#0c2333"
              stroke={i === index ? '#ffdc94' : '#87e4f9'}
              strokeWidth="2"
            />
            <text y="5" fill="white" textAnchor="middle">
              {i + 1}
            </text>
          </g>
        ))}
        <g className="wf-star-label" pointerEvents="none">
          <text x="260" y="464">
            Home
          </text>
          <text x="770" y="306">
            Far shore
          </text>
        </g>
      </svg>
      <footer>
        <div role="status">
          <b>{priority === 'homes' ? 'Shelter the shores' : 'Escort the crossing'}</b>
          <span>
            {layout.covered} {layout.covered === 1 ? 'street' : 'streets'} sheltered · {layout.crossings}{' '}
            escorted {layout.crossings === 1 ? 'run' : 'runs'} · {layout.landings.filter((p) => p.lit).length}
            /2 signals
          </span>
        </div>
        <button
          disabled={beacons.length >= 6}
          aria-pressed={pick}
          onClick={() => {
            choose(!pick);
            show(false);
          }}
        >
          <Plus />
          {pick ? 'Tap the sky' : 'Beacon'}
        </button>
        <button className="front-home" onClick={home}>
          <Flag />
          Home island
        </button>
      </footer>
      {edit && (
        <div className="wf-orders">
          <div>
            <strong>Orders</strong>
            <button onClick={() => show(false)} aria-label="Close orders">
              <X />
            </button>
          </div>
          <div>
            {(['homes', 'passage'] as const).map((p) => (
              <button key={p} aria-pressed={priority === p} onClick={() => commit({ ...order, priority: p })}>
                {p === 'homes' ? 'Protect shores' : 'Escort route'}
              </button>
            ))}
          </div>
          <p>10,000 guardians in 100 groups. Route near a landing so Nulls can relay signals.</p>
          {number('Guards', guard, (v) => commit({ ...order, guard: v, wing: Math.min(100 - v, wing) }))}
          {number('Wings', wing, (v) => commit({ ...order, wing: v, guard: Math.min(100 - v, guard) }))}
          <p>
            {100 - guard - wing} relay groups · {beacons.length} of 6 beacons
          </p>
          <div>
            {beacons.map((_, i) => (
              <button
                key={i}
                aria-label={'Select beacon ' + (i + 1)}
                aria-pressed={index === i}
                onClick={() => select(i)}
              >
                {i + 1}
              </button>
            ))}
            {beacons.length < 6 && (
              <button aria-label="Add center beacon" onClick={() => add({ x: 50, y: 50 })}>
                <Plus />
              </button>
            )}
          </div>
          {active && (
            <>
              {number('East', active.x, (x) => commit(replace(order, index, { ...active, x })))}
              {number('South', active.y, (y) => commit(replace(order, index, { ...active, y })))}
              <button onClick={() => commit({ ...order, beacons: beacons.filter((_, i) => i !== index) })}>
                <Trash2 />
                Remove beacon {index + 1}
              </button>
            </>
          )}
          <p>
            {layout.distance} spans · {layout.shields} groups at the shores · {layout.escorts} along the route
          </p>
          {layout.landings.map((p) => (
            <p key={p.name}>
              {p.name} ({p.x}, {p.y}) · {p.lit ? 'Connected' : 'Silent'}
            </p>
          ))}
          <button
            onClick={() => {
              commit(suggestedOrders(village.seed));
              select(0);
            }}
          >
            Restore initial route
          </button>
        </div>
      )}
    </section>
  );
});
