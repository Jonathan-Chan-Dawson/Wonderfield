import ExplanationRetry from '../study/ExplanationRetry';
import PracticeLauncher from '../study/PracticeLauncher';
import { useTeachingSupport } from '../hooks/useTeachingSupport';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePreferences, useVisitor } from '../hooks/usePreferences';
import { readGuide, followUpContext } from '../services/guide';
import type { Point, World } from '../types';
import { useWorlds } from '../hooks/useWorlds';
import Thinking, { moves, phrase, detectMove, type Move } from '../common/Thinking';
import Button from '../common/Button';
import { questionIdeas } from './questionIdeas';
import {
  hintOnly,
  oneSentence,
  requestStudyModule,
  requestExpeditionResult,
  providerAvailable,
  type ExpeditionModule,
} from '../services/expedition';
import { uid } from '../utils/format';
import { Sprite, building, climates } from '../map/art/Sprite';
import { BIOME_KEYS, type Biome } from '../services/expedition';
import { contour, project, frontierGate } from '../map/generation/chart';
import { suggestIntent } from './volcano';
import { blockedRiftUndo,undoPatch, revision, planFor, type Patch, type Change } from './patch';
import Sheet from '../study/Sheet';
import SurveyPreview, { isSummerDraft, matchesActivity, surveyPreview } from './SurveyPreview';
import { Practice } from './Reasoning';
import StudyReference, { studyEntries } from './StudyReference';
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

function Frontier({ world, from }: { world: World; from: string }) {
  const map = world.chart!,
    points = map.plots.map(project),
    last = points[points.length - 1];
  const plan = planFor(world);
  const destination = plan.landmarks[plan.landmarks.length - 1];
  // The proposed stop is appended last. The map uses a different building
  // for each repeated landmark role, so preview the same occurrence and material.
  const occurrence = plan.landmarks.slice(0, -1).filter((l) => l.assetKey === destination.assetKey).length;
  const material = plan.regions.find((r) => r.id === destination.regionId)?.material;
  const origin = points[map.plots.findIndex((p) => p.id === from)];
  const span = [origin, last];
  const xs = span.map((p) => p.x),
    ys = span.map((p) => p.y);
  const coastline = contour(map.tiles);
  return (
    <svg
      className="lw-survey"
      height="155"
      role="img"
      aria-label={
        'Proposed connection from ' +
        world.modules.find((m) => m.id === from)?.title +
        ' to ' +
        destination.title +
        ', marked by a broken gold circle'
      }
      viewBox={[
        Math.min(...xs) - 115,
        Math.min(...ys) - 115,
        Math.max(...xs) - Math.min(...xs) + 230,
        Math.max(...ys) - Math.min(...ys) + 230,
      ].join(' ')}
    >
      <path d={coastline} fill="#22494a" stroke="#a2b7a2" strokeWidth="6" />
      {plan.regions.map((r) => (
        <path
          key={r.id}
          d={contour(map.tiles.filter((t) => t.owner && r.conceptIds.includes(t.owner)))}
          fill={climates[r.biome].color}
          opacity=".32"
        />
      ))}
      <path d={contour(map.tiles.filter((t) => t.river))} fill="#163c4a" />
      {map.roads.map((r, i) => (
        <polyline
          key={i}
          points={r
            .map(project)
            .map((p) => p.x + ',' + p.y)
            .join(' ')}
          fill="none"
          stroke="#f8e4ae"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="9"
        />
      ))}
      {points.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={p === origin ? 21 : 13}
          fill="#153136"
          stroke="#e4cc91"
          strokeWidth="5"
        />
      ))}
      <circle cx={origin.x} cy={origin.y} r="9" fill="#f8e7bf" />
      <circle
        cx={last.x}
        cy={last.y}
        r="54"
        strokeDasharray="16 9"
        stroke="#ffd98b"
        strokeWidth="7"
        fill="#132f3a"
      />
      <g transform={'translate(' + last.x + ' ' + (last.y + 14) + ')'}>
        <Sprite kind={building(destination.assetKey, occurrence)} material={material} size={94} />
      </g>
    </svg>
  );
}

