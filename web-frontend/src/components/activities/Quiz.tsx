import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { LearningModule, World } from '../../types';
import { buildQuiz } from '../../services/activities';
import Button from '../common/Button';
import Confetti from '../common/Confetti';
import ProgressRing from '../common/ProgressRing';

export default function Quiz({ world, module, onDone }: { world: World; module: LearningModule; onDone: (score: number, total: number) => void }) {
  const [round, setRound] = useState(0);
  const questions = useMemo(() => buildQuiz(world, module), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [missed, setMissed] = useState<typeof questions>([]);
  const q = questions[i];
  if (!q) return <p className="stage text-center">This module has no key terms yet.</p>;

  const pick = (o: string) => { if (picked) return; setPicked(o); if (o === q.answer) setScore((s) => s + 1); else setMissed((m) => [...m, q]); };
  const next = () => {
    if (i === questions.length - 1) { setFinished(true); onDone(score, questions.length); return; }
    setI(i + 1); setPicked(null);
  };
  const retry = () => { setRound((r) => r + 1); setI(0); setPicked(null); setScore(0); setFinished(false); setMissed([]); };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="stage relative text-center">
        {pct >= 70 && <Confetti />}
        <div className="relative flex justify-center"><ProgressRing pct={pct} size={150} stroke={14} color={pct >= 70 ? '#C7F36B' : '#FF795D'} track="rgba(255,255,255,.14)"><span className="font-display text-4xl font-bold">{pct}%</span></ProgressRing></div>
        <p className="mt-4 text-xl font-bold">{score} of {questions.length} correct</p>
        <p className="mx-auto mt-1 max-w-xs text-sage">{pct >= 70 ? 'Brilliant — this module is complete and its next steps are unlocking.' : 'Score 70% or more to complete this module. Give it another go.'}</p>
        {missed.length > 0 && <ul className="mt-5 space-y-2 text-left">{missed.map((m) => <li key={m.prompt} className="rounded-2xl bg-ivory p-3 text-sm text-forest"><strong>Explore again: </strong>{m.explanation}</li>)}</ul>}
        <Button className="mt-6" variant={pct >= 70 ? 'secondary' : 'lime'} onClick={retry}><RotateCcw size={16} /> Try again</Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex gap-1.5" aria-label={`Question ${i + 1} of ${questions.length}`}>{questions.map((_, k) => <span key={k} className={`h-2 flex-1 rounded-full ${k < i ? 'bg-forest' : k === i ? 'bg-coral' : 'bg-ivory-line'}`} />)}</div>
      <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="stage">
        <p className="text-sm text-sage">Question {i + 1} of {questions.length} · score {score}</p>
        <h3 className="mt-2 text-2xl font-bold">{q.prompt}</h3>
      </motion.div>
      <div className="mt-4 space-y-3">
        {q.options.map((o, k) => {
          const right = picked && o === q.answer, wrong = picked === o && o !== q.answer;
          return (
            <motion.button key={o} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.05 }} whileHover={picked ? undefined : { x: 4 }} whileTap={picked ? undefined : { scale: 0.98 }}
              onClick={() => pick(o)} disabled={!!picked}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left transition-colors disabled:cursor-default ${right ? 'border-lime-ink bg-lime' : wrong ? 'shake border-coral bg-coral-soft' : 'border-ivory-line bg-white hover:border-forest'}`}>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm font-bold ${right ? 'bg-forest text-lime' : wrong ? 'bg-coral text-forest' : 'bg-ivory-deep'}`}>{'ABCD'[k]}</span>
              <span className="flex-1">{o}</span>
              {right && <CheckCircle2 className="shrink-0 text-forest" size={20} />}
              {wrong && <XCircle className="shrink-0 text-coral-deep" size={20} />}
            </motion.button>
          );
        })}
      </div>
      {picked && <motion.div role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 rounded-2xl border-l-8 p-4 ${picked === q.answer ? 'border-lime-ink bg-lime/40' : 'border-coral bg-amber-soft'}`}><p className="font-display text-lg font-bold">{picked === q.answer ? 'You found it' : 'A new discovery'}</p><p className="text-sm">{q.explanation}</p></motion.div>}
      {picked && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} ref={(el: HTMLDivElement | null) => el?.scrollIntoView({ block: 'nearest' })} className="mt-5 flex items-center justify-between gap-3">
          <p className={`font-semibold ${picked === q.answer ? 'text-lime-ink' : 'text-coral-deep'}`}>{picked === q.answer ? 'Correct!' : 'Not quite — the right answer is highlighted.'}</p>
          <Button onClick={next}>{i === questions.length - 1 ? 'See results' : 'Next question'}</Button>
        </motion.div>
      )}
    </div>
  );
}
