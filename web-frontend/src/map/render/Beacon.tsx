import { useEffect, useRef, useState, useMemo } from 'react';
import { useReactFlow, useStore, ViewportPortal } from '@xyflow/react';
import { MapLabel } from '../ui/MapOverlay';
import { PlacementBar, DiscoverHere } from '../ui/FieldTools';
import { useWorlds } from '../../hooks/useWorlds';
import { providerAvailable, requestExpeditionResult } from '../../services/expedition';
import { applyPatch, revision, validBeacon, type Patch } from '../../world/patch';
import SurveyPreview from '../../world/SurveyPreview';
import Button from '../../common/Button';
import Sheet from '../../study/Sheet';
import { readGuide } from '../../services/guide';
import { usePreferences } from '../../hooks/usePreferences';
import { uid } from '../../utils/format';
import type { Point, World } from '../../types';
import { project } from '../generation/chart';
import lantern from '../art/wonder-beacon.png';

export type Draft = { step: 'place' | 'ask'; question: string; point?: Point; moving?: boolean };
type Props = {
  area: number;
  world: World;
  draft: Draft;
  change: (draft?: Draft) => void;
  added: (id: string) => void;
  more: () => void;
};

/** The geographic anchor is local bookkeeping only. Never send nearby lesson
 * names, answers, notes or map coordinates to a free-question request. */
function closest(w: World, point: Point) {
  const distance = (p: Point) => Math.hypot(p.x - point.x, p.y - point.y);
  return w.chart!.plots.reduce((a, b) => (distance(project(a)) <= distance(project(b)) ? a : b)).id;
}

export function Lantern({
  point,
  name,
  open,
  label,
}: {
  point: Point;
  name: string;
  open?: () => void;
  label?: boolean;
}) {
  const z = useStore((s) => s.transform[2]);
  const size = Math.max(23, Math.min(88, z * 50));
  const style = { left: point.x, top: point.y, transform: 'translate(-50%,-100%) scale(' + 1 / z + ')' };
  const art = <img alt="" src={lantern} width={size} height={size} draggable={false} />;
  if (!open)
    return (
      <span aria-hidden="true" className="survey-instrument ghost" style={style}>
        {art}
      </span>
    );
  if (z < 0.18) return null;
  return (
    <button
      type="button"
      className="survey-instrument nopan nodrag"
      style={style}
      aria-label={'Open saved Beacon · ' + name}
      onClick={open}
    >
      {art}
      {label && z >= 0.45 && <MapLabel kind="beacon">{name}</MapLabel>}
    </button>
  );
}

