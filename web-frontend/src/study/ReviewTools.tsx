import { useState } from 'react';
import type { RecallSession } from '../activities/studySessions';
import { catalog } from './library';

type Cards = { front: string; back: string; explanation?: string }[];

// Only known catalog cards can be bookmarked. Neither typed guesses nor
// material imported from a learner's world is serialized.
export function reviewKey(cards: Cards) {
  const deck = catalog.find(d => JSON.stringify(d.module.config.cards) === JSON.stringify(cards));
  return deck && 'wonderfield:recall:v1:' + deck.id;
}

export function parseReview(raw: string | null, size: number): RecallSession | undefined {
  if (!raw) return;
  try {
    const queue: unknown = JSON.parse(raw);
    if (!Array.isArray(queue) || !queue.length || queue.length > size) return;
    if (!queue.every(n => Number.isInteger(n) && n >= 0 && n < size) || new Set(queue).size !== queue.length) return;
    return { pending: queue.map(index => ({index, returning: true})), revealed: false };
  } catch { return; }
}

export function ReviewBookmark({ cards, session, practice }: {
  cards: Cards; session: RecallSession; practice: (next: RecallSession) => void;
}) {
  const key = reviewKey(cards);
  const [saved, remember] = useState(() => {
    try { return key ? parseReview(localStorage.getItem(key), cards.length) : undefined; }
    catch { return undefined; }
  });
  const [message, report] = useState('');
  if (!key) return null;
  function update(clear: boolean) {
    if (!key) return;
    try {
      if (clear) { localStorage.removeItem(key); remember(undefined); report('Bookmark removed.'); }
      else {
        const raw = JSON.stringify(session.pending.map(card => card.index));
        localStorage.setItem(key, raw);
        remember(parseReview(raw, cards.length));
        report('Saved on this device. Reopen this deck to practice the remaining cards.');
      }
    } catch { report('Storage unavailable. Keep practicing here.'); }
  }
  return <details className="learn-tool">
    <summary>{saved ? 'Review bookmark · ' + saved.pending.length + ' cards' : 'Bookmark remaining cards'}</summary>
    <p>This practice copy opens face down. It never awards completion. Save again to update it.</p>
    {saved && <button type="button" onClick={() => practice(saved)}>Review saved cards</button>}
    <button type="button" onClick={() => update(false)}>{saved ? 'Update bookmark' : 'Save remaining cards'}</button>
    {saved && <button type="button" onClick={() => update(true)}>Remove bookmark</button>}
    <p role="status">{message}</p>
  </details>;
}

export function Revision({ original, value, apply }: {original: string; value?: string; apply: (text?: string) => void}) {
  const [draft, edit] = useState(value ?? original);
  const [preview, compare] = useState(false);
  const [flag, write] = useState('');
  return <details className="learn-tool">
    <summary>{flag.trim() ? 'Review flagged idea' : 'Reword or flag this idea'}</summary>
    <small>Personal practice only. Changes clear when you close the lesson.</small>
    <p><strong>Original</strong> {original}</p>
    {preview ? <>
      <p><strong>Your version</strong> {draft}</p>
      <p>Did you keep the meaning and important terms?</p>
      <button type="button" onClick={() => { apply(draft.trim()); compare(false); }}>Use my version</button>
      <button type="button" onClick={() => compare(false)}>Keep editing</button>
    </> : <>
      <label>Explain the idea in your own words<textarea value={draft} maxLength={1600} rows={3} onChange={e => edit(e.target.value)}/></label>
      <button type="button" disabled={!draft.trim() || draft.trim() === (value ?? original)} onClick={() => compare(true)}>Preview change</button>
    </>}
    <button type="button" onClick={() => { edit(value ?? original); compare(false); }}>Cancel</button>
    {value && <button type="button" onClick={() => { apply(); edit(original); compare(false); }}>Restore original</button>}
    <label>Flag a claim for your own review. Quote it and give a reason or source.
      <textarea maxLength={500} rows={2} value={flag} onChange={e => write(e.target.value)}/>
    </label>
    {flag.trim() && <p>Flagged for this step only. No report was sent.</p>}
  </details>;
}
