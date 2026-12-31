import { useEffect, useRef, useState, useMemo } from 'react';
import { useReactFlow, useStore, ViewportPortal } from '@xyflow/react';
import { MapLabel } from '../ui/MapOverlay';
import { PlacementBar, DiscoverHere } from '../ui/FieldTools';
import { useWorlds } from '../../hooks/useWorlds';
import { providerAvailable, requestExpeditionResult } from '../../services/expedition';
import { applyPatch, planFor, revision, validBeacon, type Patch } from '../../world/patch';
import SurveyPreview from '../../world/SurveyPreview';
import Button from '../../common/Button';
import Sheet from '../../study/Sheet';
import { readGuide } from '../../services/guide';
import { usePreferences, useVisitor } from '../../hooks/usePreferences';
import { uid } from '../../utils/format';
import type { Point, World } from '../../types';
import { project } from '../generation/chart';
import { suggestIntent, volcanoExample } from '../../world/volcano';
import { landing, lessonLimit, ventPoint } from '../../world/volcanicPatch';
import { VolcanicPreview } from '../ui/VolcanicPreview';
import { BeaconIdeas, focusForIdeas } from '../ui/BeaconIdeas';
import { WonderBeacon, type BeaconVariant } from '../art/WonderBeacon';
import { preparedSeed, seedAddition } from '../../services/wonderseed';
import { suggestion } from '../../world/seeds';
import { inquiry } from '../../world/localStudy';
import { familyLabel } from '../../activities/presentation';

export type Draft = {
  anchorId?: string;
  step: 'place' | 'ask';
  question: string;
  point?: Point;
  moving?: boolean;
  rift?: Patch;
  terrainMode?: boolean;
  includeLesson?: boolean;
  useTopic?: boolean;
};
type Props = {
  area: number;
  world: World;
  draft: Draft;
  change: (draft?: Draft) => void;
  added: (id: string, point?: Point) => void;
  more: () => void;
};

/** The geographic anchor is local bookkeeping only. Never send nearby lesson
 * names, answers, notes or map coordinates to a free-question request. */
function closest(w: World, point: Point) {
  const distance = (p: Point) => Math.hypot(p.x - point.x, p.y - point.y);
  return w.chart!.plots.reduce((a, b) => (distance(project(a)) <= distance(project(b)) ? a : b)).id;
}

export function Instrument({
  variant = 'preview',
  point,
  name,
  open,
  label,
}: {
  point: Point;
  variant?: BeaconVariant;
  name: string;
  open?: () => void;
  label?: boolean;
}) {
  const z = useStore((s) => s.transform[2]);
  const size = Math.max(24, Math.min(90, z * 52));
  const style = { left: point.x, top: point.y, transform: 'translate(-50%,-100%) scale(' + 1 / z + ')' };
  const art = <WonderBeacon variant={variant} size={size} />;
  if (!open)
    return (
      <span aria-hidden="true" className="survey-instrument ghost" style={style}>
        {art}
      </span>
    );
  if (z < 0.18 && variant !== 'active') return null;
  return (
    <button
      type="button"
      className="survey-instrument nopan nodrag"
      style={style}
      aria-label={'Open saved Wonderseed · ' + name}
      onClick={open}
    >
      {art}
      {label && z >= 0.45 && <MapLabel kind="beacon">{name}</MapLabel>}
    </button>
  );
}

