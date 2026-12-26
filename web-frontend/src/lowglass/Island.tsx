import { useMemo } from 'react';
import { Check, Sparkle } from 'lucide-react';
import { evaluate, type Side, type Survey } from './model';

function glints(seed: number) {
  // Decorative streams never influence a score or a landmark hit target.
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  return Array.from({ length: 24 }, () => ({
    left: 15 + random() * 70 + '%', top: 72 + random() * 24 + '%',
    width: 2 + random() * 11 + 'px', animationDelay: -random() * 5 + 's',
  }));
}

export default function Island({ survey: s, select, inspect }: {
  survey: Survey; select: (side: Side) => void; inspect: () => void;
}) {
  const lights = useMemo(() => glints(s.seed), [s.seed]);
  const result = evaluate(s.scores);
  const lit = s.pick && result[s.pick] >= 4;
  const score = s.pick ? result[s.pick] : null;
  return <div className={'lg-stage' + (s.lens ? ' is-lens' : '')}>
    <div className="lg-terrain">
      <picture><source media="(max-width: 560px) and (orientation: portrait)" srcSet="/lowglass/portrait.webp" /><img className="lg-art" src="/lowglass/lowglass.webp" alt="" /></picture>
      {!s.lens && <>
        {lights.map((style, i) => <i aria-hidden key={i} style={style} className="lg-glint" />)}
        <button className={'lg-beacon' + (lit ? ' lit' : '')} onClick={inspect} aria-label="Inspect the observatory">
          <Sparkle fill="currentColor" size={17} />
        </button>
        {s.pick && <svg className="lg-current" viewBox="0 0 1000 563" preserveAspectRatio="none" aria-hidden>
          <path d={s.pick === 'West' ? 'M292 369 Q300 402 400 420 T508 510' : 'M717 369 Q720 399 618 423 T508 510'} />
        </svg>}
      </>}
      {s.lens && <div className="lg-tree">
        <div className="lg-root"><small>YOU · MAX</small><strong>{s.pick ? result.best : '?'}</strong></div>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M50 26 V33 L29.5 43 V54 M50 33 L71.5 43 V54" />
          {s.pick && <path className="selected" d={s.pick === 'West' ? 'M50 26 V33 L29.5 43 V54' : 'M50 26 V33 L71.5 43 V54'} />}
        </svg>
      </div>}
      {(['West', 'East'] as const).map((side, i) => {
        const pair = s.scores.slice(2*i, 2*i+2);
        return <button key={side} className={'lg-gate lg-' + side} onClick={() => select(side)}
          aria-pressed={s.pick === side}
          aria-label={side + ' gate, ' + pair.join(' or ') + (s.pick ? ', keeper leaves ' + result[side] : '')}>
          <span className="lg-gate-name">{s.pick === side && <Check size={15} />} {side}{s.lens ? ' · MIN' : ' Gate'}</span>
          <span className="lg-pair">{pair.map((n,j) =>
            <span key={j} className={s.pick && n === result[side] ? 'kept' : ''}>{n}</span>)}</span>
        </button>;
      })}
      {s.lens && <div className="lg-equation">
        <code>max(min({s.scores[0]}, {s.scores[1]}), min(4, 6))</code>
        {s.pick && <b>= max({result.West}, {result.East}) = {result.best}</b>}
      </div>}
    </div>
    {!s.lens && score !== null && <div className="lg-lights" aria-label={score + ' lights, 4 required'}>
      {[1,2,3,4].map(n => <i key={n} className={n <= score ? 'on' : ''} />)}
      <span>{score} {score===1 ? 'light' : 'lights'}</span>
    </div>}
  </div>;
}
