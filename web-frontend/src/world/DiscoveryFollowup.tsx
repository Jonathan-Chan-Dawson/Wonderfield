import { useEffect, useRef, useState } from 'react';
import './discoveryFollowup.css';

type Strategy = 'example' | 'contrast' | 'step';
type Request = { prompt: string; strategy: Strategy; context?: string; hint: boolean };
type Props = {
  question: string;
  answer: string;
  hint: boolean;
  strategies?: readonly Strategy[];
  onRequest: (request: Request, signal: AbortSignal) => Promise<string>;
};

const labels = { example: 'Worked example', contrast: 'Compare two cases', step: 'One step at a time' };
const paths = [
  [
    'I used a familiar example',
    'contrast',
    'Compare my example with a similar case where the reasoning changes.',
  ],
  ['I followed a rule', 'step', 'Help me check the step where I applied the rule.'],
  ['I’m not sure', 'example', 'Start with one familiar example.'],
] as const;

// This sequence is a suggestion for the next attempt, never a learner profile.
export function nextRepair(last?: Strategy, count = 0) {
  if (!last) return { strategy: 'example', note: '' } as const;
  if (count >= 2)
    return {
      strategy: last === 'step' ? 'contrast' : 'step',
      note: 'Start with the simpler idea I need for this step.',
    } as const;
  if (last === 'step') return { strategy: 'contrast', note: '' } as const;
  return { strategy: 'step', note: 'Focus on the first step that could change the result.' } as const;
}

export function DiscoveryFollowup(props: Props) {
  if (!props.strategies?.length) return null;
  return <Conversation key={JSON.stringify([props.question, props.answer, props.hint])} {...props} />;
}

