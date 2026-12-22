import { useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, RefreshCw, RotateCcw, ThumbsUp } from 'lucide-react';
import type { Term } from '../../types';
import Button from '../common/Button';
import Confetti from '../common/Confetti';

export default function Flashcards({ terms, onDone }: { terms: Term[]; onDone: (known: number, total: number) => void }) {
  const [deck, setDeck] = useState(terms);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [marks, setMarks] = useState<Record<number, boolean>>({});
  const [done, setDone] = useState(false);
  const known = Object.values(marks).filter(Boolean).length;
  const missed = deck.filter((_, k) => !marks[k]);

  if (!deck.length) return <p className="stage text-center">This module has no key terms yet.</p>;

  const go = (n: number) => { setFlipped(false); setI(Math.min(Math.max(n, 0), deck.length - 1)); };
  const mark = (ok: boolean) => {
    const next = { ...marks, [i]: ok };
    setMarks(next);
    const open = deck.findIndex((_, k) => !(k in next));
    if (open < 0) { setDone(true); onDone(Object.values(next).filter(Boolean).length, deck.length); }
    else go(i + 1 < deck.length ? i + 1 : open);
  };
  const restart = (cards: Term[]) => { setDeck(cards); setMarks({}); setDone(false); go(0); };
  const keys = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); };

  if (done) return (
    <div className="stage relative text-center">
      {!missed.length && <Confetti />}
      <p className="font-display text-6xl font-bold text-lime">{known}/{deck.length}</p>
      <p className="mt-2 text-lg font-semibold">{missed.length ? 'Good exploring. These are worth another look:' : 'You know every card.'}</p>
      {missed.length > 0 && <ul className="mt-3 flex flex-wrap justify-center gap-2">{missed.map((t) => <li key={t.term} className="rounded-full bg-coral px-3 py-1 text-sm font-semibold text-forest">{t.term}</li>)}</ul>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {missed.length > 0 && <Button variant="lime" onClick={() => restart(missed)}><RefreshCw size={16} /> Practise these</Button>}
        <Button variant="secondary" onClick={() => restart(terms)}><RotateCcw size={16} /> Study all again</Button>
      </div>
    </div>
  );

  const face = 'absolute inset-0 flex flex-col items-center justify-center rounded-[32px] p-8 text-center shadow-lift [backface-visibility:hidden]';
  return (
    <div onKeyDown={keys}>
      <div className="stage">
        <div className="mb-5 flex justify-center gap-1.5" aria-label={`Card ${i + 1} of ${deck.length}`}>
          {deck.map((_, k) => <span key={k} className={`h-2 rounded-full transition-all duration-300 ${k === i ? 'w-8 bg-ivory' : marks[k] === true ? 'w-2 bg-lime' : marks[k] === false ? 'w-2 bg-coral' : 'w-2 bg-ivory/25'}`} />)}
        </div>
        <AnimatePresence mode="wait">
          <motion.button key={i} onClick={() => setFlipped((f) => !f)} aria-label="Flip card" aria-describedby="card-text" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.2 }}
            className="relative mx-auto block h-64 w-full max-w-md [perspective:1200px]">
            <motion.span className="relative block h-full w-full [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', damping: 20, stiffness: 160 }}>
              <span className={`${face} border-2 border-lime/40 bg-forest-900 text-ivory`} aria-hidden={flipped}>
                <span className="font-display text-3xl font-bold text-lime">{deck[i].term}</span>
                <span className="mt-4 text-sm text-sage">What does it mean? Tap to reveal.</span>
              </span>
              <span className={`${face} bg-ivory text-forest [transform:rotateY(180deg)]`} aria-hidden={!flipped}>
                <span className="mb-3 rounded-full bg-lime px-3 py-1 text-sm font-semibold">{deck[i].term}</span>
                <span className="font-display text-2xl leading-snug">{deck[i].definition}</span>
              </span>
            </motion.span>
          </motion.button>
        </AnimatePresence>
        <p id="card-text" className="sr-only" aria-live="polite">{flipped ? deck[i].definition : deck[i].term}</p>
      </div>
      <div className="mt-5 flex justify-center gap-3">
        <Button variant="coral" onClick={() => mark(false)}><RefreshCw size={16} /> Need practice</Button>
        <Button variant="lime" onClick={() => mark(true)}><ThumbsUp size={16} /> Know it</Button>
      </div>
      <div className="mt-3 flex justify-between">
        <Button variant="ghost" size="sm" disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft size={16} /> Previous</Button>
        <Button variant="ghost" size="sm" disabled={i === deck.length - 1} onClick={() => go(i + 1)}>Next <ChevronRight size={16} /></Button>
      </div>
    </div>
  );
}
