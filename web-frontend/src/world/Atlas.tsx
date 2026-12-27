import { useState } from 'react';
import { Cloud, Compass, DoorOpen, Mountain, Radio, Snowflake, Eclipse, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWorlds } from '../hooks/useWorlds';
import type { World } from '../types';
import {
  activeEffect,
  advance,
  beginEncounter,
  encounters,
  finishEncounter,
  phase,
  type Effect,
} from './events';
import { nextModule, statusOf } from '../utils/world';

type GuideProps = { world: World; travel: (id: string) => void };
const layers = [
  ['Surface', Compass],
  ['Sky atlas', Cloud],
  ['Cave', Mountain],
] as const;
const signals = {
  thaw: { name: 'Thaw', icon: Snowflake },
  eclipse: { name: 'Eclipse', icon: Eclipse },
  signal: { name: 'Signal storm', icon: Radio },
};

function Encounter({ world: w, travel, effect }: GuideProps & { effect: Effect }) {
  const { updateWorld } = useWorlds();
  const [mistake, setMistake] = useState(false);
  const [note, setNote] = useState('');
  const stops = w.modules.filter((m) => m.completed);
  const first = stops[0],
    last = stops[stops.length - 1];
  const { name, icon: Icon } = signals[effect];
  const done = w.event?.aftermath;
  const finish = () => updateWorld(w.id, (prev) => finishEncounter(prev, note));

  return (
    <>
      <strong className="flex items-center gap-2 text-lime">
        <Icon size={19} aria-hidden />
        {name}
      </strong>
      {done ? (
        <div role="status">
          {effect === 'thaw' ? (
            'The archive is open. You can return to this review from the sky atlas.'
          ) : effect === 'eclipse' ? (
            'Both records describe the same minute. The beacon cannot be both lit and dark. A third source could help you decide which to trust.'
          ) : (
            <>
              Connection saved in this world.{' '}
              <p className="mt-2 border-l-2 border-lime pl-3">{w.event?.connection?.note}</p>
            </>
          )}
        </div>
      ) : effect === 'thaw' ? (
        <>
          <p>
            The relay warms the ice. Inside the archive, a page from <b>{first.title}</b> has thawed. What can
            you recall before you open it?
          </p>
          <button
            className="verse-action"
            onClick={() => {
              finish();
              travel(first.id);
            }}
          >
            Open review
          </button>
        </>
      ) : effect === 'eclipse' ? (
        <>
          <p>A second outline crosses the sun. Compare two fictional records from the same tower.</p>
          <div className="space-y-1 rounded-xl bg-white/10 p-3">
            <p>
              <b>Keeper</b> · The beacon was dark at noon.
            </p>
            <p>
              <b>Scout</b> · At noon the beacon was lit, but the gate was shut.
            </p>
          </div>
          <p>Which detail do the records disagree on?</p>
          <div className="flex flex-wrap gap-2">
            <button className="verse-action" onClick={() => setMistake(true)}>
              The gate
            </button>
            <button className="verse-action" onClick={finish}>
              The beacon
            </button>
          </div>
          {mistake && (
            <p role="status">Only the scout mentions the gate. Look for a detail in both accounts.</p>
          )}
        </>
      ) : (
        <>
          <p>
            Two towers are in sync. How does one idea from <b>{first.title}</b> connect to <b>{last.title}</b>
            ?
          </p>
          <label className="block">
            Your connection · Ungraded
            <textarea
              rows={3}
              maxLength={400}
              className="mt-1 block w-full rounded-xl bg-ivory p-3 text-forest"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="They both involve… but differ in…"
            />
          </label>
          <button className="verse-action disabled:opacity-60" disabled={!note.trim()} onClick={finish}>
            {w.event?.connection ? 'Replace saved connection' : 'Save connection'}
          </button>
        </>
      )}
      <button
        className="block min-h-11 underline underline-offset-4"
        onClick={() => updateWorld(w.id, (prev) => advance(prev, 'dismiss'))}
      >
        {done ? 'Back to Skywatch' : 'Dismiss'}
      </button>
    </>
  );
}

