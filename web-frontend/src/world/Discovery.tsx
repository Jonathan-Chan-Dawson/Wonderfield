import { useEffect, useRef, useState } from 'react';
import type { World } from '../types';
import { useWorlds } from '../hooks/useWorlds';
import Thinking, { phrase, detectMove, type Move } from '../common/Thinking';
import Button from '../common/Button';
import { readGuide } from '../services/guide';
import { requestExpeditionResult, providerAvailable, type Expedition } from '../services/expedition';
import { uid } from '../utils/format';
import { Sprite, building, climates } from '../map/art/Sprite';
import { BIOME_KEYS, type Biome } from '../services/expedition';
import { Sparkles, Search, Signpost, PencilLine, ArrowUpRight } from 'lucide-react';
import { contour, project } from '../map/generation/chart';
import { applyPatch, undoPatch, revision, planFor, type Patch, type Change } from './patch';
import Sheet from '../study/Sheet';
import { Practice, suggestions } from './Reasoning';
import './discovery.css';

function Terrain({ biome, paint }: { biome: Biome; paint: (value: Biome) => void }) {
  const climate = climates[biome];
  return (
    <div className="terrain-choice">
      <svg
        width="78"
        height="68"
        viewBox="-39 -65 78 68"
        aria-hidden="true"
        style={{ background: climate.color }}
      >
        <Sprite kind={climate.feature} size={63} />
      </svg>
      <label>
        Terrain
        <select aria-label="Terrain" value={biome} onChange={(e) => paint(e.target.value as Biome)}>
          {BIOME_KEYS.map((b) => (
            <option key={b} value={b}>
              {climates[b].name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function Frontier({ world }: { world: World }) {
  const map = world.chart!,
    points = map.plots.map(project),
    last = points[points.length - 1];
  const plan = planFor(world);
  const destination = plan.landmarks[plan.landmarks.length - 1];
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  return (
    <svg
      className="my-3 w-full rounded-2xl bg-teal-100"
      height="155"
      role="img"
      aria-label="Proposed destination marked by a dashed ring"
      viewBox={[
        Math.min(...xs) - 115,
        Math.min(...ys) - 115,
        Math.max(...xs) - Math.min(...xs) + 230,
        Math.max(...ys) - Math.min(...ys) + 230,
      ].join(' ')}
    >
      <path d={contour(map.tiles)} fill={climates[plan.regions[0].biome].color} />
      {plan.regions.map((r) => (
        <path
          key={r.id}
          d={contour(map.tiles.filter((t) => t.owner && r.conceptIds.includes(t.owner)))}
          fill={climates[r.biome].color}
        />
      ))}
      {map.roads.map((r, i) => (
        <polyline
          key={i}
          points={r
            .map(project)
            .map((p) => p.x + ',' + p.y)
            .join(' ')}
          fill="none"
          stroke="white"
          strokeWidth="18"
        />
      ))}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="26" fill={p === last ? '#ff9254' : '#244837'} />
      ))}
      <circle
        cx={last.x}
        cy={last.y}
        r="54"
        strokeDasharray="16 9"
        stroke="#f46b42"
        strokeWidth="7"
        fill="none"
      />
      <g transform={'translate(' + last.x + ' ' + (last.y + 10) + ')'} opacity=".88">
        <Sprite kind={building(destination.assetKey, 0)} size={94} />
      </g>
    </svg>
  );
}

export default function Discovery({
  world: w,
  unwritten,
  initialQuestion,
  initial,
  close,
  open,
  added,
}: {
  world: World;
  unwritten: boolean;
  initialQuestion?: string;
  initial: string;
  close: () => void;
  added: (id: string) => void;
  open: (id: string) => void;
}) {
  const { updateWorld, worlds } = useWorlds();
  const [id, select] = useState(initial);
  const anchor = w.modules.find((m) => m.id === id) ?? w.modules[0];
  const [mode, setMode] = useState(initialQuestion ? 'Ask' : unwritten ? 'Expand' : 'Discover');
  const [text, write] = useState(() => initialQuestion?.slice(0, 600) ?? '');
  const [comparison, setComparison] = useState('');
  const [move, choose] = useState<Move>();
  const [activity, pick] = useState<'overview' | 'quiz' | 'flashcards'>('overview');
  const [scope, changeScope] = useState('activity');
  const [biome, paint] = useState<Biome>(
    () => planFor(w).regions.find((r) => r.conceptIds.includes(initial))!.biome,
  );
  const [answer, show] = useState<Expedition>();
  const [proposal, preview] = useState<Patch>();
  const [error, fail] = useState('');
  const [live, setLive] = useState<string | false>(false);
  const [busy, wait] = useState(false);
  const flight = useRef<AbortController>();
  useEffect(() => {
    const c = new AbortController();
    void providerAvailable(c.signal).then(setLive);
    return () => {
      c.abort();
      flight.current?.abort();
    };
  }, []);
  const plan = planFor(w),
    region = plan.regions.find((r) => r.conceptIds.includes(anchor.id))!;
  const reset = () => {
    fail('');
    preview(undefined);
    show(undefined);
  };
  const fullPrompt = phrase(text.trim(), move, comparison);
  const duplicate = w.modules.find((m) =>
    [m.title, m.discovery].some((s) => s?.toLowerCase() === fullPrompt.toLowerCase()),
  );
  const request = async () => {
    reset();
    const prompt = text.trim();
    if (mode !== 'Modify' && /^reverse (it|this)[.!?]?$/i.test(prompt))
      return fail('Start from the result, switch roles or change the goal? Add your choice to the question.');
    const requestId = uid('b').replace('_', '-');
    const base = { requestId, anchorId: id, baseRevision: revision(w), worldId: w.id };
    function propose(change: Change) {
      const patch = { ...base, change };
      if (applyPatch(w, patch) === w)
        return fail('That stop already exists or this map is full. Try another question.');
      preview(patch);
    }
    try {
      if (mode === 'Modify') {
        if (scope === 'intro') propose({ kind: 'intro', body: prompt });
        else if (scope === 'region') propose({ kind: 'region', biome });
        else propose({ kind: scope === 'world' ? 'world' : 'activity', title: prompt });
        return;
      }
      const ask = mode === 'Ask';
      const c = new AbortController();
      flight.current = c;
      wait(true);
      const { expedition, origin } = await requestExpeditionResult(
        phrase(prompt, move, comparison),
        'quick',
        c.signal,
        readGuide(),
        {
          wonderverse: true,
          move: move ?? detectMove(prompt),
          focus: {
            anchorId: id,
            topic: w.title,
            title: anchor.title,
            intent: ask ? 'ask' : 'expand',
            activity: ask ? 'overview' : activity,
            revision: base.baseRevision,
            requestId,
          },
        },
      );
      if (origin !== 'provider' || !expedition.plan || expedition.modules.length !== 1)
        throw Error('A live activity could not be verified.');
      if (ask && expedition.modules[0]?.type !== 'overview') throw Error('The provider did not return an explanation. Your question is still here.');
      if (ask) show(expedition);
      else propose({ kind: 'expand', addition: expedition, question: fullPrompt });
    } catch (e) {
      if (!flight.current?.signal.aborted)
        fail(e instanceof Error ? e.message : 'Unable to verify this change.');
    } finally {
      wait(false);
    }
  };
  const change = proposal?.change;
  const question = mode === 'Ask' || mode === 'Expand';
  const existing = mode === 'Expand' && duplicate;
  const activityAtStop = w.expedition?.expedition.modules.find((module) => module.key === anchor.id);
  const directions = suggestions(anchor, activityAtStop, w.modules);
  const method = move ?? detectMove(text);
  const otherWorlds = worlds.filter((other) => other.id !== w.id);
  const first = answer?.modules[0];
  const tabs = [
    ['Discover', Sparkles],
    ['Ask', Search],
    ['Expand', Signpost],
    ['Modify', PencilLine],
  ] as const;
  function changeTerrain(value: Biome) {
    if (!proposal || change?.kind !== 'expand') return;
    const { addition } = change;
    const plan = addition.plan!;
    preview({
      ...proposal,
      change: {
        ...change,
        addition: {
          ...addition,
          plan: { ...plan, regions: plan.regions.map((r) => ({ ...r, biome: value })) },
        },
      },
    });
  }
  return (
    <Sheet title={unwritten ? 'The Unwritten' : 'Explore with Infinity'} close={close}>
      <div className="composer space-y-4">
        {unwritten && (
          <p>“There’s nothing recorded beyond this point. What do you suppose is out there?” — Infinity</p>
        )}
        <fieldset disabled={busy || !!proposal} className="min-w-0 space-y-3">
          <label>
            Starting point
            <select
              value={id}
              onChange={(e) => {
                select(e.target.value);
                paint(plan.regions.find((r) => r.conceptIds.includes(e.target.value))!.biome);
                changeScope('activity');
                reset();
              }}
            >
              {w.modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </label>
          <div className="discover-tabs">
            {tabs.map(([m, Icon]) => (
              <button
                className="verse-action"
                key={m}
                aria-pressed={m === mode}
                onClick={() => {
                  setMode(m);
                  reset();
                  if (m === 'Modify' || mode === 'Modify') write('');
                }}
              >
                <Icon size={17} />
                {m}
              </button>
            ))}
          </div>
          {mode === 'Ask' && <p>Ask a question without adding a stop.</p>}
          {mode === 'Discover' ? (
            <>
              <p className="font-semibold">{region.guidingQuestion}</p>
              {directions.map(([label, op, q]) => (
                <button
                  key={op}
                  className="discovery-pick"
                  onClick={() => {
                    setComparison('');
                    choose(op);
                    write(q);
                    setMode('Expand');
                  }}
                >
                  <strong>
                    {label}
                    <ArrowUpRight size={17} />
                  </strong>
                  {q}
                </button>
              ))}
              {otherWorlds.length > 0 && (
                <details className="lw-practice">
                  <summary>Connect another saved subject</summary>
                  <p>Choose a title to put in the editable question. No content is sent here.</p>
                  {otherWorlds.map((other) => (
                    <button key={other.id} className="verse-action" onClick={() => {
                      setComparison('');
                      choose('connect');
                      write('Connect “' + anchor.title + '” with “' + other.title + '”. What carries over and where does the analogy break?');
                      setMode('Ask');
                    }}>{other.title}</button>
                  ))}
                </details>
              )}
              <button className="underline" onClick={() => setMode('Ask')}>
                Ask my own question
              </button>
            </>
          ) : (
            <>
              {mode === 'Modify' && (
                <label>
                  Local change
                  <select
                    aria-label="Local change"
                    value={scope}
                    onChange={(e) => {
                      changeScope(e.target.value);
                      write('');
                    }}
                  >
                    <option value="activity">Activity title</option>
                    {w.expedition?.expedition.modules.find((m) => m.key === id)?.type === 'overview' && (
                      <option value="intro">Lesson introduction · content</option>
                    )}
                    <option value="region">Region terrain · appearance only</option>
                    <option value="world">World title</option>
                  </select>
                </label>
              )}
              {question || scope !== 'region' ? (
                <textarea
                  aria-label={
                    question
                      ? 'Follow-up question'
                      : scope === 'intro'
                        ? 'New lesson introduction'
                        : 'New title'
                  }
                  rows={2}
                  maxLength={question || scope === 'intro' ? 600 : 80}
                  value={text}
                  onChange={(e) => {
                    write(e.target.value);
                    reset();
                  }}
                  placeholder={
                    question
                      ? 'What are you curious about?'
                      : scope === 'intro'
                        ? 'New lesson introduction'
                        : 'New title'
                  }
                />
              ) : (
                <Terrain biome={biome} paint={paint} />
              )}
              {question && (
                <Thinking
                  comparison={comparison}
                  setComparison={(value) => { setComparison(value); reset(); }}
                  value={move}
                  onChange={(next) => { choose(next); reset(); }}
                  suggestions={anchor.completed ? ['rule', 'connect'] : ['through', 'backward']}
                />
              )}
              {question && method && (
                <Practice key={anchor.id + method} move={method} topic={anchor.title} />
              )}
              {mode === 'Expand' && (
                <label>
                  New activity
                  <select value={activity} onChange={(e) => pick(e.target.value as typeof activity)}>
                    <option value="overview">Lesson</option>
                    <option value="quiz">Quiz</option>
                    <option value="flashcards">Flashcards</option>
                  </select>
                </label>
              )}
              {question && method && fullPrompt !== text.trim() && <p>Question preview · {fullPrompt}</p>}
              {question && (
                <p className="text-sm">
                  {live
                    ? 'Live AI · ' +
                      live +
                      ' receives the question, titles and teaching preferences. Usage limits apply.'
                    : 'Live AI unavailable. Local edits and study still work.'}{' '}
                  {mode === 'Ask' ? 'Check important facts.' : 'Review before adding.'}
                  {live && ' Only the AI button sends a request.'}
                </p>
              )}
              {!proposal &&
                (existing ? (
                  <button onClick={() => open(existing.id)} className="verse-action">
                    Open existing stop
                  </button>
                ) : (
                  <Button
                    disabled={(question && !live) || (!text.trim() && (question || scope !== 'region'))}
                    onClick={request}
                  >
                    {busy
                      ? 'Waiting for AI…'
                      : mode === 'Ask'
                        ? 'Ask AI'
                        : mode === 'Expand'
                          ? 'Preview with AI'
                          : 'Preview edit'}
                  </Button>
                ))}
            </>
          )}
        </fieldset>
        {busy && <button onClick={() => {
          flight.current?.abort();
          fail('Canceled. Your question is still here. The provider may already have processed it.');
        }}>Cancel request</button>}
        {error && (
          <p role="alert" className="rounded-xl bg-amber-100 p-3">
            {error}
          </p>
        )}
        {first?.type === 'overview' && (
          <article className="space-y-2 rounded-xl bg-white p-4" aria-live="polite">
            <strong>AI answer · Check important facts</strong>
            <p>{first.config.introduction}</p>
            {first.config.sections.map((s) => (
              <div key={s.heading}>
                <b>{s.heading}</b>
                <p>{s.body}</p>
                <p>{s.example}</p>
              </div>
            ))}
          </article>
        )}
        {proposal && change && (
          <div
            className="space-y-3 rounded-xl bg-white p-4"
            role="status"
            ref={(el) => el?.scrollIntoView({ block: 'nearest' })}
          >
            {change.kind === 'expand' ? (
              <>
                <strong>
                  {change.addition.modules[0].title} · AI · {change.addition.plan!.timeBudget} min
                </strong>
                <p>{change.addition.description}</p>
                <Frontier world={applyPatch(w, proposal)} />
                <Terrain biome={change.addition.plan!.regions[0].biome} paint={changeTerrain} />
                <p>{change.addition.objective}</p>
              </>
            ) : (
              <strong>
                {change.kind === 'intro'
                  ? change.body
                  : change.kind === 'region'
                    ? 'Appearance · ' + climates[change.biome].name
                    : 'Rename ' + change.kind + ' to ' + change.title}
              </strong>
            )}
            {revision(w) !== proposal.baseRevision ? (
              <p>Map changed. Cancel and preview again.</p>
            ) : (
              <Button
                onClick={() => {
                  updateWorld(w.id, (prev) => applyPatch(prev, proposal));
                  if (change.kind === 'expand') added(proposal.requestId);
                  close();
                }}
              >
                Apply change
              </Button>
            )}
            <button className="ml-4 underline" onClick={reset}>
              Cancel preview
            </button>
          </div>
        )}
        {w.undo && !proposal && !busy && (
          <button
            className="underline"
            onClick={() => {
              updateWorld(w.id, undoPatch);
              close();
            }}
          >
            Undo last change{w.undo.added ? ' including new stop and its progress' : ''}
          </button>
        )}
      </div>
    </Sheet>
  );
}