export default function Beacon({ area, world, draft, change, added, more }: Props) {
  const { liveAI } = usePreferences();
  const visitor = useVisitor();
  const { commitWorld } = useWorlds();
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
  const [format, setFormat] = useState('1');
  const [selfGuided, setSelfGuided] = useState(false);
  const intent = useMemo(() => suggestIntent(question), [question]);
  const local = draft.terrainMode || intent.status === 'ready';
  const before = useRef<ReturnType<typeof camera.getViewport>>();
  const saving = useRef(false);
  const flight = useRef<AbortController>();
  useEffect(() => {
    if (step !== 'ask' || !liveAI || local) return;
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
  }, [step, check, liveAI, local, visitor]);
  const projected = useMemo(() => proposal && applyPatch(world, proposal), [world, proposal]);
  const place = (p: Point) => change({ ...draft, step: 'ask', moving: false, point: p });
  if (step === 'place')
    return (
      <>
        <ViewportPortal>
          <Instrument name="" point={centre} />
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
  const rift = draft.rift;
  if (rift && rift.change.kind === 'volcano') {
    const c = rift.change;
    const site = landing(world, c.point);
    const distance = Math.round(site?.distance ?? 0);
    function leave(next?: Draft) {
      if (before.current) void camera.setViewport(before.current);
      before.current = undefined;
      fail('');
      change(next);
    }
    const edit = { ...draft, rift: undefined, terrainMode: true, includeLesson: c.lesson };
    return (
      <VolcanicPreview
        question={c.question}
        lesson={c.lesson}
        distance={distance}
        lessonUnavailable={lessonLimit(world)}
        error={error}
        onLesson={(lesson) => {
          fail('');
          change({ ...draft, rift: { ...rift, change: { ...c, lesson } } });
        }}
        onCancel={() => leave()}
        onRefine={() => leave(edit)}
        onMove={() => leave({ ...edit, step: 'place', moving: true })}
        onApply={() => {
          if (saving.current) return;
          saving.current = true;
          const problem = commitWorld(world.id, (w) => applyPatch(w, rift));
          if (problem) {
            saving.current = false;
            fail(problem);
            return;
          }
          change();
          added(rift.requestId, ventPoint(project(site!.cell)));
        }}
      />
    );
  }
  function showTerrain() {
    if (intent.status !== 'ready') {
      fail(intent.reason);
      return;
    }
    if (!point || area) {
      fail('Choose a point on the home map.');
      return;
    }
    const site = landing(world, point);
    if (!site) {
      fail(
        world.chart?.rift
          ? 'This map already has a volcanic extension.'
          : 'No clear shore is available on this map.',
      );
      return;
    }
    before.current = camera.getViewport();
    const p = project(site.cell);
    const zoom = Math.min(1.35, w / 440, h / 610);
    void camera.setViewport({
      x: w * (w > 816 ? 0.36 : 0.5) - p.x * zoom,
      y: h * (w > 816 ? 0.46 : 0.32) - p.y * zoom,
      zoom,
    });
    fail('');
    change({
      ...draft,
      rift: {
        worldId: world.id,
        requestId: uid('b').replace('_', '-'),
        baseRevision: revision(world),
        anchorId: site.anchor.id,
        change: {
          kind: 'volcano',
          question: question.trim(),
          point,
          lesson: draft.includeLesson ?? intent.scope === 'both',
        },
      },
    });
  }
  const anchorId = draft.anchorId ?? (area ? world.modules[0].id : closest(world, point ?? centre));
  const canGenerate = !!provider && liveAI && !selfGuided;
  const activity = canGenerate && (format === 'quiz' || format === 'flashcards') ? format : 'overview';
  const practice = format === '2';
  const preset = activity === 'overview' && !(canGenerate && format === 'ai') ? preparedSeed(question) : undefined;
  const offline = !local && !preset && (!liveAI || provider === false || selfGuided) ? inquiry(question) : undefined;
  const example = suggestion(world, anchorId);
  const nearby = world.modules.find((m) => m.id === anchorId)!;
  const neighbors = world.edges.flatMap((c) =>
    c.source === anchorId ? [c.target] : c.target === anchorId ? [c.source] : [],
  );
  const other =
    world.modules.find((m) => neighbors.includes(m.id) && m.completed) ??
    world.modules.find((m) => neighbors.includes(m.id));
  const context = draft.anchorId ? { topic: world.title, title: nearby.title } : focusForIdeas(world);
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
      if (preset || offline) {
        const biome = planFor(world).regions.find(r => r.conceptIds.includes(anchorId))?.biome;
        const addition = seedAddition((preset ?? offline)!, world.chart!.seed, biome ?? 'meadow');
        const patch: Patch = { worldId: world.id, requestId, anchorId, baseRevision,
          change: { kind: 'expand', authored: true, addition, question: prompt, beacon: point, area, practice } };
        if (applyPatch(world, patch) === world) throw Error('This lesson already exists or the map is full.');
        preview(patch);
        return;
      }
      const { expedition: addition, origin } = await requestExpeditionResult(
        prompt,
        'quick',
        control.signal,
        readGuide(),
        {
          wonderverse: true,
          ...(world.expedition?.expedition.difficulty && world.expedition.expedition.difficulty !== 'beginner'
            ? { level: world.expedition.expedition.difficulty } : {}),
          focus: {
            intent: 'expand',
            anchorId: 'beacon',
            requestId,
            revision: 0,
            ...(draft.useTopic && context
              ? context
              : { topic: 'Independent question', title: 'Follow the question alone' }),
            activity,
          },
        },
      );
      if (control.signal.aborted) return;
      if (
        origin !== 'provider' ||
        !addition.plan ||
        addition.modules.length !== 1 ||
        addition.modules[0].type !== activity
      )
        throw Error('Could not verify the requested activity. Try again.');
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
          <p className="font-bold">{answer.modules[0].title} · {proposal.change.authored ?
            (preparedSeed(proposal.change.question) ? 'Prepared lesson' : 'Offline research exercise') : 'AI generated'}</p>
          <p>From {nearby.title} · {familyLabel(answer.modules[0])} · {deck ? '2 activities' : '1 activity'}</p>
          <p>{answer.objective}</p>
          {answer.modules[0].type === 'overview' && (
            <p>{answer.modules[0].config.introduction}</p>
          )}
          {error && <p role="alert">{error}</p>}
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
                if (saving.current) return;
                saving.current = true;
                const problem = commitWorld(world.id, (w) => applyPatch(w, proposal));
                if (problem) {
                  saving.current = false;
                  fail(problem);
                  return;
                }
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
      previewLabel={activity === 'quiz' ? 'Preview quiz' : activity === 'flashcards' ? 'Preview cards' : undefined}
      prepared={!!preset}
      research={!!offline}
      ideas={
        !local &&
        !busy && (
          <>
            {point && <p className="seed-parent">From {nearby.title}</p>}
            {!preset && liveAI && provider && (error || selfGuided) && (
              <button type="button" onClick={() => {fail(''); setFormat('1'); setSelfGuided(!selfGuided);}}>
                {selfGuided ? 'Use Live AI' : 'Use a self-guided exercise instead'}
              </button>
            )}
            {example && !preset && (
              <button className="seed-example" type="button" onClick={() => {
                fail('');
                setFormat('1');
                change({ ...draft, question: example.question, useTopic: false });
              }}>Try a prepared question · {example.question}</button>
            )}
            {!preset && <BeaconIdeas
              world={world}
              kind="regular"
              localOnly={provider === false}
              choose={(text) => {
                fail('');
                change({ ...draft, question: text, useTopic: true, includeLesson: undefined });
                requestAnimationFrame(() =>
                  document.querySelector<HTMLTextAreaElement>('.wf-beacon-composer textarea')?.focus(),
                );
              }}
            />}
            {!preset && context && canGenerate && question && (
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={!!draft.useTopic}
                  onChange={(e) => change({ ...draft, useTopic: e.currentTarget.checked })}
                />
                Include {context.topic} / {context.title} in lesson preview
              </label>
            )}
          </>
        )
      }
      example={
        !area && !world.chart?.rift
          ? () => {
              fail('');
              change({ ...draft, question: volcanoExample, terrainMode: true, includeLesson: undefined });
            }
          : undefined
      }
      local={local ? 'Local terrain preview · No AI request' : undefined}
      onPanelTop={(top) => {
        if (!point || w > 816 || top < 160) return;
        const screen = camera.flowToScreenPosition(point);
        if (screen.y > top - 22)
          void camera.setCenter(centre.x, centre.y + (screen.y - top + 80) / z, { zoom: z });
      }}
      question={question}
      onQuestion={(text) => {
        fail('');
        change({
          ...draft,
          question: text,
          terrainMode: !text.trim() ? false : draft.terrainMode,
          includeLesson: undefined,
          useTopic: text.trim() ? draft.useTopic : false,
        });
      }}
      placed={!!point}
      busy={busy}
      error={error}
      provider={liveAI ? provider : false}
      onCheck={liveAI ? () => recheck(check + 1) : undefined}
      onMove={() => {
        fail('');
        change({ ...draft, step: 'place', moving: true });
      }}
      onCancel={() => change()}
      onConfirm={local ? showTerrain : request}
    >
      <div className="grid gap-2 py-2">
        <label className="seed-count">
          Grow
          <select disabled={busy} value={canGenerate || practice ? format : '1'} onChange={e => setFormat(e.target.value)}>
            <option value="1">1 activity · Lesson</option>
            <option value="2" disabled={world.modules.length >= 19}>2 activities · Lesson and cards</option>
            {canGenerate && preparedSeed(question) && <option value="ai">Live AI · New lesson</option>}
            {canGenerate && <option value="flashcards">Live AI · Cards</option>}
            {canGenerate && <option value="quiz">Live AI · Quiz</option>}
          </select>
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
