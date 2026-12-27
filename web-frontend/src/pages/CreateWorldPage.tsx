import { usePreferences, useVisitor } from '../hooks/usePreferences';
import { WorldBrief } from '../dashboard/WorldBrief';
import { sizes, type WorldSize } from '../map/generation/atlas';
import { branching } from '../world/routes';
import Settings from '../common/Settings';
import { activities } from '../activities/presentation';
import Thinking, { phrase, detectMove, type Move } from '../common/Thinking';
import InfinityBot from '../common/InfinityBot';
import { readGuide } from '../services/guide';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';

import { ArrowRight, CheckCircle2, Sparkles, Map, Library, PencilLine } from 'lucide-react';
import { useCreateWorld } from '../hooks/useCreateWorld';
import { CATEGORIES, FEATURED, type TopicCard } from '../data/discover';
import Button from '../common/Button';
import DiscoveryCard from '../dashboard/DiscoveryCard';
import TopicIcon from '../common/TopicIcon';
import { useWorlds } from '../hooks/useWorlds';
import { reviewed } from '../services/reviewed';
import {
  providerAvailable,
  requestExpeditionResult,
  type ExpeditionPath,
  type ExpeditionResult,
} from '../services/expedition';
import { makeWorld, sourceLabel } from '../study/studyWorld';

