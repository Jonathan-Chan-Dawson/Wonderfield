import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import type { Term } from '../../types';
import { shuffle } from '../../utils/format';
import Button from '../common/Button';
import Confetti from '../common/Confetti';

export default function Matching({ terms, onDone }: { terms: Term[]; onDone: (mistakes: number, total: number) => void }) {
  const [round, setRound] = useState(0);
  const defs = useMemo(() => shuffle(terms.map((t) => t.definition)), [round, terms]);
  const [left, setLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const done = matched.length === terms.length;

  const pickDef = (d: string) => {
    if (!left || matched.includes(d)) return;
    const t = terms.find((x) => x.term === left)!;
    if (t.definition === d) {
      const next = [...matched, d];
      setMatched(next); setLeft(null);
      if (next.length === terms.length) onDone(mistakes, terms.length);
    } else {
      setBad(d); setMistakes((m) => m + 1); setTimeout(() => setBad(null), 400);
    }
  };
  if (!terms.length) return <p className="stage text-center">This module has no key terms yet.</p>;
  const pair = (d: string) => <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest text-sm font-bold text-lime" aria-label={`Pair ${matched.indexOf(d) + 1}`}>{matched.indexOf(d) + 1}</motion.span>;
  const restart = () => { setRound((r) => r + 1); setMatched([]); setLeft(null); setMistakes(0); };

  if (done) return (
    <div className="stage relative text-center">
      <Confetti />
      <p className="font-display text-6xl font-bold">{terms.length}<span className="text-sage">/{terms.length}</span></p>
      <p className="mt-2 text-lg font-semibold">{mistakes === 0 ? 'Flawless — no mistakes!' : `All matched with ${mistakes} mistake${mistakes === 1 ? '' : 's'}.`}</p>
      <Button className="mt-6" onClick={restart}><RotateCcw size={16} /> Play again</Button>
    </div>
  );

  return (
    <div>
      <div className="stage mb-4 !py-4 text-center" role="status">
        <p className="font-display text-lg font-bold">{bad ? 'Not that pair. Try another.' : left ? `Connect “${left}” to its meaning` : matched.length ? 'Connected! Choose the next term.' : 'Choose a term to begin'}</p>
        <div className="mt-2 flex justify-center gap-2" aria-label={`${matched.length} of ${terms.length} matched`}>{terms.map((t, k) => <span key={t.term} className={`h-2 w-10 rounded-full transition-colors duration-300 ${k < matched.length ? 'bg-lime' : 'bg-ivory/25'}`} />)}</div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          {terms.map((t) => {
            const ok = matched.includes(t.definition), sel = left === t.term;
            return (
              <motion.button key={t.term} disabled={ok} onClick={() => setLeft(t.term)} animate={{ scale: sel ? 1.03 : 1 }} whileTap={{ scale: 0.97 }}
                className={`flex w-full items-center justify-between rounded-2xl border-2 p-4 text-left font-display text-lg font-bold transition-colors ${ok ? 'border-lime-ink bg-lime text-forest' : sel ? 'border-coral bg-coral text-forest shadow-pop' : 'border-forest bg-forest text-ivory hover:bg-forest-700'}`}>
                {t.term}{ok && pair(t.definition)}
              </motion.button>
            );
          })}
        </div>
        <div className="space-y-3">
          {defs.map((d) => {
            const ok = matched.includes(d);
            return (
              <motion.button key={d} disabled={ok || !left} onClick={() => pickDef(d)} whileTap={{ scale: 0.97 }}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left text-sm transition-colors disabled:cursor-default ${ok ? 'border-lime-ink bg-lime/60 text-ink-700' : bad === d ? 'shake border-coral bg-coral-soft' : left ? 'border-dashed border-coral bg-white enabled:hover:bg-coral-soft' : 'border-ivory-line bg-white'}`}>{d}{ok && pair(d)}</motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