export default function Discovery({
  world: w,
  unwritten,
  initialQuestion,
  placement,
  onPlace,
  initial,
  close,
  open,
  added,
}: {
  world: World;
  unwritten: boolean;
  initialQuestion?: string;
  placement?: { point: Point; area: number };
  onPlace?: (question: string) => void;
  initial: string;
  close: () => void;
  added: (id: string) => void;
  open: (id: string) => void;
}) {
  const { updateWorld,commitWorld, worlds } = useWorlds();
  const [id, select] = useState(() => w.modules.find((m) => m.id === initial)?.id ?? w.modules[0].id);
  const anchored = unwritten && !placement;
  const { liveAI } = usePreferences();
  const visitor = useVisitor();
  const hasLanding = useMemo(
    () => !anchored || !!(w.chart && frontierGate(w.chart, id)),
    [anchored, w.chart, id],
  );
  const entries = useMemo(() => studyEntries(w), [w]);
  const questionInput = useRef<HTMLTextAreaElement>(null);
  const anchor = w.modules.find((m) => m.id === id) ?? w.modules[0];
  const [mode, setMode] = useState<'Ask' | 'Expand' | 'Modify'>(anchored ? 'Expand' : 'Ask');
  const [useTitles, includeTitles] = useState(false);
  const [literal, setLiteral] = useState(false);
  const [text, write] = useState(() => initialQuestion?.slice(0, 600) ?? '');
  const terrain = mode==='Ask' && onPlace && suggestIntent(text).status==='ready';
  const [comparison, setComparison] = useState('');
  const [move, choose] = useState<Move>();
  const [activity, pick] = useState<'overview' | 'quiz' | 'flashcards'>('overview');
  const [scope, changeScope] = useState('activity');
  const [biome, paint] = useState<Biome>(
    () => planFor(w).regions.find((r) => r.conceptIds.includes(id))!.biome,
  );
  const [draft, rememberDraft] = useState<{ text: string; mode: 'Ask' | 'Expand' }>();
  const [answer, show] = useState<ExpeditionModule>();
  const [hint, hintMode] = useState(false);
  const [excerpt, attach] = useState('');
  const [proposal, preview] = useState<Patch>();
  const projected = useMemo(() => proposal && surveyPreview(w, proposal, anchored), [w, proposal, anchored]);
  const previewTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (proposal) previewTitle.current?.focus();
  }, [proposal?.requestId]);
  const [error, fail] = useState('');
  const [live, setLive] = useState<string | false>(false);
  const [busy, wait] = useState(false);
  // Disabling the fieldset while waiting can strand keyboard focus on the page.
  // On failure restore the draft only if the learner hasn't focused another control.
  useEffect(() => {
    if (error && !busy && document.activeElement === document.body) questionInput.current?.focus();
  }, [error, busy]);
  const flight = useRef<AbortController>();
  const support = useTeachingSupport();
  const question = mode === 'Ask' || mode === 'Expand';
  // A paste or typing over the whole draft starts a new question. Keep
  // explicit choices for normal edits, including editing the first word.
  const replacing = useRef(false);
  useEffect(() => {
    const field = questionInput.current;
    if (!field || !question) return;
    const rememberSelection = () => {
      replacing.current =
        field.value.length > 0 && field.selectionStart === 0 && field.selectionEnd === field.value.length;
    };
    field.addEventListener('beforeinput', rememberSelection);
    return () => field.removeEventListener('beforeinput', rememberSelection);
  }, [question]);
  useEffect(() => {
    if (!question || !liveAI) {
      setLive(false);
      return;
    }
    const c = new AbortController();
    setLive(false);
    void providerAvailable(c.signal).then((name) => {
      if (!c.signal.aborted) setLive(name);
    });
    return () => {
      c.abort();
      flight.current?.abort();
    };
  }, [question, liveAI, visitor]);
  const plan = planFor(w),
    region = plan.regions.find((r) => r.conceptIds.includes(anchor.id))!;
  const reset = () => {
    fail('');
    preview(undefined);
    show(undefined);
  };
  const method = literal ? undefined : detectMove(text, move);
  const literalPrompt = question ? phrase(text.trim(), move, comparison) : text.trim();
  const fullPrompt =
    mode === 'Ask' && hint && !hintOnly(literalPrompt) ? 'Hint only: ' + literalPrompt : literalPrompt;
  const summer = mode === 'Expand' && !move && isSummerDraft(text);
  const unavailable = mode === 'Expand' && !hasLanding;
  const needsUpdate = mode === 'Ask' && support?.standalone === false;
  const tooLong = question && [...fullPrompt].length > 600;
  const duplicate = w.modules.find((m) =>
    [m.title, m.discovery].some((s) => s?.toLowerCase() === fullPrompt.toLowerCase()),
  );
  const request = async () => {
    if (
      flight.current ||
      busy ||
      summer ||
      needsUpdate ||
      unavailable ||
      tooLong ||
      (question && (!live || !text.trim()))
    )
      return;
    reset();
    const prompt = text.trim();
    if (mode !== 'Modify' && /^reverse (it|this)[.!?]?$/i.test(prompt))
      return fail('Start from the result, switch roles or change the goal? Add your choice to the question.');
    const requestId = uid('b').replace('_', '-');
    const base = { requestId, anchorId: id, baseRevision: revision(w), worldId: w.id };
    function propose(change: Change) {
      const patch = { ...base, change };
      if (!surveyPreview(w, patch, anchored))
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
      if (ask) {
        const { module } = await requestStudyModule(fullPrompt, 'overview', c.signal, {
          guide: readGuide(),
          move: method ?? null,
          context: excerpt.trim() || (useTitles ? [w.title, anchor.title].join(' / ') : undefined),
        });
        if (!c.signal.aborted) show(module);
        return;
      }
      const { expedition, origin } = await requestExpeditionResult(
        fullPrompt,
        'quick',
        c.signal,
        readGuide(),
        {
          wonderverse: true,
          move: method ?? null,
          focus: {
            // Placement is local. The legacy focus contract needs nonempty
            // titles even when the learner has attached no context.
            anchorId: !useTitles ? 'beacon' : id,
            topic: useTitles ? w.title : 'Independent question',
            title: useTitles ? anchor.title : 'Use only the question',
            intent: 'expand',
            activity: activity,
            revision: !useTitles ? 0 : base.baseRevision,
            requestId,
          },
        },
      );
      if (c.signal.aborted) return;
      if (origin !== 'provider' || !expedition.plan || expedition.modules.length !== 1)
        throw Error('A live activity could not be verified.');
      if (!matchesActivity(expedition, activity))
        throw Error('The response did not match the requested activity. Your question is still here.');
      propose({
        kind: 'expand',
        addition: expedition,
        question: fullPrompt,
        beacon: placement?.point,
        area: placement?.area,
      });
    } catch (e) {
      if (!flight.current?.signal.aborted)
        fail(e instanceof Error ? e.message : 'Unable to verify this change.');
    } finally {
      flight.current = undefined;
      wait(false);
    }
  };
  const change = proposal?.change;
  const existing = mode === 'Expand' && duplicate;
  const activityAtStop = w.expedition?.expedition.modules.find((module) => module.key === anchor.id);
  const directions = questionIdeas(text, activityAtStop, w.title);
  const otherWorlds = worlds.filter((other) => other.id !== w.id);
  const first = answer;
  function edit(value: string) {
    write(value);
    reset();
  }
  function fillQuestion(value: string) {
    attach('');
    hintMode(false);
    choose(undefined);
    setComparison('');
    setLiteral(false);
    includeTitles(false);
    edit(value);
    requestAnimationFrame(() => questionInput.current?.focus());
  }
  function clearMethod() {
    choose(undefined);
    setComparison('');
    setLiteral(true);
    reset();
  }
  function askAbout(key: string, draft: string) {
    reset();
    select(key);
    paint(plan.regions.find((r) => r.conceptIds.includes(key))!.biome);
    changeScope('activity');
    setMode('Ask');
    fillQuestion(draft);
  }
  function editLocal(next: string) {
    if (mode === 'Modify') return;
    rememberDraft({ text, mode });
    changeScope(next);
    paint(region.biome);
    edit('');
    setMode('Modify');
  }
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
    <Sheet
      title={mode === 'Modify' ? 'Edit this map' : anchored ? 'Wonder Beacon' : 'Discover'}
      close={close}
    >
      <div className="composer space-y-4">
        <fieldset hidden={!!proposal} disabled={busy || !!proposal} className="min-w-0 space-y-3">
          {question ? (
            <>
              <label>
                Your question
                <textarea
                  ref={questionInput}
                  aria-label="Follow-up question"
                  rows={3}
                  maxLength={600}
                  placeholder="What are you curious about?"
                  value={text}
                  onChange={(e) => {
                    if (replacing.current || !e.target.value.trim()) {
                      includeTitles(false);
                      setComparison('');
                      choose(undefined);
                      setLiteral(false);
                    }
                    replacing.current = false;
                    edit(e.target.value);
                  }}
                />
              </label>
              {!summer && !answer && directions.length > 0 && (
                <div className="lw-ideas" role="group" aria-label="Editable suggestions">
                  {directions.map((q) => (
                    <button key={q} onClick={() => fillQuestion(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              )}
              <label className="lw-result">
                Result
                <select
                  value={mode === 'Ask' ? (hint ? 'hint' : 'ask') : activity}
                  onChange={(e) => {
                    const next = e.target.value;
                    const answerOnly = next === 'ask' || next === 'hint';
                    hintMode(next === 'hint');
                    setMode(answerOnly ? 'Ask' : 'Expand');
                    if (!answerOnly) {
                      pick(next as typeof activity);
                      attach('');
                    }
                    reset();
                  }}
                >
                  <option value="ask">Answer only</option>
                  <option value="hint">Hint only</option>
                  <option value="overview">Lesson</option>
                  <option value="flashcards">Flashcards</option>
                  <option value="quiz">Quiz</option>
                </select>
              </label>
              {mode === 'Expand' && (
                <div className="lw-anchor">
                  {placement ? (
                    <span>At your Wonder Beacon</span>
                  ) : (
                    <span>
                      Beside <strong>{anchor.title}</strong>
                    </span>
                  )}
                  {onPlace && (
                    <button className="underline" onClick={() => onPlace(text)}>
                      {placement ? 'Back to beacon' : 'Choose place'}
                    </button>
                  )}
                </div>
              )}
              {unavailable && <p role="alert">There’s no room here. Choose another place.</p>}
              {mode === 'Ask' && (
                <details className="lw-practice" open={excerpt ? true : undefined}>
                  <summary>{excerpt ? 'Selected context' : 'Add context (optional)'}</summary>
                  <label>
                    Only this excerpt is included with your question
                    <textarea
                      aria-label="Selected context"
                      rows={2}
                      maxLength={600}
                      value={excerpt}
                      onChange={(e) => {
                        includeTitles(false);
                        attach(e.target.value);
                        reset();
                      }}
                    />
                  </label>
                  {excerpt && (
                    <button type="button" className="underline" onClick={() => attach('')}>
                      Remove context
                    </button>
                  )}
                </details>
              )}
              {!summer && !excerpt && (
                <label className="lw-context">
                  <input
                    type="checkbox"
                    checked={useTitles}
                    onChange={(e) => {
                      includeTitles(e.target.checked);
                      reset();
                    }}
                  />
                  <span>
                    Include titles · {w.title} / {anchor.title}
                  </span>
                </label>
              )}
              {method && (
                <div className="lw-method">
                  <span>{moves.find((m) => m.id === method)?.label}</span>
                  <button className="underline" onClick={clearMethod}>
                    Remove method
                  </button>
                </div>
              )}
              {fullPrompt !== text.trim() && <p>Question preview · {fullPrompt}</p>}
              {!summer && (
                <p className="text-sm">
                  {needsUpdate
                    ? 'This server needs an update for answers and hints. You can still preview a lesson or search saved material.'
                    : live
                      ? live + (mode === 'Ask' ? ' · No changes to your map.' : ' · Preview before saving.')
                      : 'Live AI unavailable. Search saved material in More options.'}
                </p>
              )}
            </>
          ) : (
            <>
              <button
                className="underline"
                onClick={() => {
                  if (!draft) return;
                  setMode(draft.mode);
                  changeScope('activity');
                  edit(draft.text);
                  requestAnimationFrame(() => questionInput.current?.focus());
                }}
              >
                Back to my question
              </button>
              <label>
                Local change
                <select
                  value={scope}
                  onChange={(e) => {
                    changeScope(e.target.value);
                    edit('');
                  }}
                >
                  <option value="activity">Activity title</option>
                  {activityAtStop?.type === 'overview' && <option value="intro">Lesson introduction</option>}
                  <option value="region">Region terrain · appearance only</option>
                  <option value="world">World title</option>
                </select>
              </label>
              {scope === 'region' ? (
                <>
                  <p>Change the terrain in {region.title}. Lessons and scores stay the same.</p>
                  <Terrain biome={biome} paint={paint} />
                </>
              ) : (
                <textarea
                  ref={questionInput}
                  rows={2}
                  maxLength={scope === 'intro' ? 600 : 80}
                  aria-label={scope === 'intro' ? 'New lesson introduction' : 'New title'}
                  value={text}
                  onChange={(e) => edit(e.target.value)}
                />
              )}
            </>
          )}
          {summer && (
            <div className="lw-intent">
              <p>Do you want to learn about summer or change how this area looks?</p>
              <button
                className="verse-action"
                onClick={() => {
                  write('Why is it summer in one hemisphere while it is winter in the other?');
                  questionInput.current?.focus();
                }}
              >
                Study the seasons
              </button>
              <button className="verse-action" onClick={() => editLocal('region')}>
                Change scenery only
              </button>
            </div>
          )}
          {tooLong && <p role="alert">Shorten the combined question to 600 characters or fewer.</p>}
          {!proposal && !terrain &&
            !summer &&
            (existing ? (
              <button onClick={() => open(existing.id)} className="verse-action">
                Open existing stop
              </button>
            ) : (
              <Button
                disabled={
                  needsUpdate ||
                  tooLong ||
                  unavailable ||
                  (scope === 'region' && mode === 'Modify' && biome === region.biome) ||
                  (question && !live) ||
                  (!text.trim() && (question || scope !== 'region'))
                }
                onClick={request}
              >
                {busy
                  ? 'Waiting for AI…'
                  : mode === 'Ask'
                    ? hint
                      ? 'Get hint'
                      : 'Ask AI'
                    : mode === 'Expand'
                      ? anchored
                        ? 'Preview with Live AI'
                        : 'Preview with AI'
                      : 'Preview edit'}
              </Button>
            ))}
          {mode === 'Ask' && onPlace && (
            <button className={terrain?'verse-action':'ml-3 underline'} onClick={() => onPlace(text)}>
              {terrain?'Place Wonder Beacon':placement ? 'Back to beacon' : 'Place on map'}
            </button>
          )}
          {mode === 'Ask' && !answer && (
            <div>
              <PracticeLauncher />
            </div>
          )}
          {mode === 'Ask' && (
            <StudyReference entries={entries} active={id} open={open} ask={askAbout} question={text} />
          )}
          {question && (
            <details className="lw-suggestions">
              <summary>More options</summary>
              <Thinking
                comparison={comparison}
                setComparison={(value) => {
                  setComparison(value);
                  reset();
                }}
                value={move}
                suggestions={[]}
                onChange={(next) => {
                  if (!next) return clearMethod();
                  choose(next);
                  setLiteral(false);
                  reset();
                }}
              />
              {method && (
                <Practice
                  key={anchor.id + method}
                  move={method}
                  topic={useTitles ? anchor.title : text.trim()}
                  question={text.trim()}
                />
              )}
              {!anchored && (
                <label>
                  Study topic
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
              )}
              <button className="lw-appearance" onClick={() => editLocal('region')}>
                Edit map or scenery
              </button>
              {otherWorlds.length > 0 && (
                <details className="lw-practice">
                  <summary>Connect another saved subject</summary>
                  {otherWorlds.map((other) => (
                    <button
                      key={other.id}
                      className="verse-action"
                      onClick={() => {
                        fillQuestion(
                          'Connect “' +
                            anchor.title +
                            '” with “' +
                            other.title +
                            '”. Where does the analogy break?',
                        );
                      }}
                    >
                      {other.title}
                    </button>
                  ))}
                </details>
              )}
              <StudyReference
                entries={entries}
                active={id}
                open={open}
                ask={(key, value) => askAbout(anchored ? id : key, value)}
              />
            </details>
          )}
        </fieldset>
        {busy && (
          <button
            onClick={() => {
              flight.current?.abort();
              fail('Canceled. Your question is still here. The provider may already have processed it.');
            }}
          >
            Cancel request
          </button>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-amber-100 p-3">
            {error}
          </p>
        )}
        {first?.type === 'overview' && (
          <>
            <article className="space-y-2 rounded-xl bg-white p-4" aria-live="polite">
              <strong>{hintOnly(fullPrompt) ? 'AI hint' : 'AI answer'} · Check important facts</strong>
              <p>{first.config.introduction}</p>
              {!hintOnly(fullPrompt) &&
                !oneSentence(fullPrompt) &&
                first.config.sections.map((s) => (
                  <div key={s.heading}>
                    <b>{s.heading}</b>
                    <p>{s.body}</p>
                    <p>{s.example}</p>
                  </div>
                ))}
              <button
                type="button"
                className="underline"
                onClick={() => {
                  const context = followUpContext(
                    text,
                    excerpt,
                    first.config.introduction,
                    hintOnly(fullPrompt),
                  );
                  fillQuestion('');
                  attach(context);
                  hintMode(hintOnly(fullPrompt));
                }}
              >
                Ask a follow-up
              </button>
            </article>
            <ExplanationRetry
              question={fullPrompt}
              answer={first.config.introduction}
              move={method}
              strategies={liveAI && live ? support?.strategies : undefined}
            />
          </>
        )}
        {proposal && change && (
          <div className="lw-preview space-y-3">
            <h3 ref={previewTitle} tabIndex={-1}>
              {change.kind === 'expand' ? 'Activity preview' : 'Preview edit'}
            </h3>
            {change.kind === 'expand' ? (
              <>
                <strong>
                  {change.addition.modules[0].title} · AI generated · {change.addition.plan!.timeBudget} min
                </strong>
                <p>{change.addition.description}</p>
                <p>
                  {placement ? 'At your Wonder Beacon' : 'From ' + anchor.title} · {change.addition.objective}
                </p>
                {!placement && projected && <Frontier world={projected} from={proposal.anchorId} />}
                <SurveyPreview activity={change.addition} />
                {!placement && (
                  <details className="lw-try">
                    <summary>Adjust the new terrain</summary>
                    <Terrain biome={change.addition.plan!.regions[0].biome} paint={changeTerrain} />
                  </details>
                )}
              </>
            ) : (
              <strong>
                {change.kind === 'intro'
                  ? change.body
                  : change.kind === 'region'
                    ? 'Appearance · ' + climates[change.biome].name
                    : change.kind==='volcano'?'Volcanic Rift':'Rename ' + change.kind + ' to ' + change.title}
              </strong>
            )}
            {!projected || revision(w) !== proposal.baseRevision ? (
              <p>Map changed. Cancel and preview again.</p>
            ) : (
              <Button
                onClick={() => {
                  updateWorld(w.id, (prev) => surveyPreview(prev, proposal, anchored) ?? prev);
                  if (change.kind === 'expand') added(proposal.requestId);
                  close();
                }}
              >
                {change.kind === 'expand' ? 'Keep here' : 'Apply change'}
              </Button>
            )}
            <button
              className="ml-4 underline"
              onClick={() => {
                reset();
                requestAnimationFrame(() => questionInput.current?.focus());
              }}
            >
              Cancel preview
            </button>
          </div>
        )}
        {blockedRiftUndo(w) && <p>{blockedRiftUndo(w)}</p>}
        {w.undo && !blockedRiftUndo(w) && !proposal && !busy && !anchored && (
          <button
            className="underline"
            onClick={() => {
              if(w.undo?.riftId){
                const problem=commitWorld(w.id,undoPatch);
                if(problem){fail(problem);return;}
              }else updateWorld(w.id, undoPatch);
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