function Skywatch({ world: w, travel }: GuideProps) {
  const { updateWorld } = useWorlds();
  const event = phase(w);
  const effect = activeEffect(w);
  const available = encounters(w);
  if (event === 'calm') return null;
  const run = (action: Parameters<typeof advance>[1]) => updateWorld(w.id, (prev) => advance(prev, action));
  const link = w.event?.connection;
  const source = w.modules.find((m) => m.id === link?.from && m.completed);
  const target = w.modules.find((m) => m.id === link?.to && m.completed);

  return (
    <section aria-label="Skywatch" className="space-y-3 rounded-2xl bg-forest p-4 text-ivory">
      {effect ? (
        <Encounter key={effect} world={w} travel={travel} effect={effect} />
      ) : (
        <>
          <strong className="flex items-center gap-2 text-lime">
            <Sparkles size={18} aria-hidden />
            Skywatch · {event === 'cooldown' ? 'Optional events' : event}
          </strong>
          <p aria-live="polite">
            {
              {
                warning: 'A shadow passes over open land. Follow its arc?',
                impact: 'A meteor has landed away from the road. Something shines in the crater.',
                aftermath:
                  'A piece of glass holds two overlapping maps. What idea from your first stop could explain your last?',
                cooldown: w.event?.recovered ? 'Recovered · A map etched on glass.' : 'The sky is quiet.',
              }[event]
            }
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {available.map((key) => {
              const { name, icon: Icon } = signals[key];
              return (
                <button
                  key={key}
                  className="verse-action"
                  onClick={() => updateWorld(w.id, (prev) => beginEncounter(prev, key))}
                >
                  <Icon size={17} aria-hidden />
                  {w.event?.seen?.includes(key) ? 'Replay ' : ''}
                  {name}
                </button>
              );
            })}
            <button
              className={event === 'cooldown' ? 'min-h-11 px-1 underline underline-offset-4' : 'verse-action'}
              onClick={() => run(event === 'cooldown' ? 'replay' : 'next')}
            >
              {
                {
                  warning: 'Watch impact',
                  impact: 'Recover artifact',
                  aftermath: 'Keep field note',
                  cooldown: 'Replay meteor',
                }[event]
              }
            </button>
            {event !== 'cooldown' && (
              <button className="min-h-11 px-2 underline underline-offset-4" onClick={() => run('dismiss')}>
                Dismiss
              </button>
            )}
          </div>
          {event === 'cooldown' && !available.includes('signal') && (
            <p className="text-sm">Complete a second stop to hear the signal storm.</p>
          )}
          {event === 'cooldown' && link && source && target && (
            <details>
              <summary className="cursor-pointer">Your last connection</summary>
              <p className="mt-2">
                <b>
                  {source.title} · {target.title}
                </b>
              </p>
              <p>{link.note}</p>
            </details>
          )}
        </>
      )}
    </section>
  );
}

// Even a short expedition without a quiz can offer one ungraded recall prompt.
function CaveRecall({ world }: { world: World }) {
  const modules = world.expedition!.expedition.modules;
  const card = modules.find((m) => m.type === 'flashcards')?.config.cards[0];
  const section = modules.find((m) => m.type === 'overview')?.config.sections[0];
  const scores = modules.find((m) => m.type === 'minimax')?.config.scores;
  const prompt = card
    ? card.front
    : section
      ? 'Explain “' + section.heading + '” in your own words.'
      : scores
        ? 'An opponent picks the lower score. What can you guarantee from ' +
          scores[0] +
          ' and ' +
          scores[1] +
          '?'
        : null;
  const reference = card?.back ?? section?.body ?? (scores && String(Math.min(scores[0], scores[1])));
  if (!prompt || !reference) return <p>Find a quiz to open the recall challenge.</p>;
  return (
    <section className="space-y-3">
      <strong>Recall challenge · Ungraded</strong>
      <p>{prompt}</p>
      <details className="rounded-xl bg-white px-3">
        <summary className="cursor-pointer py-3 font-semibold">Compare your answer</summary>
        <p className="pb-3">{reference}</p>
      </details>
    </section>
  );
}