function Conversation({ question, answer, hint, strategies, onRequest }: Props) {
  const [view, show] = useState<'closed' | 'check' | 'draft' | 'result'>('closed');
  const [strategy, choose] = useState<Strategy>('example');
  const [excerpt, edit] = useState(answer.length <= 600 ? answer : '');
  const [note, write] = useState('');
  const [custom, customize] = useState(false);
  const [result, display] = useState('');
  const [count, advance] = useState(0);
  const [error, fail] = useState(false);
  const [busy, wait] = useState(false);
  const flight = useRef<AbortController>();
  const title = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const noteInput = useRef<HTMLTextAreaElement>(null);
  const allowed = strategies ?? [];
  const context = [excerpt.trim(), note.trim()].filter(Boolean).join('\n\n');
  const choices = (Object.keys(labels) as Strategy[]).filter((s) => allowed.includes(s));
  const valid = allowed.includes(strategy) && context.length <= 600;
  useEffect(() => () => flight.current?.abort(), []);
  useEffect(() => {
    if (view !== 'closed') title.current?.focus();
  }, [view]);

  function draft(method: Strategy, suggestion = '') {
    choose(allowed.includes(method) ? method : choices[0]);
    if (!custom) write(suggestion);
    fail(false);
    show('draft');
  }
  function another() {
    const next = nextRepair(count ? strategy : undefined, count);
    const alternative = choices.find((s) => s !== strategy);
    draft(
      count && alternative && (next.strategy === strategy || !allowed.includes(next.strategy))
        ? alternative
        : next.strategy,
      next.note,
    );
  }
  function cancel() {
    flight.current?.abort();
    flight.current = undefined;
    wait(false);
  }
  function close() {
    cancel();
    show('closed');
    requestAnimationFrame(() => trigger.current?.focus());
  }
  async function send() {
    if (!valid || flight.current) return;
    const controller = new AbortController();
    flight.current = controller;
    wait(true);
    fail(false);
    try {
      const text = await onRequest(
        { prompt: question, context: context || undefined, strategy, hint },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (!text.trim()) throw Error();
      display(text);
      advance((n) => n + 1);
      show('result');
    } catch {
      if (!controller.signal.aborted) fail(true);
    } finally {
      if (flight.current === controller) {
        flight.current = undefined;
        wait(false);
      }
    }
  }

  return (
    <section className="wf-repair" aria-label="Explanation options">
      {view === 'closed' ? (
        <>
          <button type="button" ref={trigger} onClick={another}>
            Try another explanation
          </button>
          <button type="button" onClick={() => show('check')}>
            Check my thinking
          </button>
        </>
      ) : (
        <>
          <h3 ref={title} tabIndex={-1}>
            {view === 'check'
              ? 'How did you reach your answer?'
              : view === 'result'
                ? hint
                  ? 'AI hint'
                  : 'AI explanation'
                : 'Try another explanation'}
          </h3>
          {view === 'check' && (
            <>
              {paths.map(([label, method, detail]) => (
                <button type="button" key={label} onClick={() => draft(method, detail)}>
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  draft('contrast');
                  requestAnimationFrame(() => noteInput.current?.focus());
                }}
              >
                Something else
              </button>
              <button type="button" onClick={close}>
                Skip
              </button>
            </>
          )}
          {view === 'result' && (
            <>
              <p className="wf-reply">{result}</p>
              <button type="button" onClick={another}>
                {count === 1 ? 'Try a different approach' : 'Start with a simpler idea'}
              </button>
              <button
                type="button"
                onClick={() => {
                  draft(strategy);
                  requestAnimationFrame(() => noteInput.current?.focus());
                }}
              >
                Correct an assumption
              </button>
              <button type="button" onClick={close}>
                Done
              </button>
            </>
          )}
          {view === 'draft' && (
            <>
              <p>{question}</p>
              <fieldset disabled={busy}>
                <label>
                  Approach
                  <select
                    value={strategy}
                    onChange={(e) => {
                      choose(e.target.value as Strategy);
                      if (!custom) write('');
                    }}
                  >
                    {choices.map((s) => (
                      <option key={s} value={s}>
                        {hint && s === 'example' ? 'Example hint' : labels[s]}
                      </option>
                    ))}
                  </select>
                </label>
                {excerpt && (
                  <label>
                    Include this excerpt
                    <textarea
                      value={excerpt}
                      maxLength={600}
                      rows={2}
                      onChange={(e) => edit(e.target.value)}
                    />
                  </label>
                )}
                {excerpt && (
                  <button
                    type="button"
                    onClick={() => {
                      edit('');
                      noteInput.current?.focus();
                    }}
                  >
                    Remove excerpt
                  </button>
                )}
                <label>
                  What to focus on or correct
                  <textarea
                    ref={noteInput}
                    rows={2}
                    value={note}
                    maxLength={600}
                    onChange={(e) => {
                      write(e.target.value);
                      customize(!!e.target.value);
                    }}
                  />
                </label>
                {!hint && (
                  <button
                    type="button"
                    onClick={() => {
                      const direct = 'Explain directly, without asking me a question.';
                      if (!note.includes(direct)) write([note, direct].filter(Boolean).join(' '));
                      customize(true);
                    }}
                  >
                    Ask for a direct explanation
                  </button>
                )}
              </fieldset>
              <small>
                {hint ? 'Hint only. ' : ''}AI receives the question, approach and text above. No earlier
                conversation.
              </small>
              {!valid && (
                <p role="alert">
                  {context.length > 600
                    ? 'Shorten the combined context to 600 characters.'
                    : 'Choose an available approach.'}
                </p>
              )}
              {error && <p role="alert">No reply received. Your edits are still here.</p>}
              {busy ? (
                <button type="button" onClick={cancel}>
                  Cancel request
                </button>
              ) : (
                <>
                  <button type="button" className="wf-send" disabled={!valid} onClick={send}>
                    {hint ? 'Request another AI hint' : 'Request AI explanation'}
                  </button>
                  <button type="button" onClick={close}>
                    Cancel
                  </button>
                </>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
