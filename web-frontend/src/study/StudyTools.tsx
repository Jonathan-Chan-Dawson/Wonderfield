import { useState } from 'react';
import type { ExpeditionModule } from '../services/expedition';

type Lesson = Extract<ExpeditionModule, { type: 'overview' }>;
type Section = Lesson['config']['sections'][number];

export function orbitYears(radius: number) {
  return Math.sqrt(radius ** 3);
}

function Orbit() {
  const [radius, move] = useState(1);
  const [months, step] = useState(3);
  const years = orbitYears(radius);
  const rad = months / 12 / years * 2 * Math.PI;
  return <details className="folio-tool">
    <summary>Try the orbital clock</summary>
    <p>Simulation · Predict where a planet twice as far from the Sun would be after one Earth year. Then change the orbit.</p>
    <svg viewBox="-160 -95 320 190" aria-hidden="true" className="folio-orbit">
      {[1,2,3,4].map((r) => <circle key={r} r={r * 21} stroke="currentColor" strokeDasharray="2 3" fill="none" opacity=".4" />)}
      <circle r={radius * 21} stroke="currentColor" fill="none" />
      <circle r="8" fill="#f3c46c" />
      <path d={'M0 0h' + radius * 21} stroke="currentColor" strokeDasharray="1 2" />
      <circle cx={21 * radius * Math.cos(rad)} cy={-21 * radius * Math.sin(rad)} r="5" fill="#88f6f6" />
    </svg>
    <label>Orbit radius · {radius} AU
      <input type="range" min={1} max={4} step={.5} value={radius} onChange={(e) => move(e.target.valueAsNumber)} />
    </label>
    <label>Elapsed time · {months} months
      <input type="range" min={0} max={12} value={months} onChange={(e) => step(e.target.valueAsNumber)} />
    </label>
    <p role="status">One orbit takes about {years.toFixed(2)} Earth years. The planet has traveled {Math.round(rad * 180 / Math.PI)}° counterclockwise from the right.</p>
    <p>One astronomical unit (AU) is roughly the Earth–Sun distance. With radius in AU, the period in years is approximately the square root of the radius cubed. This model assumes a circular orbit and ignores the pull of other planets.</p>
  </details>;
}

export function Trace() {
  const [start, set] = useState(5);
  const [line, advance] = useState(0);
  return <details className="folio-tool">
    <summary>Trace a program by hand</summary>
    <p>Fixed example · Predict the printed value. Change the initial value to test another case.</p>
    <pre>{'score = ' + start + '\nscore = score + 2\nprint(score)'}</pre>
    <label>Starting value · {start}
      <input type="range" min={0} max={9} value={start} onChange={(e) => { set(e.target.valueAsNumber); advance(0); }} />
    </label>
    <p role="status">{['Ready for line 1.', 'Line 1 binds score to ' + start + '.',
      'Line 2 reads ' + start + ', adds 2 and rebinds score to ' + (start + 2) + '.',
      'Line 3 prints ' + (start + 2) + '. The binding has not changed.'][line]}</p>
    <button type="button" onClick={() => advance((line + 1) % 4)}>{line === 3 ? 'Reset trace' : 'Step one line'}</button>
  </details>;
}

function Evidence({ section, literature }: { section: Section; literature: boolean }) {
  const [angle, change] = useState(false);
  const [draft, write] = useState(['', '']);
  const i = Number(angle);
  const prompts = literature
    ? ['What does the speaker leave unsaid?', 'How might a different narrator describe this moment?']
    : ['What does this account directly support?', 'Which claim needs an independent source?'];
  return <details className="folio-tool">
    <summary>{literature ? 'Change the narrator' : 'Compare the evidence'}</summary>
    <p>Lesson excerpt · {section.example}</p>
    <label>{prompts[i]}
      <textarea rows={2} maxLength={500} value={draft[i]} onChange={(e) => {
        const next = [...draft]; next[i] = e.target.value; write(next);
      }} />
    </label>
    <button type="button" onClick={() => change(!angle)}>{angle ? 'First reading' : 'Try a second reading'}</button>
    {draft[1-i] && <p>Other reading · {draft[1-i]}</p>}
    <small>Private practice. Compare both readings with the wording. Interpretations are ungraded and clear when you leave this idea.</small>
  </details>;
}

// These optional, authored miniatures never interpret provider prose as a program.
export function Investigation({ title, section }: { title: string; section: Section }) {
  const context = title + ' ' + section.heading;
  if (/\b(solar system|planets?|planetary|orbits?|orbital|astronomy)\b/i.test(context))
    return <Orbit />;
  if (/\b(python|assignment|variables?|bind a name|update the score)\b/i.test(context)) return <Trace />;
  if (/\b(literature|poetry|poems?|stories|fiction|narrator|novels?)\b/i.test(context))
    return <Evidence section={section} literature />;
  if (/\b(history|historical|historians?|revolution|primary sources|medieval|renaissance)\b/i.test(context))
    return <Evidence section={section} literature={false} />;
  return null;
}

export function referenceEntries(modules: readonly ExpeditionModule[]) {
  return modules.flatMap<{ term: string; body: string; example?: string; source: string }>((m) => {
    if (m.type === 'flashcards') return m.config.cards.map((c) =>
      ({ term: c.front, body: c.back, example: c.explanation, source: m.title }));
    if (m.type === 'overview') return m.config.sections.map((s) =>
      ({ term: s.heading, body: s.body, example: s.example, source: m.title }));
    return [];
  });
}

export function Lookup({ modules }: { modules: readonly ExpeditionModule[] }) {
  const [search, set] = useState('');
  const entries = referenceEntries(modules);
  if (!entries.length) return null;
  const term = search.trim().toLowerCase();
  const found = entries.filter((e) => e.term.toLowerCase().includes(term));
  return <details className="folio-tool">
    <summary>Look up a term or idea</summary>
    <label>Search lesson headings and cards
      <input type="search" value={search} maxLength={80} onChange={(e) => set(e.target.value)} />
    </label>
    <p role="status">{found.length ? found.length + (found.length === 1 ? ' entry in this path' : ' entries in this path') :
      'No matching entry here. Try a shorter word or use Ask from the map.'}</p>
    {found.map((entry, index) => <details key={term + index}>
      <summary>{entry.term}</summary>
      <p>{entry.body}</p>
      {entry.example && <p>{entry.example}</p>}
      <small>From {entry.source} · Study material</small>
    </details>)}
  </details>;
}
