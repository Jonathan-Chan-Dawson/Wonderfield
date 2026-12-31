import ExplanationRetry from './ExplanationRetry';
import PracticeLauncher from './PracticeLauncher';
import { useTeachingSupport } from '../hooks/useTeachingSupport';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Copy, Layers, Search, Sparkles } from 'lucide-react';
import { library, normalize, startAt, terms, type Deck } from './library';
import { readGuide, followUpContext } from '../services/guide';
import { usePreferences } from '../hooks/usePreferences';
import { requestStudyModule, oneSentence, hintOnly, type ExpeditionModule } from '../services/expedition';
import { detectMove } from '../common/Thinking';
import { uid } from '../utils/format';
import { useWorlds } from '../hooks/useWorlds';
import { useStudyAudio } from '../audio';
import Sheet from './Sheet';
import Study from './Study';
import { TermPractice } from './TermPractice';
import { PracticeShelf } from './PracticeShelf';
import './library.css';

function FollowUp({ initial, cards, play }: { initial: string; cards: boolean; play: (d: Deck) => void }) {
  const { liveAI } = usePreferences();
  const support = useTeachingSupport();
  const compatible = support?.standalone !== false;
  const [draft, write] = useState(initial.slice(0, 600));
  const [context, include] = useState('');
  const [hint, giveHint] = useState(false);
  const [reply, answer] = useState<Extract<ExpeditionModule, { type: 'overview' }>>();
  const [error, report] = useState('');
  const flight = useRef<AbortController>();
  const [busy, wait] = useState(false);
  useEffect(() => () => flight.current?.abort(), []);
  function cancel() {
    flight.current?.abort();
    flight.current = undefined;
    wait(false);
    report('Canceled. Your question is still here. The provider may have received it.');
  }
  const question = hint && !hintOnly(draft) ? 'Hint only: ' + draft.trim() : draft.trim();
  async function submit() {
    if (flight.current || !draft.trim() || !liveAI) return;
    const controller = new AbortController();
    flight.current = controller;
    wait(true);
    report('');
    answer(undefined);
    try {
      // The public prompt is the only learner text sent. No world, note,
      // card response, gameplay state or practice score enters this request.
      const requestId = uid('study').replace('_', '-');
      const activity = cards ? 'flashcards' : 'overview';
      const { module } = await requestStudyModule(question, activity, controller.signal, {
        guide: readGuide(),
        move: detectMove(question),
        context: context.trim() || undefined,
      });
      if (controller.signal.aborted) return;
      if (module.type === 'flashcards')
        play({
          id: requestId,
          topic: module.title,
          source: 'Live AI · Check important details',
          module,
        });
      else if (module.type === 'overview') answer(module);
    } catch {
      if (!controller.signal.aborted)
        report(
          'Live AI is unavailable or returned an incomplete answer. You can retry or use the local catalog.',
        );
    } finally {
      if (flight.current === controller) {
        flight.current = undefined;
        wait(false);
      }
    }
  }
  return (
    <div className="study-question">
      <label>
        {cards ? 'What should the cards cover?' : 'Your question'}
        <textarea
          maxLength={600}
          rows={3}
          value={draft}
          disabled={busy}
          onChange={(e) => {
            write(e.target.value);
            report('');
            answer(undefined);
          }}
        />
      </label>
      {!cards && initial && (
        <div className="study-suggest">
          <button
            onClick={() => {
              write(('Show a counterexample. ' + initial).slice(0, 600));
              answer(undefined);
            }}
            disabled={busy}
          >
            Counterexample
          </button>
          <button
            onClick={() => {
              write(('Compare two easily confused ideas. ' + initial).slice(0, 600));
              answer(undefined);
            }}
            disabled={busy}
          >
            Compare ideas
          </button>
        </div>
      )}
      {!cards && (
        <label>
          <input
            type="checkbox"
            checked={hint}
            disabled={busy}
            onChange={(e) => {
              giveHint(e.target.checked);
              answer(undefined);
            }}
          />{' '}
          Hint only
        </label>
      )}
      {context && (
        <label>
          Selected context
          <textarea
            aria-label="Selected context"
            maxLength={600}
            disabled={busy}
            value={context}
            onChange={(e) => {
              include(e.target.value);
              answer(undefined);
            }}
          />
          <button type="button" disabled={busy} onClick={() => include('')}>
            Remove context
          </button>
        </label>
      )}
      <p>
        {!compatible
          ? 'This server needs an update for direct study. You can use reviewed cards and definitions offline.'
          : liveAI
            ? 'Your question, teaching choices and any selected excerpt go to the provider. A request may use credits.'
            : 'Live AI is off in Settings.'}
      </p>
      {busy ? (
        <button onClick={cancel}>Cancel request</button>
      ) : (
        <button className="study-cta" disabled={!compatible || !liveAI || !draft.trim()} onClick={submit}>
          <Sparkles size={17} />
          {cards ? 'Create with live AI' : hint ? 'Get hint' : 'Ask live AI'}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {reply && (
        <section role="status">
          <small>Live AI · Check important details</small>
          <h3>{hint || hintOnly(draft) ? 'Hint' : reply.title}</h3>
          <p>{reply.config.introduction}</p>
          {!hint &&
            !hintOnly(draft) &&
            !oneSentence(draft) &&
            reply.config.sections.map((s, i) => (
              <div key={i}>
                <h4>{s.heading}</h4>
                <p>{s.body}</p>
                <blockquote>{s.example}</blockquote>
              </div>
            ))}
          <button
            type="button"
            onClick={() => {
              include(followUpContext(draft, context, reply.config.introduction, hint || hintOnly(draft)));
              write('');
              answer(undefined);
            }}
          >
            Ask a follow-up
          </button>
        </section>
      )}
      {reply && (
        <ExplanationRetry
          question={question}
          answer={reply.config.introduction}
          move={detectMove(question)}
          strategies={liveAI ? support?.strategies : undefined}
        />
      )}
    </div>
  );
}

export default function StudyLibrary() {
  const { worlds } = useWorlds();
  const [params, setParams] = useSearchParams();
  const decks = useMemo(() => library(worlds), [worlds]);
  const entries = useMemo(() => terms(decks), [decks]);
  const cards = params.has('deck');
  const [query, setQuery] = useState(() => params.get('term')?.slice(0, 120) ?? '');
  const [deck, play] = useState<Deck | undefined>(() => decks.find((d) => d.id === params.get('deck')));
  const [draft, ask] = useState<string>();
  const [limit, more] = useState(8);
  const q = normalize(query);
  const matches = entries
    .filter((e) => e.search.includes(q))
    .sort(
      (a, b) =>
        Number(b.search === q) - Number(a.search === q) ||
        a.search.indexOf(q) - b.search.indexOf(q) ||
        a.term.localeCompare(b.term),
    );
  const list = decks.filter(
    (d) => normalize(d.topic + ' ' + d.module.title).includes(q) || matches.some((m) => m.deck === d),
  );
  const count = cards ? list.length : matches.length + Number(q === 'bank');
  useStudyAudio(!!deck);
  useEffect(() => {
    const old = document.title;
    document.title = (cards ? 'Flashcards' : 'Definitions') + ' · Wonderfield';
    return () => {
      document.title = old;
    };
  }, [cards]);
  function switchMode(next: boolean) {
    setParams(next ? { deck: '' } : {});
    more(8);
    setQuery('');
    ask(undefined);
  }
  function close() {
    play(undefined);
    if (params.get('deck')) setParams({ deck: '' }, { replace: true });
  }
  function question(term: string, topic: string) {
    ask('Can you explain ' + term + ' in ' + topic + ' with a different example?');
  }
  const prompt = cards
    ? 'Make a short deck of flashcards about '
    : 'Define this term in plain language with an example. The term is ';
  return (
    <main className="study-library">
      <div className="study-wrap">
        <Link to="/">
          <ArrowLeft size={18} />
          Wonderfield
        </Link>
        <nav aria-label="Study tools">
          <button aria-pressed={!cards} onClick={() => switchMode(false)}>
            <BookOpen size={19} />
            Definitions
          </button>
          <button aria-pressed={cards} onClick={() => switchMode(true)}>
            <Layers size={19} />
            Flashcards
          </button>
        </nav>
        <h1>{cards ? 'Practice a deck' : 'Look up a term'}</h1>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (cards && list[0]) play(list[0]);
          }}
        >
          <Search aria-hidden size={23} />
          <input
            aria-label={cards ? 'Find flashcards' : 'Search definitions'}
            type="search"
            value={query}
            maxLength={120}
            onChange={(e) => {
              setQuery(e.target.value);
              more(8);
            }}
            placeholder={cards ? 'Search by subject or term' : 'Try “orbit” or “variable”'}
          />
        </form>
        <div className="study-results">
          <p role="status">
            {count} {cards ? (count === 1 ? 'deck' : 'decks') : count === 1 ? 'entry' : 'entries'}
          </p>
          <button onClick={() => ask(query.trim() ? prompt + query.trim() : '')}>
            <Sparkles size={16} />
            {cards ? 'Create with AI' : 'Ask a question'}
          </button>
        </div>
        {!cards && <PracticeShelf key={q === 'bank' ? 'bank' : params.get('lab') ?? 'default'}
          requested={q === 'bank' ? 'bank' : params.get('lab') ?? ''} />}
        <PracticeLauncher />
        {count === 0 && (cards || q !== 'bank') && (
          <section className="study-result">
            <h2>No local match</h2>
            <p>Try a shorter search or open a draft for live AI.</p>
            <button onClick={() => setQuery('')}>Clear search</button>
          </section>
        )}
        {cards ? (
          <div className="study-decks">
            {list.map((d) => (
              <button key={d.id} onClick={() => play(d)}>
                <small>
                  {d.topic} · {d.source}
                </small>
                <strong>{d.module.title.replace(/ flashcards$/i, '')}</strong>
                <span>
                  <Copy size={16} />
                  {d.module.config.cards.length} cards <ArrowRight size={18} />
                </span>
              </button>
            ))}
          </div>
        ) : (
          matches.slice(0, limit).map(({ term, body, example, deck: d, index }) => (
            <section className="study-result" key={d.id + ':' + index}>
              <small>
                {d.topic} · {d.source}
              </small>
              <h2>{term}</h2>
              <p>
                {body}
                {/[.!?]$/.test(body) ? '' : '.'}
              </p>
              {example && (
                <blockquote>
                  <b>Example</b>
                  <br />
                  {example}
                </blockquote>
              )}
              {d.source === 'Reviewed catalog' && q === normalize(term) && <TermPractice term={q} />}
              <div>
                <button onClick={() => play(startAt(d, index))}>
                  <Layers size={17} />
                  Practice this deck
                </button>
                <button onClick={() => question(term, d.topic)}>
                  Ask about this <ChevronRight size={17} />
                </button>
              </div>
            </section>
          ))
        )}
        {!cards && count > limit && (
          <button className="study-cta" onClick={() => more(limit + 12)}>
            Show more
          </button>
        )}
        {deck && (
          <Sheet title={deck.module.title.replace(/ flashcards$/i, '')} close={close}>
            <p className="mb-3 text-sm">{deck.source} · Independent practice</p>
            <Study module={deck.module} done={false} onDone={close} />
            <button
              className="mt-3 min-h-11 font-semibold underline"
              onClick={() => question(deck.module.title, deck.topic)}
            >
              Ask about this deck
            </button>
          </Sheet>
        )}
        {draft !== undefined && (
          <Sheet title={cards && !deck ? 'Create a deck' : 'Ask a question'} close={() => ask(undefined)}>
            <FollowUp
              initial={draft}
              cards={cards && !deck}
              play={(d) => {
                ask(undefined);
                play(d);
              }}
            />
          </Sheet>
        )}
      </div>
    </main>
  );
}