export default function Beacon({ area, world, draft, change, added, more }: Props) {
  const { liveAI } = usePreferences();
  const { updateWorld } = useWorlds();
  const [tx, ty, z] = useStore((s) => s.transform);
  const w = useStore((s) => s.width),
    h = useStore((s) => s.height);
  const camera = useReactFlow();
  const { step, question, point } = draft;
  const centre = { x: (w / 2 - tx) / z, y: (h / 2 - ty) / z };
  const [provider, ready] = useState<string | false>();
  const [check, recheck] = useState(0);
  const [error, fail] = useState('');
  const [busy, wait] = useState(false);
  const [proposal, preview] = useState<Patch>();
  const [practice, togglePractice] = useState(false);
  const flight = useRef<AbortController>();
  useEffect(() => {
    if (step !== 'ask' || !liveAI) return;
    const health = new AbortController();
    const timer = setTimeout(() => health.abort(), 5000);
    void providerAvailable(health.signal).then((value) => {
      clearTimeout(timer);
      ready(value);
    });
    return () => {
      clearTimeout(timer);
      health.abort();
      flight.current?.abort();
    };
  }, [step, check, liveAI]);
  const projected = useMemo(() => proposal && applyPatch(world, proposal), [world, proposal]);
  const place = (p: Point) => change({ ...draft, step: 'ask', moving: false, point: p });
  if (step === 'place')
    return (
      <>
        <ViewportPortal>
          <Lantern name="" point={centre} />
        </ViewportPortal>
        <div
          onKeyDown={(e) => {
            const delta: Record<string, number[]> = {
              ArrowLeft: [-1, 0],
              ArrowRight: [1, 0],
              ArrowUp: [0, -1],
              ArrowDown: [0, 1],
            };
            if (e.key === 'Enter' && e.target === e.currentTarget.querySelector('section')) {
              e.preventDefault();
              place(centre);
              return;
            }
            const d = delta[e.key];
            if (!d) return;
            e.preventDefault();
            e.stopPropagation();
            const amount = (e.shiftKey ? 60 : 14) / z;
            void camera.setCenter(centre.x + d[0] * amount, centre.y + d[1] * amount, { zoom: z });
          }}
        >
          <PlacementBar
            onConfirm={() => place(centre)}
            onCancel={() => change(draft.moving ? { ...draft, step: 'ask', moving: false } : undefined)}
          />
        </div>
      </>
    );
  const anchorId = area ? world.modules[0].id : closest(world, point ?? centre);
  const nearby = world.modules.find((m) => m.id === anchorId)!;
  const neighbors = world.edges.flatMap((c) =>
    c.source === anchorId ? [c.target] : c.target === anchorId ? [c.source] : [],
  );
  const other =
    world.modules.find((m) => neighbors.includes(m.id) && m.completed) ??
    world.modules.find((m) => neighbors.includes(m.id));
  const current = projected && projected !== world && proposal && proposal.change.kind === 'expand';
  async function request() {
    if (!validBeacon(point) || !question.trim() || flight.current) return;
    const requestId = uid('b').replace('_', '-');
    const baseRevision = revision(world);
    const control = new AbortController();
    flight.current = control;
    wait(true);
    fail('');
    try {
      if (world.modules.length + (practice ? 2 : 1) > 20)
        throw Error('This map has no room for that addition.');
      const prompt = question.trim();
      const { expedition: addition, origin } = await requestExpeditionResult(
        prompt,
        'quick',
        control.signal,
        readGuide(),
        {
          wonderverse: true,
          focus: {
            intent: 'expand',
            anchorId: 'beacon',
            requestId,
            revision: 0,
            topic: 'Independent question',
            title: 'Follow the question alone',
            activity: 'overview',
          },
        },
      );
      if (control.signal.aborted) return;
      if (
        origin !== 'provider' ||
        !addition.plan ||
        addition.modules.length !== 1 ||
        addition.modules[0].type !== 'overview'
      )
        throw Error('Could not verify one AI lesson. Try again.');
      const patch: Patch = {
        worldId: world.id,
        requestId,
        anchorId,
        baseRevision,
        change: { kind: 'expand', addition, question: prompt, beacon: point, area, practice },
      };
      if (applyPatch(world, patch) === world) throw Error('This lesson already exists or the map is full.');
      preview(patch);
    } catch (e) {
      if (!control.signal.aborted) fail(e instanceof Error ? e.message : 'Could not prepare this lesson.');
    } finally {
      flight.current = undefined;
      wait(false);
    }
  }
  if (proposal && proposal.change.kind === 'expand') {
    const answer = proposal.change.addition;
    const deck = projected?.expedition?.expedition.modules.find(
      (m) => m.key === proposal.requestId + '-deck',
    );
    return (
      <Sheet title="Activity preview" close={() => preview(undefined)}>
        <div className="composer space-y-4">
          <p className="font-bold">{answer.modules[0].title} · AI generated</p>
          <p>{answer.objective}</p>
          <SurveyPreview activity={answer} />
          {deck && (
            <>
              <p>Plus a local recall deck using this lesson’s examples.</p>
              <SurveyPreview activity={{ ...answer, plan: undefined, modules: [deck] }} />
            </>
          )}
          {current ? (
            <Button
              onClick={() => {
                updateWorld(world.id, (w) => applyPatch(w, proposal));
                change();
                added(proposal.requestId);
              }}
            >
              Keep here
            </Button>
          ) : (
            <p role="alert">Map changed. Cancel and preview again.</p>
          )}
          <button className="ml-4 min-h-11 underline" onClick={() => preview(undefined)}>
            Cancel preview
          </button>
        </div>
      </Sheet>
    );
  }
  return (
    <DiscoverHere
      onPanelTop={(top) => {
        if (!point || w > 816 || top < 160) return;
        const screen = camera.flowToScreenPosition(point);
        if (screen.y > top - 22)
          void camera.setCenter(centre.x, centre.y + (screen.y - top + 80) / z, { zoom: z });
      }}
      question={question}
      onQuestion={(text) => {
        fail('');
        change({ ...draft, question: text });
      }}
      placed={!!point}
      busy={busy}
      error={liveAI ? error : 'Live AI is off in Settings.'}
      provider={liveAI ? provider : false}
      onCheck={() => recheck(check + 1)}
      onMove={() => {
        fail('');
        change({ ...draft, step: 'place', moving: true });
      }}
      onCancel={() => change()}
      onConfirm={request}
    >
      <div className="grid gap-2 py-2">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            disabled={busy || world.modules.length >= 19}
            checked={practice}
            onChange={(e) => togglePractice(e.target.checked)}
          />{' '}
          Add a linked recall deck from this lesson
        </label>
        {!area && other && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              change({
                ...draft,
                question: 'How does ' + nearby.title + ' connect with ' + other.title + '?',
              })
            }
          >
            Compare {nearby.title} with {other.title}
          </button>
        )}
        <button type="button" disabled={busy} onClick={more}>
          Search, practice or edit the map
        </button>
      </div>
    </DiscoverHere>
  );
}