export default function CreateWorldPage() {
  const { create, loading, creationError } = useCreateWorld();
  const [comparison, setComparison] = useState('');
  const [move, setMove] = useState<Move>();
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState('');
  const location = useLocation();

  const [cat, setCat] = useState(0);
  const navigate = useNavigate();
  const { addWorld } = useWorlds();
  const [live, setLive] = useState<string | false>();
  const [mode, setMode] = useState<'ai' | 'catalog' | 'sample'>();
  const [size, setSize] = useState<WorldSize>('standard');
  const path: ExpeditionPath = size === 'small' ? 'quick' : 'full';
  const [brief, review] = useState(false);
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  const [preview, setPreview] = useState<ExpeditionResult>();
  // Route state can suggest a source, but never triggers a network generation.
  const incoming = location.state?.bytePrompt;
  const custom =
    typeof incoming === 'string' &&
    incoming.trim().length > 0 &&
    !FEATURED.some((t) => t.prompt === incoming);
  const source = mode ?? (custom && live ? 'ai' : 'catalog');
  useEffect(() => {
    const starter = location.state?.starter;
    if (typeof starter !== 'string' && typeof incoming !== 'string') return;
    const local = typeof starter === 'string';
    setMode(local ? 'catalog' : undefined);
    setPrompt(local ? starter : incoming);
    setSize('standard');
    review(false);
    const sample = local && reviewed(starter, 'full');
    setPreview(sample ? branching(sample, starter) : undefined);
    setComparison('');
    setMove(undefined);
    setError('');
    document.querySelector('main')?.scrollTo({ top: 0 });
  }, [location, incoming]);
  const { liveAI } = usePreferences();
  const visitor = useVisitor();
  const [retry, refresh] = useState(0);
  useEffect(() => {
    if (!liveAI) {
      setLive(false);
      if (mode === 'ai') setMode('catalog');
      return;
    }
    setLive(undefined);
    const health = new AbortController();
    const timer = setTimeout(() => {
      health.abort();
      setLive(false);
    }, 4000);
    void providerAvailable(health.signal).then((ok) => {
      if (!health.signal.aborted) {
        clearTimeout(timer);
        setLive(ok);
      }
    });
    return () => {
      clearTimeout(timer);
      health.abort();
      request.current?.abort();
    };
  }, [retry, liveAI, visitor]);
  const submit = async () => {
    const question = prompt.trim();
    if (busy || loading || request.current || preview || (source === 'ai' && !live)) return;
    if (question.length < 2) return setError('Enter a topic or a question.');
    setError('');
    document.querySelector('main')?.scrollTo({ top: 0 });
    if (source === 'sample') return create(question);
    if (source === 'catalog') {
      const match = reviewed(question, path);
      if (match) {
        setMode('catalog');
        setPreview(path === 'full' ? branching(match, question) : match);
      } else
        setError(
          live
            ? 'Choose Live AI in Map source to generate a custom path.'
            : 'No starter path matches yet. Try one of the topics below or choose an editable outline.',
        );
      return;
    }
    if (!brief) {
      review(true);
      return;
    }
    setMode('ai');
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      const result = await requestExpeditionResult(
        phrase(question, move, comparison),
        path,
        controller.signal,
        readGuide(),
        { wonderverse: true, move: move ?? detectMove(question) },
      );
      if (result.origin !== 'provider')
        throw Error('Live AI did not respond. Choose starter lessons for reviewed content.');
      if (!controller.signal.aborted) setPreview(path === 'full' ? branching(result, question) : result);
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Try again.');
    } finally {
      request.current = null;
      setBusy(false);
    }
  };
  const open = () => {
    if (!preview) return;
    const world = makeWorld(preview, preview.expedition.plan?.originalGoal ?? prompt.trim());
    world.atlas = { version: 1, size };
    addWorld(world);
    navigate('/world/' + world.id);
  };
  const pick = (t: TopicCard) => {
    if (busy || loading) return;
    setPreview(undefined);
    setPrompt(t.prompt);
    if (source !== 'ai') setMode(reviewed(t.prompt, path) ? 'catalog' : live ? 'ai' : 'sample');
    setError('');
    document.querySelector('main')?.scrollTo({ top: 0 });
  };

  const routes = preview?.expedition.plan?.regions.filter((r) => /^route-[012]$/.test(r.id));
  const locked = busy || loading;
  if (brief && !preview) {
    const sample = source === 'catalog' && reviewed(prompt.trim(), path);
    const match = sample
      ? (path === 'full' ? branching(sample, prompt.trim()) : sample).expedition
      : undefined;
    return (
      <WorldBrief
        question={source === 'ai' ? phrase(prompt.trim(), move, comparison) : prompt.trim()}
        source={source}
        choose={(s) => {
          setMode(s);
          setError('');
        }}
        size={size}
        setSize={setSize}
        areaCounts={sizes}
        live={live}
        off={!liveAI}
        match={match}
        loading={loading}
        busy={busy}
        error={error || creationError || ''}
        notice=""
        edit={() => {
          review(false);
          setError('');
          requestAnimationFrame(() => document.querySelector<HTMLTextAreaElement>('textarea')?.focus());
        }}
        submit={submit}
        cancel={() => request.current?.abort()}
        recheck={() => refresh((v) => v + 1)}
      >
        <Settings teaching />
      </WorldBrief>
    );
  }
  return (
    <>
      <div className="mb-5">
        <h1 className="text-3xl font-bold sm:text-5xl">{preview ? 'Preview your map' : 'Create a world'}</h1>
        <p className="wf-muted mt-2">
          {preview
            ? 'Check the learning goal and stops before saving in this browser.'
            : 'Choose a quick path or explore a larger world at your own pace.'}
        </p>
      </div>
      {preview ? (
        <section className="wf-panel wf-preview p-5 sm:p-8" aria-live="polite">
          <p className="wf-label">
            <CheckCircle2 size={17} />
            {sourceLabel(preview.origin)} · {preview.expedition.modules.length} stops · About{' '}
            {preview.expedition.plan?.timeBudget ?? preview.expedition.modules.length * 3} min
          </p>
          <p className="mt-2 text-sm capitalize">
            {size} · {sizes[size]} {sizes[size] === 1 ? 'area' : 'connected areas'}
          </p>
          {sizes[size] > 1 && (
            <p className="text-sm">
              Lessons start at Home. Travel to the other regions through Places. Add activities there with a
              Beacon.
            </p>
          )}
          <h2 className="wf-heading mb-2 mt-3">{preview.expedition.title}</h2>
          <p className="max-w-3xl text-ink-700">{preview.expedition.objective}</p>
          {routes?.length === 3 ? (
            <section className="my-5">
              <h3 className="mb-3 font-semibold">Three routes open now</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {routes.map((route, i) => {
                  const Icon = activities[preview.expedition.modules[i].type].icon;
                  return (
                    <details key={route.id} className="rounded-2xl border border-forest/20 bg-sage-soft p-4">
                      <summary className="cursor-pointer">
                        <Icon className="mb-1 mr-2 inline" size={18} />
                        <b>{route.title}</b> · {route.conceptIds.length}
                      </summary>
                      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
                        {route.conceptIds.map((key) => (
                          <li key={key}>{preview.expedition.modules.find((m) => m.key === key)?.title}</li>
                        ))}
                      </ol>
                    </details>
                  );
                })}
              </div>
              <p className="mt-3 text-sm">
                All {preview.expedition.modules.length} activities are ready. Explore any route first. Use a
                Beacon later to add new material.
              </p>
            </section>
          ) : (
            <ol className="my-5 divide-y divide-forest/10 border-y border-forest/10">
              {preview.expedition.modules.map((m, i) => {
                const { label, icon: Icon } = activities[m.type];
                return (
                  <li key={m.key} className="flex items-center gap-3 py-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sage-soft font-semibold">
                      {i + 1}
                    </span>
                    <div className="flex flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <strong>{m.title}</strong>
                      <span className="flex items-center gap-1.5 text-sm text-ink-700">
                        <Icon size={16} />
                        {label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="mb-5 text-ink-700">
            {preview.origin === 'provider'
              ? 'AI can make mistakes. Check important claims as you learn.'
              : 'Reviewed material. No AI request.'}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Button onClick={open}>
              <Map size={17} />
              Open map
            </Button>
            <button
              className="wf-link"
              onClick={() => {
                setPreview(undefined);
                review(false);
              }}
            >
              Edit question
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="wf-panel wf-composer p-4 sm:p-7">
            <div className="wf-route-options">
              <div className="grid grid-cols-1 gap-4">
                <label className="text-sm font-semibold">
                  Map source
                  <select
                    className="wf-input mt-1"
                    aria-label="Map source"
                    value={source}
                    disabled={locked}
                    onChange={(e) => {
                      setMode(e.target.value as typeof source);
                      setError('');
                    }}
                  >
                    <option value="catalog">Reviewed starters</option>
                    <option value="ai" disabled={!live}>
                      Live AI · {live || (live === false ? 'Offline' : 'Checking…')}
                    </option>
                    <option value="sample">Editable outline</option>
                  </select>
                </label>
                {source !== 'sample' && (
                  <label className="text-sm font-semibold">
                    World size
                    <select
                      aria-label="World size"
                      className="wf-input mt-1"
                      value={size}
                      disabled={locked}
                      onChange={(e) => setSize(e.target.value as WorldSize)}
                    >
                      <option value="small">Small · quick path</option>
                      <option value="standard">Standard · branching</option>
                      <option value="large">Large · 4 areas</option>
                      <option value="massive">Massive · 36 areas</option>
                    </select>
                  </label>
                )}
              </div>
              <p className="wf-muted mt-3">
                {source === 'ai'
                  ? 'Your question and teaching preferences go to ' +
                    live +
                    '. Check facts before relying on them. Usage limits apply.'
                  : source === 'sample'
                    ? 'Open a local template or a classic outline you can edit. No AI request.'
                    : 'Choose a starter topic for a reviewed path. No AI request.'}
              </p>
              {source === 'ai' && !locked && (
                <div className="mt-3 text-sm">
                  <Settings teaching />
                </div>
              )}
              {live === false && !locked && (
                <button className="wf-link text-sm" onClick={() => refresh((n) => n + 1)}>
                  Check AI availability again
                </button>
              )}
            </div>
            <div className="min-w-0">
              <label htmlFor="wf-question" className="block text-lg font-bold">
                What would you like to learn?
              </label>
              {custom && !live && !mode && (
                <p className="mb-2 mt-1 text-sm text-ink-700" role="status">
                  {live === false
                    ? 'Custom AI is offline. Try an editable outline or choose a starter.'
                    : 'Checking Live AI for your question…'}
                </p>
              )}
              <textarea
                id="wf-question"
                className="wf-input mt-3 !p-4 sm:!text-lg"
                aria-label="Learning prompt"
                disabled={locked}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  setError('');
                }}
                onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && submit()}
                rows={3}
                maxLength={600}
                placeholder={
                  source === 'catalog'
                    ? 'Try “How does the brain learn?”'
                    : 'What would you like to understand?'
                }
              />
              {source === 'ai' && !locked && (
                <Thinking
                  comparison={comparison}
                  setComparison={setComparison}
                  value={move}
                  onChange={setMove}
                />
              )}
              {(error || creationError) && (
                <p role="alert" className="mt-3 rounded-xl bg-coral-soft p-3 text-[#833b26]">
                  {error || creationError}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {busy ? (
                  <>
                    <span className="flex items-center gap-2" role="status">
                      <InfinityBot mood="thinking" size={42} />
                      Waiting for a lesson from {live}…
                    </span>
                    <button className="wf-link" onClick={() => request.current?.abort()}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <Button onClick={submit} disabled={loading || (source === 'ai' && !live)} size="lg">
                      {source === 'ai' ? (
                        <Sparkles size={18} />
                      ) : source === 'sample' ? (
                        <PencilLine size={18} />
                      ) : (
                        <Map size={18} />
                      )}
                      {source === 'ai'
                        ? 'Review world'
                        : source === 'sample'
                          ? loading
                            ? 'Opening…'
                            : 'Open outline'
                          : 'Preview map'}
                    </Button>
                    {source === 'ai' && !locked && (
                      <button
                        className="wf-link"
                        onClick={() => {
                          setMode('catalog');
                          setError('');
                        }}
                      >
                        Browse reviewed starters
                      </button>
                    )}
                    {source !== 'ai' &&
                      (live ? (
                        <button
                          className="wf-link"
                          disabled={locked}
                          onClick={() => {
                            setMode('ai');
                            setError('');
                          }}
                        >
                          <Sparkles size={16} />
                          Use Live AI <ArrowRight size={16} />
                        </button>
                      ) : (
                        <span className="wf-muted">
                          {live === false ? 'Local mode · AI offline' : 'Checking AI availability…'}
                        </span>
                      ))}
                  </>
                )}
              </div>
            </div>
          </section>
          {!locked && (
            <>
              <h2 className="wf-heading wf-section mb-4 flex items-center gap-2">
                <Library size={23} />
                {source === 'ai'
                  ? 'Questions to adapt'
                  : source === 'sample'
                    ? 'Outline ideas'
                    : 'Reviewed starter topics'}
              </h2>
              <div className="wf-topics">
                {FEATURED.map((t) => (
                  <DiscoveryCard key={t.prompt} topic={t} onPick={pick} />
                ))}
              </div>
              <details className="wf-more mt-6">
                <summary className="cursor-pointer py-3 font-semibold">More ideas by subject</summary>
                <div role="group" aria-label="Topics" className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c, i) => (
                    <button
                      key={c.name}
                      aria-pressed={cat === i}
                      className={
                        'min-h-11 rounded-full px-4 text-sm font-semibold ' +
                        (cat === i
                          ? 'bg-forest text-ivory'
                          : 'border border-forest/20 bg-white hover:bg-sage-soft')
                      }
                      onClick={() => setCat(i)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {CATEGORIES[cat].topics.map((t) => (
                    <button
                      key={t.label}
                      className="wf-panel flex items-center gap-3 p-4 text-left font-semibold hover:!border-forest"
                      onClick={() => pick(t)}
                    >
                      <TopicIcon name={t.icon} size={21} />
                      {t.label}
                    </button>
                  ))}
                </div>
              </details>
            </>
          )}
        </>
      )}
    </>
  );
}
