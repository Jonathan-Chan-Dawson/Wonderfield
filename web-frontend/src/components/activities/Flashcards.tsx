import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react';
import type { Term } from '../../types';
import Button from '../common/Button';
import Confetti from '../common/Confetti';

export default function Flashcards({ terms, onDone }: { terms: Term[]; onDone: (known: number, total: number) => void }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [marks, setMarks] = useState<Record<number, boolean>>({});
  const [done, setDone] = useState(false);
  const known = Object.values(marks).filter(Boolean).length;

  const go = (n: number) => { setFlipped(false); setI(Math.min(Math.max(n, 0), terms.length - 1)); };
  const mark = (ok: boolean) => {
    const next = { ...marks, [i]: ok };
    setMarks(next);
    if (i === terms.length - 1) { setDone(true); onDone(Object.values(next).filter(Boolean).length, terms.length); } else go(i + 1);
  };
  const restart = () => { setMarks({}); setDone(false); go(0); };

  if (done) return (
    <div className="relative py-8 text-center">
      {known === terms.length && <Confetti />}
      <p className="font-display text-6xl font-bold">{known}<span className="text-ink-300">/{terms.length}</span></p>
      <p className="mt-2 text-lg font-semibold">{known === terms.length ? 'You know every card!' : `${terms.length - known} card${terms.length - known === 1 ? '' : 's'} to practise.`}</p>
      <p className="mt-1 text-ink-500">Round saved to your history.</p>
      <Button className="mt-6" onClick={restart}><RotateCcw size={16} /> Study again</Button>
    </div>
  );

  return (
    <div>
      <div className="mb-4 flex justify-center gap-1.5" aria-label={`Card ${i + 1} of ${terms.length}`}>
        {terms.map((_, k) => <span key={k} className={`h-2 rounded-full transition-all ${k === i ? 'w-8 bg-forest' : marks[k] === true ? 'w-2 bg-lime-deep' : marks[k] === false ? 'w-2 bg-coral' : 'w-2 bg-ivory-line'}`} />)}
      </div>
      <div className="relative mx-auto max-w-md">
        <div className="absolute inset-x-6 top-3 h-56 rotate-2 rounded-[32px] bg-sage/60" /><div className="absolute inset-x-3 top-1.5 h-56 -rotate-1 rounded-[32px] bg-amber/70" />
        <AnimatePresence mode="wait">
          <motion.button key={i} onClick={() => setFlipped((f) => !f)} aria-label="Flip card" initial={{ x: 60, opacity: 0, rotate: 3 }} animate={{ x: 0, opacity: 1, rotate: 0 }} exit={{ x: -60, opacity: 0 }}
            className="relative block h-56 w-full [perspective:1000px]">
            <motion.div className="relative h-full w-full [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.55, type: 'spring', damping: 18 }}>
              <div className="absolute inset-0 grid place-items-center rounded-[32px] bg-forest p-8 text-ivory shadow-lift [backface-visibility:hidden]">
                <span className="absolute left-5 top-4 text-xs text-sage">Term · tap to flip</span>
                <p className="font-display text-3xl font-bold text-lime">{terms[i].term}</p>
              </div>
              <div className="absolute inset-0 grid place-items-center rounded-[32px] border-2 border-forest bg-lime p-8 text-forest shadow-lift [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span className="absolute left-5 top-4 text-xs opacity-70">Definition</span>
                <p className="text-xl font-medium">{terms[i].definition}</p>
              </div>
            </motion.div>
          </motion.button>
        </AnimatePresence>
      </div>
      <div className="mt-8 flex justify-center gap-3">
        <Button variant="secondary" onClick={() => mark(false)}><ThumbsDown size={16} /> Need practice</Button>
        <Button variant="lime" onClick={() => mark(true)}><ThumbsUp size={16} /> Know it</Button>
      </div>
      <div className="mt-4 flex justify-between">
        <Button variant="ghost" size="sm" disabled={i === 0} onClick={() => go(i - 1)}><ChevronLeft size={16} /> Previous</Button>
        <Button variant="ghost" size="sm" disabled={i === terms.length - 1} onClick={() => go(i + 1)}>Next <ChevronRight size={16} /></Button>
      </div>
    </div>
  );
}