export default function Atlas({ world: w, travel }: GuideProps) {
  const { worlds, updateWorld } = useWorlds();
  const [layer, visit] = useState<(typeof layers)[number][0]>('Surface');
  const [choice, answer] = useState<number>();
  const quiz = w.expedition!.expedition.modules.find((m) => m.type === 'quiz');
  const q = quiz?.type === 'quiz' ? quiz.config.questions[0] : undefined;
  const next = nextModule(w);
  const scenario = w.scenario ?? 'restoration';
  const other = worlds.find((x) => x.id !== w.id);
  return (
    <div className="space-y-3 border-b border-forest/20 pb-4">
      <div
        role="group"
        aria-label="Map layer"
        className="grid grid-cols-[1fr_1.2fr_0.8fr] gap-1 rounded-2xl bg-sage-soft p-1"
      >
        {layers.map(([s, Icon]) => (
          <button
            className="flex min-h-11 items-center justify-center gap-1 rounded-xl text-sm font-semibold aria-[pressed=false]:hover:bg-white aria-pressed:bg-forest aria-pressed:text-white sm:gap-2 sm:text-base"
            key={s}
            aria-pressed={s === layer}
            onClick={() => visit(s)}
          >
            <Icon aria-hidden size={17} className="hidden min-[360px]:block" />
            {s}
          </button>
        ))}
      </div>
      {layer === 'Surface' ? (
        <>
          <label className="flex flex-wrap items-center justify-between gap-2 font-semibold">
            Scenario
            <select
              className="min-h-11 rounded-xl border border-sage bg-white px-3"
              value={scenario}
              onChange={(e) => {
                const scenario = e.currentTarget.value as World['scenario'];
                updateWorld(w.id, (prev) => ({ ...prev, scenario }));
              }}
            >
              <option value="restoration">Restoration</option>
              <option value="expedition">Expedition</option>
            </select>
          </label>
          <p>
            {next ? (
              <>
                {scenario === 'restoration' ? 'Restore the lights at ' : 'Chart a route to '}
                <b>{next.title}</b>.
              </>
            ) : (
              'Every stop is marked. Discover a new connection.'
            )}
          </p>
          <Skywatch world={w} travel={travel} />
        </>
      ) : layer === 'Sky atlas' ? (
        <>
          <strong>Fast travel · Open a stop directly</strong>
          <div className="divide-y divide-sage-soft rounded-2xl bg-white">
            {w.modules.map((m, i) => {
              const status = statusOf(w, m);
              return (
                <button
                  key={m.id}
                  onClick={() => travel(m.id)}
                  className="flex min-h-11 w-full items-center gap-3 p-3 text-left enabled:hover:bg-lime/20 disabled:text-ink-500"
                >
                  <span aria-hidden>{i + 1}</span>
                  <b className="flex-1">{m.title}</b>
                  {status === 'locked' ? (
                    <span className="text-sm">Practice</span>
                  ) : (
                    <span className="text-sm">{status === 'completed' ? 'Review' : 'Open'}</span>
                  )}
                </button>
              );
            })}
          </div>
          {w.story?.sealed && !w.story.off ? (
            <p>Optional portal sealed</p>
          ) : (
            <Link to={other ? '/world/' + other.id : '/create'} className="verse-action max-w-full">
              <DoorOpen className="shrink-0" size={18} aria-hidden />
              <span>Portal · {other ? other.title : 'Create a world'}</span>
            </Link>
          )}
        </>
      ) : q ? (
        <section className="space-y-3">
          <strong>Recall challenge · Ungraded</strong>
          <p>{q.prompt}</p>
          {q.options.map((option, i) => (
            <button
              className="block min-h-11 w-full rounded-xl border border-sage-soft bg-white p-3 text-left hover:bg-lime/20 aria-pressed:border-forest aria-pressed:bg-sage-soft"
              key={i}
              aria-pressed={choice === i}
              onClick={() => answer(i)}
            >
              {option}
            </button>
          ))}
          {choice !== undefined && (
            <p role="status">
              <b>{choice === q.answer ? 'Correct. ' : 'Try again. '}</b>
              {q.explanation}
            </p>
          )}
        </section>
      ) : (
        <CaveRecall world={w} />
      )}
    </div>
  );
}
