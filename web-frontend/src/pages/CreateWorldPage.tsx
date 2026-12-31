import { usePreferences, useVisitor } from '../hooks/usePreferences';
import { WorldBrief } from '../dashboard/WorldBrief';
import { sizes, type WorldSize } from '../map/generation/atlas';
import { branching, defaults } from '../world/routes';
import { Customize, RouteMap } from '../dashboard/WorldOptions';
import { fromReading, fromWords, inquiryRoute, wordSample } from '../world/localStudy';
import Settings from '../common/Settings';
import RouteEditor from '../dashboard/RouteEditor';
import { questionDraft as draft } from '../dashboard/questionDraft';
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
import { reviewed, coversPrompt } from '../services/reviewed';
import {
  providerAvailable,
  levels, goals, type Level,
  parseExpedition,
  requestExpeditionResult,
  type ExpeditionPath,
  type ExpeditionResult,
} from '../services/expedition';
import { makeWorld, sourceLabel } from '../study/studyWorld';

export default function CreateWorldPage() {
  const { create, loading, creationError } = useCreateWorld();
  const [comparison, setComparison] = useState(draft.comparison);
  const [move, setMove] = useState<Move | undefined>(draft.move);
  const [prompt, setPrompt] = useState(draft.text);
  const [study, setStudy] = useState(draft.study);
  const [single, setSingle] = useState(draft.single);
  const saved = useRef(false);
  const [error, setError] = useState('');
  const location = useLocation();

  const [cat, setCat] = useState(0);
  const navigate = useNavigate();
  const { saveNewWorld } = useWorlds();
  const [live, setLive] = useState<string | false>();
  const [mode, setMode] = useState<'ai' | 'catalog' | 'sample' | undefined>(draft.source);
  const [size, setSize] = useState<WorldSize>(draft.size);
  const [settings, customize] = useState(defaults);
  const [level, selectLevel] = useState<Level>('beginner');
  const [goal, selectGoal] = useState<(typeof goals)[number]>('understand');
  const teaching = <div className="grid gap-3 text-sm">
    <label>Learning goal
      <select className="wf-input mt-1 capitalize" value={goal}
        onChange={e => selectGoal(e.target.value as typeof goal)}>
        {goals.map(g => <option key={g} value={g}>{g}</option>)}
      </select>
    </label>
    <label>Learning level
      <select className="wf-input mt-1 capitalize" value={level}
        onChange={e => selectLevel(e.target.value as Level)}>
        {levels.map(l => <option value={l} key={l}>{l}</option>)}
      </select>
    </label>
    <Settings teaching />
  </div>;
  const [words, setWords] = useState<string>();
  const [reading, setReading] = useState(false);
  const fileVersion = useRef(0);
  const usingWords = words !== undefined;
  const [offerPractice, offer] = useState(false);
  const path: ExpeditionPath = single || size === 'small' ? 'quick' : 'full';
  const topics = single || /\b(?:mini[- ]?max|min[- ]max|game trees?)\b/i.test(prompt) ? undefined :
    path === 'quick' ? 1 : settings.branches || 2;
  const [brief, review] = useState(false);
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  const [preview, setPreview] = useState<ExpeditionResult>();
  // Route state can suggest a source, but never triggers a network generation.
  const incoming = location.state?.bytePrompt;
  const source = mode ?? 'catalog';
  useEffect(() => {
    const starter = location.state?.starter;
    const local = typeof starter === 'string';
    if (!local && typeof incoming !== 'string') return;
    const one = !!location.state?.single;
    setSingle(one);
    setStudy(one || draft.study);
    setMode('catalog');
    setWords(undefined);
    setPrompt(local ? starter : incoming);
    setSize(local || one ? 'small' : draft.size);
    review(false);
    const sample = local && reviewed(starter, 'quick');
    setPreview(sample || undefined);
    if (!location.state?.fromHome) {
      setComparison('');
      setMove(undefined);
    }
    setError('');
    document.querySelector('main')?.scrollTo({ top: 0 });
    if (!local) {
      const cursor = draft.cursor;
      const frame = requestAnimationFrame(() => {
        const input = document.querySelector<HTMLTextAreaElement>('#wf-question');
        input?.focus({preventScroll:true});
        input?.setSelectionRange(cursor,cursor);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [location, incoming]);
  useEffect(() => {
    Object.assign(draft, {text: prompt, size, single, study, move, comparison, source: mode});
  }, [prompt, size, single, study, move, comparison, mode]);
  const { liveAI } = usePreferences();
  const visitor = useVisitor();
  const [retry, refresh] = useState(0);
  useEffect(() => {
    if (!liveAI) {
      setLive(false);
      setMode(current => current === 'ai' ? 'catalog' : current);
      review(false);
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
  const practice = () => {
    try {
      const example = inquiryRoute(prompt.trim(), path);
      if (single) {
        const expedition = example.expedition;
        setPreview({...example, expedition: parseExpedition({...expedition, modules: expedition.modules.slice(0,1), connections: []})});
      } else setPreview(branching(example, prompt.trim(), settings, path === 'quick'));
      setError('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Check the question.'); }
  };
  const submit = async () => {
    const question = prompt.trim();
    if (busy || loading || request.current || preview || (source === 'ai' && !live)) return;
    if (usingWords) {
      try {
        const result = reading ? fromReading(words) : fromWords(words);
        setPreview(branching(result, result.expedition.title, settings));
        setError('');
        document.querySelector('main')?.scrollTo({ top: 0 });
      } catch (err) { setError(err instanceof Error ? err.message : 'Check the word list.'); }
      return;
    }
    if (question.length < 2) return setError('Enter a topic or a question.');
    setError('');
    document.querySelector('main')?.scrollTo({ top: 0 });
    const effective = source === 'ai' ? phrase(question, move, comparison) : question;
    if ([...effective].length > 600) return setError('Shorten the question and comparison to 600 characters before continuing.');
    if (source === 'sample') return create(question);
    if (source === 'catalog') {
      if (/<\s*\/?[a-z][^>]*>|javascript\s*:|\x00/i.test(question)) return setError('Use plain text in your question.');
      const match = reviewed(question, path);
      // A broad catalog keyword is only a suggestion. Route a more specific
      // question to the explicit live review before spending any credits.
      if (live && (!match || !coversPrompt(question,match)) && !brief) {
        setMode('ai');
        review(true);
        return;
      }
      offer(!match);
      if (match) {
        setMode('catalog');
        if (single) {
          const first = match.expedition.modules[0];
          setPreview({...match, expedition: parseExpedition({...match.expedition, plan: undefined,
            modules: [first], connections: [], objective: first.title})});
        } else setPreview(branching(match, question, settings, path === 'quick'));
      } else
        setError(
          live
            ? 'Choose Live AI in Map source to generate a custom path.'
            : 'No reviewed lesson matches yet. You can investigate with your own sources offline. This exercise won’t generate an answer.',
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
        { ...(single ? { activity: 'overview' as const } : { wonderverse: true as const, topics }),
          ...(level !== 'beginner' ? {level} : {}), ...(goal !== 'understand' ? {goal} : {}),
          move: move ?? detectMove(question) },
      );
      if (single && (result.expedition.modules.length !== 1 || result.expedition.modules[0].type !== 'overview'))
        throw Error('Expected one lesson. Review the question and try again.');
      if (result.origin !== 'provider')
        throw Error('Live AI did not respond. Choose starter lessons for reviewed content.');
      if (!controller.signal.aborted) setPreview(single ? result : branching(result, question, settings, path === 'quick'));
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Try again.');
    } finally {
      request.current = null;
      setBusy(false);
    }
  };
  const open = () => {
    if (!preview || saved.current) return;
    saved.current = true;
    const world = makeWorld(preview, usingWords ? preview.expedition.title : prompt.trim());
    world.atlas = { version: 1, size };
    if (!settings.story && !single) world.story = { off: true };
    const problem = saveNewWorld(world);
    if (problem) { saved.current = false; setError(problem); return; }
    navigate('/world/' + world.id + (study ? '?stop=' + encodeURIComponent(world.modules[0].id) + '&study=1' : ''));
  };
  const pick = (t: TopicCard) => {
    if (busy || loading) return;
    setPreview(undefined);
    setWords(undefined);
    offer(false);
    setPrompt(t.prompt);
    if (source !== 'ai') setMode('catalog');
    setError('');
    document.querySelector('main')?.scrollTo({ top: 0 });
  };


  const locked = busy || loading;
  if (brief && !preview) {
    const sample = source === 'catalog' && reviewed(prompt.trim(), path);
    const match = sample
      ? branching(sample, prompt.trim(), settings, path === 'quick').expedition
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
        single={single}
        topics={topics}
        areaCounts={sizes}
        live={live}
        off={!liveAI}
        match={match}
        loading={loading}
        busy={busy}
        error={error || creationError || ''}
        notice=""
        offline={practice}
        edit={() => {
          review(false);
          setError('');
          requestAnimationFrame(() => document.querySelector<HTMLTextAreaElement>('textarea')?.focus());
        }}
        submit={submit}
        cancel={() => request.current?.abort()}
        recheck={() => refresh((v) => v + 1)}
      >
        {teaching}
        {!single && <Customize value={settings} change={customize} compact={path === 'quick'} disabled={locked} />}
      </WorldBrief>
    );
  }
  return (
    <>
      <div className="mb-5">
        <h1 className="text-3xl font-bold sm:text-5xl">{preview ? 'Your plan' : 'Create a world'}</h1>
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
            {sourceLabel(preview.origin)} · {preview.expedition.modules.length} {preview.expedition.modules.length === 1 ? 'stop' : 'stops'} · About{' '}
            {preview.expedition.plan?.timeBudget ?? preview.expedition.modules.length * 3} min
          </p>
          <p className="mt-2 text-sm capitalize">
            {single ? 'Single' : size} · {preview.expedition.difficulty} · {sizes[size]} {sizes[size] === 1 ? 'area' : 'connected areas'}
          </p>
          {!study && preview.expedition.modules.length > 1 && <RouteMap result={preview} prompt={usingWords ? preview.expedition.title : prompt.trim()} />}
          {preview.origin === 'reviewed' && <>
            {!coversPrompt(prompt,preview) && <p className="text-sm">Related starter · This prepared path may cover only part of your question.</p>}
            <button type="button" className="wf-link min-h-11" onClick={practice}>Investigate my exact question with my own sources</button>
            {live && <button type="button" className="wf-link min-h-11" onClick={()=>{
              setPreview(undefined); setMode('ai'); review(true);
            }}>Review my exact question for Live AI</button>}
          </>}
          {sizes[size] > 1 && (
            <p className="text-sm">
              Lessons start at Home. Travel to the other regions through Places. Add activities there with a
              Wonderseed.
            </p>
          )}
          {error && <p role="alert">{error}</p>}
          <RouteEditor result={preview} change={setPreview} question={usingWords ? preview.expedition.title : prompt}
            study={study} setStudy={setStudy} open={open} edit={() => {
              setPreview(undefined);
              review(false);
              requestAnimationFrame(() => document.getElementById('wf-question')?.focus());
            }} />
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
                    value={usingWords ? reading ? 'reading' : 'words' : source}
                    disabled={locked}
                    onChange={(e) => {
                      fileVersion.current++;
                      setReading(e.target.value === 'reading');
                      const vocab = e.target.value === 'words' || e.target.value === 'reading';
                      if (vocab) {
                        setSize('standard');
                        setSingle(false);
                        setStudy(false);
                      }
                      setWords(vocab ? '' : undefined);
                      setMode(vocab ? 'catalog' : e.target.value as typeof source);
                      offer(false);
                      setError('');
                    }}
                  >
                    <option value="catalog">Reviewed starters</option>
                    <option value="words">My vocabulary list</option>
                    <option value="reading">My reading passages</option>
                    <option value="ai" disabled={!live}>
                      Live AI · {live || (live === false ? 'Offline' : 'Checking…')}
                    </option>
                    <option value="sample">Editable outline</option>
                  </select>
                </label>
                {source !== 'sample' && !usingWords && (
                  <label className="text-sm font-semibold">
                    Starting route
                    <select
                      aria-label="World size"
                      className="wf-input mt-1"
                      value={single ? "single" : size}
                      disabled={locked}
                      onChange={(e) => {
                        const one = e.target.value === 'single';
                        setSingle(one);
                        setStudy(one);
                        setSize(one ? 'small' : e.target.value as WorldSize);
                      }}
                    >
                      <option value="single">Single · one lesson</option>
                      <option value="small">Small · quick path</option>
                      <option value="standard">Standard · topic branches</option>
                      <option value="large">Large · 4 areas to explore</option>
                      <option value="massive">Massive · 36 areas to explore</option>
                    </select>
                  </label>
                )}
              </div>
              <p className="wf-muted mt-3">
                {usingWords ? reading ? 'Local reading and recall. Saving stores these passages in this browser.' : 'One topic per group. Your list stays in this browser.' : source === 'ai'
                  ? 'Your question and teaching preferences go to ' +
                    live +
                    '. Check facts before relying on them. Usage limits apply.'
                  : source === 'sample'
                    ? 'Open a local template or a classic outline you can edit. No AI request.'
                    : 'Choose a starter topic for a reviewed path. No AI request.'}
              </p>
              {source !== 'sample' && !single && (
                <Customize value={settings} change={customize} compact={path === 'quick'} disabled={locked} />
              )}
              {source === 'ai' && !locked && (
                <div className="mt-3 text-sm">
                  {teaching}
                </div>
              )}
              {live === false && !locked && !usingWords && (
                <button className="wf-link text-sm" onClick={() => refresh((n) => n + 1)}>
                  Check AI availability again
                </button>
              )}
            </div>
            <div className="min-w-0">
              <label htmlFor="wf-question" className="block text-lg font-bold">
                {usingWords ? reading ? 'What are you reading?' : 'Which words are you learning?' : 'What would you like to learn?'}
              </label>
              <textarea
                id="wf-question"
                onSelect={e => { draft.cursor = e.currentTarget.selectionStart; }}
                aria-describedby="wf-limit"
                className="wf-input mt-3 !p-4 sm:!text-lg"
                aria-label={usingWords ? reading ? 'Reading passages' : 'Vocabulary list' : 'Learning prompt'}
                disabled={locked}
                value={words ?? prompt}
                onChange={(e) => {
                  if (usingWords) { fileVersion.current++; setWords(e.target.value); }
                  else setPrompt(e.target.value);
                  offer(false);
                  const input = e.currentTarget;
                  input.style.height = 'auto';
                  input.style.height = Math.min(300, Math.max(114, input.scrollHeight + 2)) + 'px';
                  setError('');
                }}
                onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); if (!e.repeat) void submit(); } }}
                rows={usingWords ? 8 : 3}
                maxLength={usingWords ? 12000 : 600}
                placeholder={
                  usingWords ? reading ? 'Paste a short reading here. Separate paragraphs with blank lines.' : wordSample : source === 'catalog'
                    ? 'Try “How does the brain learn?”'
                    : 'What would you like to understand?'
                }
              />
              <p className="wf-muted text-sm mt-2" id="wf-limit">{usingWords ? reading ? 'Up to 20 paragraphs of 600 characters each.' : 'Use # for a topic, then 2–12 lines of word = meaning | optional example.' : prompt.length + ' / 600'} · Ctrl or ⌘ + Enter to {source === 'sample' ? 'open outline' : 'preview'}</p>
              {usingWords && <div className="mt-2 flex flex-wrap items-center gap-4">
                {!reading && !words && <button type="button" className="wf-link" onClick={() => setWords(wordSample)}>Try example words</button>}
                {words && <button type="button" className="wf-link" onClick={()=>{fileVersion.current++;setWords('');setError('');}}>Clear text</button>}
                <label className="wf-link cursor-pointer">Open text file
                  <input className="sr-only" type="file" accept=".txt,text/plain" onChange={async e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    e.target.value = '';
                    if (file.size > 48000 || !/\.txt$/i.test(file.name)) return setError('Choose a small .txt file.');
                    try {
                      const token = ++fileVersion.current;
                      const content = new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
                      if (token !== fileVersion.current) return;
                      if (content.length > 12000 || content.includes('\u0000')) return setError('Use plain text up to 12,000 characters.');
                      setWords(content);
                      setError('');
                    } catch { setError('Unable to read this file. Paste the words instead.'); }
                  }} />
                </label>
              </div>}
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
              {offerPractice && source === 'catalog' && !usingWords &&
                <button className="wf-link min-h-11" onClick={practice}>Preview an offline research exercise</button>}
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
                          : 'Preview plan'}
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
                    {source !== 'ai' && !usingWords &&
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
          {!locked && !usingWords && (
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
