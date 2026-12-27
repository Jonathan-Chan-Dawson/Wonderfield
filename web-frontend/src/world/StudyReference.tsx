import { useState } from 'react';
import { BookOpen, Layers, Search } from 'lucide-react';
import type { World } from '../types';

type Entry = {
  id: string;
  title: string;
  term: string;
  body: string;
  example?: string;
  source: string;
  deck: boolean;
};

// Read only the original teaching fields. Quizzes, grades, notes, discussion
// history and map events are never material for search or follow-up drafts.
export function studyEntries(world: World): Entry[] {
  const result = world.expedition;
  if (!result) return [];
  return result.expedition.modules.flatMap<Entry>((item) => {
    const stop = world.modules.find((m) => m.id === item.key);
    if (!stop) return [];
    const source = stop.discoveryOrigin==='authored'?'Authored lesson':stop.discovery || result.origin === 'provider' ? 'AI generated'
      : result.origin === 'reviewed' ? 'Reviewed catalog' : 'Source unspecified';
    // The study host already offers ungraded practice before prerequisites.
    const base = { id: item.key, title: item.title, source };
    if (item.type === 'flashcards') return item.config.cards.map((c) =>
      ({ ...base, term: c.front, body: c.back, example: c.explanation, deck: true }));
    if (item.type === 'overview') return item.config.sections.map((s) =>
      ({ ...base, term: s.heading, body: s.body, example: s.example, deck: false }));
    return [];
  });
}

const normalize = (s: string) => s.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');

// Keep symbols significant in programming terms. An Ask suggestion needs
// a complete term, whereas the explicit search field supports fragments.
export function findEntries(entries: Entry[], text: string, active: string, ask = false) {
  const query = normalize(text);
  if (!query) return [];
  const words = ' ' + query.replace(/[“”"‘’?!,:;()]/g, ' ').replace(/\.(?=\s|$)/g, ' ').replace(/\s+/g, ' ') + ' ';
  const matches = entries.flatMap((entry) => {
    const term = normalize(entry.term);
    const phrase = term.replace(/[?!.,]+$/, '');
    const rank = term === query ? 0 : phrase && words.includes(' ' + phrase + ' ') ? 1 :
      !ask && term.startsWith(query) ? 2 : !ask && term.includes(query) ? 3 : -1;
    return rank === -1 ? [] : [{ entry, rank }];
  });
  return matches.sort((a, b) => a.rank - b.rank ||
    Number(b.entry.id === active) - Number(a.entry.id === active) ||
    b.entry.term.length - a.entry.term.length).map((match) => match.entry);
}

export function followUp(term: string) {
  if (term.length > 500) return 'Could you walk me through an example from this study material?';
  return /[?？]$/.test(term.trim())
    ? 'Could you explain the reasoning behind “' + term + '” with an example?'
    : 'Could you give me an example of “' + term + '” and explain why it fits?';
}

export default function StudyReference({ entries, active, open, ask, question }: {
  entries: Entry[];
  active: string;
  open: (id: string) => void;
  ask: (id: string, question: string) => void;
  question?: string;
}) {
  const [search, setSearch] = useState('');
  const [limit, show] = useState(4);
  const preview = question !== undefined;
  const query = question ?? search;
  const matches = findEntries(entries, query, active, preview);
  if (!entries.length || (preview && !matches.length)) return null;
  const decks = [...new Map(entries.filter((e) => e.deck).map((e) => [e.id, e])).values()];
  return <section className="lw-reference" aria-label="Saved study material">
    {!preview && <label>Look up a term
      <span className="lw-search">
        <Search size={18} aria-hidden="true" />
        <input type="search" maxLength={120} autoComplete="off" value={search}
          placeholder="Search cards and lesson headings"
          onChange={(e) => { setSearch(e.target.value); show(4); }} />
      </span>
    </label>}
    {!query.trim() && decks.length > 0 && <details>
      <summary>Study a flashcard deck</summary>
      {decks.map((deck) => <button key={deck.id} onClick={() => open(deck.id)}>
        <Layers size={17} aria-hidden="true" />{deck.title}
      </button>)}
    </details>}
    {!preview && query.trim() && <p role="status">
      {matches.length ? matches.length + (matches.length === 1 ? ' local match' : ' local matches')
        : 'No saved match. Try a shorter term or ask a question.'}
    </p>}
    {matches.slice(0, preview ? 1 : limit).map((entry, index) => {
      const { id, term, source, title, body, example, deck } = entry;
      const content = <>
        <p>{body}</p>
        {example && <p>{example}</p>}
        <small>{source} · {title}</small>
        <div className="lw-ref-actions">
          <button onClick={() => open(id)}>
            {deck ? <Layers size={17} aria-hidden="true" /> : <BookOpen size={17} aria-hidden="true" />}
            {deck ? 'Study deck' : 'Open lesson'}
          </button>
          {!preview && <button onClick={() => ask(id, followUp(term))}>Ask about this</button>}
        </div>
      </>;
      return preview ? <details key={id + term}><summary>From your studies · {term}</summary>{content}</details>
        : <article key={id + index}><h3>{term}</h3>{content}</article>;
    })}
    {!preview && matches.length > limit && <button onClick={() => show(limit + 4)}>Show more results</button>}
  </section>;
}
