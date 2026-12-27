import { axes, personalities, type Choices, type Guide } from '../services/guide';
import InfinityBot from './InfinityBot';

type Profile = Guide & Choices;
const labels = {
  approach: 'Teaching approach',
  tone: 'Personality',
  challenge: 'Challenge',
  creativity: 'Creative freedom',
};
const capitalize = (value: string) => value[0].toUpperCase() + value.slice(1);

export function guideSummary(g: Profile) {
  const style = g.style === 'rival' || g.style === 'clumsy' ? ' · ' + personalities[g.style].name : '';
  return capitalize(g.approach) + ' · ' + capitalize(g.tone) + style;
}

// Fixed copy for the same question. Only the illustration changes with creativity.
export function example(g: Profile) {
  const opening = {
    curious: 'Notice what changes.',
    warm: 'Let’s try it together.',
    calm: 'Take a moment.',
  }[g.tone];
  const scene = {
    grounded: 'Put a book in front of a lamp.',
    balanced: 'Make a rabbit with your fingers in a beam of light.',
    imaginative: 'Imagine a dragon flying between you and the Sun.',
  }[g.creativity];
  const explanation = {
    direct: 'A shadow forms where an object blocks light.',
    guided: 'Which part of the light’s path is blocked?',
    adaptive: 'Look for a darker patch. Less light reaches it because something is in the way.',
  }[g.approach];
  const next = {
    gentle: 'Point to the shadow.',
    balanced: 'What if the light moves?',
    challenging: 'Could one object cast two shadows? Explain how.',
  }[g.challenge];
  const detail =
    g.length === 'detailed' ? ' Trace a straight line from the light source past each edge.' : '';
  const joke = g.humor ? ' Shadows travel light.' : '';
  const voice = g.style === 'rival' ? ' Beat my answer.' : g.style === 'clumsy' ? ' Check my work.' : '';
  if (g.length === 'brief') {
    const subject = { grounded: 'A book', balanced: 'A hand', imaginative: 'An imaginary dragon' }[
      g.creativity
    ];
    const short = {
      direct: subject + ' blocks light, leaving a shadow.',
      guided: subject + ' blocks light. Where is it darker?',
      adaptive: subject + ' casts a shadow. Look where light is blocked.',
    }[g.approach];
    return opening + ' ' + short + ' ' + next + voice + joke;
  }
  return [opening, scene, explanation + detail, next + voice + joke].join(' ');
}

export default function CustomizeInfinity({
  guide,
  support,
  liveAI,
  change,
}: {
  guide: Profile;
  support?: Record<string, string[]>;
  liveAI: boolean;
  change: (value: Profile) => void;
}) {
  function row(key: keyof Choices) {
    return (
      <label className="wf-setting-row">
        {labels[key]}
        <select
          value={guide[key]}
          onChange={(event) => {
            const value = event.target.value;
            change({ ...guide, [key]: value });
          }}
        >
          {axes[key].map((value) => (
            <option value={value} key={value}>
              {capitalize(value)}
            </option>
          ))}
        </select>
        {liveAI && !support?.[key]?.includes(guide[key]) && <small>Local preview only</small>}
      </label>
    );
  }
  return (
    <details className="wf-settings-more wf-customize">
      <summary>
        Customize Infinity
        <span className="block font-normal text-ink-700">{guideSummary(guide)}</span>
      </summary>
      {!liveAI ? <p className="mb-2 text-sm">AI is off. Try these settings locally.</p> : null}
      {row('approach')}
      {row('tone')}
      <div className="wf-ink-example">
        <div>
          <InfinityBot size={38} mood="thinking" />
          <strong>Local example</strong>
        </div>
        <p>Why do shadows form?</p>
        <p aria-live="polite" aria-atomic="true">
          {example(guide)}
        </p>
      </div>
      <details className="wf-settings-more">
        <summary>More options</summary>
        {row('challenge')}
        {row('creativity')}
        <p>Creative freedom changes examples and imagined situations. Facts stay the same.</p>
        {!!support?.length?.length && (
          <label className="wf-setting-row">
            Explanation length
            <select
              value={guide.length ?? 'standard'}
              onChange={(e) => change({ ...guide, length: e.target.value as Guide['length'] })}
            >
              <option value="brief">Brief</option>
              <option value="standard">Standard</option>
              <option value="detailed">Detailed</option>
            </select>
            {!support.length.includes(guide.length ?? 'standard') && <small>Local preview only</small>}
          </label>
        )}
        <label className="wf-setting-row">
          Classic style
          <select
            value={guide.style}
            onChange={(e) => {
              const style = e.target.value as Guide['style'];
              change({
                ...guide,
                style,
                approach: style === 'direct' ? 'direct' : style === 'coach' ? 'adaptive' : guide.approach,
              });
            }}
          >
            {(Object.keys(personalities) as Guide['style'][]).map((style) => (
              <option key={style} value={style}>
                {personalities[style].name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          role="switch"
          aria-checked={guide.humor}
          className="wf-switch"
          onClick={() => change({ ...guide, humor: !guide.humor })}
        >
          Gentle humor
          <span aria-hidden>
            <i />
          </span>
        </button>
      </details>
    </details>
  );
}
