import { useEffect, useRef, useState } from 'react';
import { Eclipse as EclipseIcon } from 'lucide-react';
import type { World } from '../../types';
import { progressOf } from '../../utils/world';
import WorldPreview from '../render/WorldPreview';
import { Missions, ZeroOptions, useZero } from './Missions';
import './eclipse.css';

// Derive the mission from the route. The optional practice copy is deliberately
// ephemeral: leaving it never writes a score, changes the route or moves a site.
export function FieldMission({ world }: { world: World }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [attempt, answer] = useState<number>();
  const [active, setActive] = useState(false);
  const {intensity} = useZero(world);
  const { done, total } = progressOf(world);
  const modules = world.expedition?.expedition.modules ?? [];
  const cards = modules.flatMap(m => m.type === 'flashcards' ? m.config.cards : []);
  const questions = modules.flatMap(m => m.type === 'quiz' ? m.config.questions : []);
  const card = cards[done % cards.length];
  const other = cards.find(c => c.front !== card?.front && c.back !== card?.back);
  const question = card && other ? {
    prompt: 'Zero swapped two definitions. Which term belongs with “' + card.back + '”?',
    options: done % 2 ? [card.front, other.front] : [other.front, card.front],
    answer: done % 2 ? 0 : 1,
    explanation: card.front + ' means ' + card.back + '. ' + other.front + ' means ' + other.back + '.',
  } : questions[done % questions.length];
  const passed = question && attempt === question.answer;
  useEffect(() => {
    if (active) dialog.current?.showModal();
  }, [active]);
  function close() {
    dialog.current?.close();
    answer(undefined);
    setActive(false);
  }
  return <section className="wf-mission">
    <h3>{done === total ? 'Route complete' : 'Your route'}</h3>
    <p>{world.expedition?.expedition.objective}</p>
    <progress max={total || 1} value={done} aria-label="Original route progress" />
    <small>{done} of {total} stops · Extra questions are optional</small>
    <Missions world={world} />
    <ZeroOptions world={world} />
    {(intensity === 'Standard' || intensity === 'Chaos') && question && <>
      <button type="button" className="wf-eclipse-start" onClick={() => setActive(true)}>
        <EclipseIcon size={19}/> Enter Zero’s Eclipse
      </button>
      <small>Split a copy of your island · Leave anytime</small>
      {active && <dialog ref={dialog} className="wf-eclipse" aria-label="Zero’s Eclipse"
        onCancel={e => { e.preventDefault(); e.stopPropagation(); close(); }}
        onKeyDown={e => e.stopPropagation()}>
        <div className="wf-eclipse-body">
          <button className="wf-eclipse-exit" onClick={close}>Leave trial</button>
          <div className="wf-split" data-restored={!!passed} aria-hidden>
            <div className="wf-black-sun" />
            <div className="wf-west"><WorldPreview world={world} floating /></div>
            <div className="wf-east"><WorldPreview world={world} floating /></div>
          </div>
          <p>ZERO · {passed ? 'Signal restored' : 'The fractured paths'}</p>
          <h2>{question.prompt}</h2>
          <p>{passed ? 'The two halves are connected again.' : 'Choose an answer to reconnect the island. Your saved route stays safe.'}</p>
          <div className="wf-eclipse-paths">
            {question.options.map((option, index) => <button key={index} disabled={passed}
              aria-pressed={attempt === index} onClick={() => answer(index)}>
              <span aria-hidden>{String.fromCharCode(65 + index)}</span>{option}
            </button>)}
          </div>
          <p role="status">{attempt !== undefined && (passed
            ? 'You restored the route. ' + question.explanation
            : 'That path broke. ' + question.explanation + ' Try another exit.')}</p>
          {passed && <button className="wf-eclipse-return" onClick={close}>Return to my world</button>}
        </div>
      </dialog>}
    </>}
  </section>;
}
