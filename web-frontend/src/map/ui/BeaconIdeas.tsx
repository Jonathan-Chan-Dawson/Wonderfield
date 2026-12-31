import { useEffect, useRef, useState } from 'react';
import type { World } from '../../types';
import { liveAIEnabled, usePreferences, useVisitor } from '../../hooks/usePreferences';
import { requestBeaconSuggestions, beaconLessonFocus, beaconSuggestionContext } from '../../services/beaconSuggestions';
import './beaconIdeas.css';

type Focus = { topic: string; title: string };
export function focusForIdeas(world: World): Focus | undefined {
  try {
    return beaconLessonFocus(world);
  } catch {
    return undefined;
  }
}

type Choices = Awaited<ReturnType<typeof requestBeaconSuggestions>>;
type Props = {
  world: World;
  kind: 'regular' | 'abandoned';
  localOnly?: boolean;
  choose: (question: string, intent: Choices[number]['kind']) => void;
};
const actions = { investigate: 'Investigate', expand: 'Expand', challenge: 'Challenge' };

// Mount only the open request. Collapsing the disclosure, switching worlds,
// or opting out invalidates any late response, even if a proxy ignores abort.
export function BeaconIdeas(props: Props) {
  const { liveAI } = usePreferences();
  const visitor = useVisitor();
  const focus = focusForIdeas(props.world);
  const [opened, open] = useState(false);
  const panel = useRef<HTMLDetailsElement>(null);
  if (!focus) return null;
  const { topic, title } = focus;
  function close() {
    if (!panel.current) return;
    panel.current.open = false;
    open(false);
    panel.current.querySelector('summary')?.focus();
  }
  return (
    <details
      className="beacon-ideas"
      ref={panel}
      onToggle={(e) => open(e.currentTarget.open)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && panel.current?.open) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
    >
      <summary>
        {!props.localOnly && liveAI && (visitor || import.meta.env.DEV || import.meta.env.VITE_API_URL?.trim())
          ? 'Ask Infinity for suggestions'
          : 'Local question ideas'}
      </summary>
      {opened && (
        <SuggestionRequest
          key={JSON.stringify([
            props.world.id,
            props.kind,
            liveAI,
            visitor,
            topic,
            title,
            props.world.modules.filter((m) => m.completed).map((m) => m.id),
          ])}
          {...props}
          choose={(q, k) => {
            close();
            props.choose(q, k);
          }}
        />
      )}
    </details>
  );
}

function SuggestionRequest({ world, kind, choose, localOnly }: Props) {
  const { topic, title, completed } = beaconSuggestionContext(world);
  const { liveAI } = usePreferences();
  const visitor = useVisitor();
  const available = !localOnly && liveAI && Boolean(visitor || import.meta.env.DEV || import.meta.env.VITE_API_URL?.trim());
  const next = world.modules.find(
    (m) =>
      !m.completed &&
      !m.edited &&
      !m.practiceOf &&
      m.title !== title &&
      !m.title.startsWith(title) &&
      world.expedition?.expedition.modules.some(
        (source) => source.key === m.id && source.type === 'overview',
      ),
  );
  const local = next
    ? 'How does ' + title + ' connect with ' + next.title + '?'
    : 'What is an everyday example of an idea from “' + title + '”?';
  const request = useRef<AbortController>();
  const response = useRef<HTMLParagraphElement>(null);

  const [waiting, wait] = useState(false);
  const [error, fail] = useState(false);
  const [choices, show] = useState<Choices>([]);
  useEffect(() => {
    if (choices.length) response.current?.focus();
  }, [choices]);
  useEffect(
    () => () => {
      request.current?.abort();
      request.current = undefined;
    },
    [available],
  );
  function cancel() {
    request.current?.abort();
    request.current = undefined;
    wait(false);
  }
  async function generate() {
    if (request.current || !liveAIEnabled()) return;
    const control = new AbortController();
    request.current = control;
    fail(false);
    wait(true);
    try {
      const data = await requestBeaconSuggestions(world, kind, control.signal);
      if (control.signal.aborted || !liveAIEnabled()) return;
      if (!data.length) throw Error();
      show(data);
    } catch {
      if (!control.signal.aborted) fail(true);
    } finally {
      if (request.current === control) {
        request.current = undefined;
        wait(false);
      }
    }
  }
  return (
    <div>
      {!available ? (
        !localOnly && <p>{liveAI ? 'Live AI is unavailable here.' : 'Live AI is off.'}</p>
      ) : choices.length ? (
        <>
          <p tabIndex={-1} ref={response} role="status">
            AI suggestions · Choose a question to edit.
          </p>
          {choices.map((c) => (
            <button
              className="beacon-choice"
              key={c.kind}
              type="button"
              onClick={() => choose(c.question, c.kind)}
            >
              <b>{actions[c.kind]}</b>
              {c.question}
            </button>
          ))}
        </>
      ) : (
        <>
          <p>
            The AI provider will receive the {kind} Wonderseed type, <b>{topic}</b> and <b>{title}</b>{' '}
            ({completed ? 'completed' : 'incomplete'}).
          </p>
          <p>Notes, answers and scores stay private.</p>
          {error && <p role="alert">Suggestions unavailable. Try again or use the local question.</p>}
          {waiting && <p role="status">Finding questions…</p>}
          <button type="button" className="beacon-send" onClick={waiting ? cancel : generate}>
            {waiting ? 'Cancel request' : error ? 'Retry suggestions' : 'Generate suggestions'}
          </button>
        </>
      )}
      {!waiting && !choices.length && (
        <button type="button" className="beacon-choice" onClick={() => choose(local, 'investigate')}>
          <b>Local · Edit a question</b>
          {local}
        </button>
      )}
    </div>
  );
}
