// Shared player for Assessment and Final Mastery: answers are revealed only in the results.
import { useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { Award, Check, RotateCcw, X } from 'lucide-react';
import type { Question } from '../../services/content';
import Button from '../common/Button';
import Confetti from '../common/Confetti';
import ProgressBar from '../common/ProgressBar';
import ProgressRing from '../common/ProgressRing';

interface Props { build: () => Question[]; pass: number; kind: 'Assessment' | 'Final mastery'; onDone: (score: number, total: number) => void }

export default function Challenge({ build, pass, kind, onDone }: Props) {
  const [questions, setQuestions] = useState(build);
  const [answers, setAnswers] = useState<string[]>([]);
  const [picked, setPicked] = useState('');
  const i = answers.length, q = questions[i];

  if (!questions.length) return <p className="py-8 text-center text-ink-500">This module has no questions yet. Add key terms to it first.</p>;

  const submit = () => {
    const next = [...answers, picked];
    setAnswers(next); setPicked('');
    if (next.length === questions.length) onDone(next.filter((a, k) => a === questions[k].answer).length, questions.length);
  };

  if (!q) {
    const score = answers.filter((a, k) => a === questions[k].answer).length;
    const pct = Math.round((score / questions.length) * 100), passed = pct >= pass;
    const groups = [...new Set(questions.map((x) => x.group))].map((name) => {
      const ks = questions.flatMap((x, k) => (x.group === name ? [k] : []));
      return { name, right: ks.filter((k) => answers[k] === questions[k].answer).length, total: ks.length };
    });
    return (
      <MotionConfig reducedMotion="user">
        <div className="stage relative overflow-hidden text-center">
          {passed && <Confetti />}
          <div className="relative flex justify-center"><ProgressRing pct={pct} size={140} stroke={12} color={passed ? '#C7F36B' : '#FF795D'} track="rgba(255,255,255,.14)"><span className="font-display text-4xl font-bold">{pct}%</span></ProgressRing></div>
          <h3 className="relative mt-4 flex items-center justify-center gap-2 text-2xl font-bold">{passed && <Award className="text-lime" />}{passed ? `${kind} passed` : 'Keep exploring'}</h3>
          <p className="relative mt-1 text-sm text-sage">{score} of {questions.length} correct. {passed ? 'Your answers are reviewed below.' : `You need ${pass}% to pass. Review the ideas below, then try again.`}</p>
        </div>
        {kind === 'Final mastery' && (
          <div className="stage mt-4">
            <h4 className="text-center text-lg font-bold">Your mastery constellation</h4>
            <ul className="mt-4 flex flex-wrap justify-center gap-5">{groups.map((g, k) => (
              <motion.li key={g.name} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: k * 0.12 }} className="w-24 text-center">
                <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full font-display text-lg font-bold ${g.right === g.total ? 'bg-lime text-forest shadow-glow' : 'border-2 border-dashed border-coral text-coral'}`}>{g.right}/{g.total}</span>
                <span className="mt-2 block text-xs">{g.name}</span>
              </motion.li>
            ))}</ul>
          </div>
        )}
        <p className="mt-5 rounded-2xl bg-amber-soft p-4 text-sm"><strong>Explore next: </strong>{groups.some((g) => g.right < g.total) ? `revisit ${groups.filter((g) => g.right < g.total).map((g) => g.name).join(', ')} with flashcards, then return.` : 'every concept here is solid. Open the map and use “Discover more” to grow your world.'}</p>
        <h4 className="mt-6 text-lg font-bold">Concept by concept</h4>
        <ul className="mt-2 space-y-2">{groups.map((g) => (
          <li key={g.name} className="rounded-2xl bg-white p-3 shadow-card">
            <div className="mb-2 flex justify-between gap-3 text-sm"><span className="font-semibold">{g.name}</span><span className={g.right === g.total ? 'text-lime-ink' : 'text-coral-deep'}>{g.right === g.total ? 'Mastered' : 'Explore again'}, {g.right}/{g.total}</span></div>
            <ProgressBar pct={(g.right / g.total) * 100} />
          </li>
        ))}</ul>
        <h4 className="mt-6 text-lg font-bold">Review</h4>
        <ul className="mt-2 space-y-2">{questions.map((x, k) => (
          <li key={x.prompt} className={`flex gap-3 rounded-2xl p-3 text-sm ${answers[k] === x.answer ? 'bg-lime/40' : 'bg-coral-soft'}`}>
            {answers[k] === x.answer ? <Check size={18} className="shrink-0" aria-label="Correct" /> : <X size={18} className="shrink-0" aria-label="Incorrect" />}
            <div><p className="font-semibold">{x.prompt}</p>{answers[k] !== x.answer && <p>You chose {answers[k]}.</p>}<p className="text-ink-700">{x.explanation}</p></div>
          </li>
        ))}</ul>
        <div className="mt-6 text-center"><Button variant="lime" onClick={() => { setQuestions(build()); setAnswers([]); }}><RotateCcw size={16} /> Try again</Button></div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {kind === 'Final mastery' && <p className="mb-3 text-center text-sm font-semibold text-coral-deep">Final challenge: {new Set(questions.map((x) => x.group)).size} modules, one expedition</p>}
      <div className="mb-2 flex justify-between text-sm text-ink-500"><span>Question {i + 1} of {questions.length}</span><span>Pass mark {pass}%</span></div>
      <ProgressBar pct={(i / questions.length) * 100} />
      <motion.fieldset key={i} aria-live="polite" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} className="mt-5">
        <legend className="sr-only">{q.prompt}</legend>
        <p aria-hidden className="stage font-display text-2xl font-bold">{q.prompt}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{q.options.map((o) => (
          <label key={o} className={`cursor-pointer rounded-2xl border-2 p-4 font-semibold transition-colors focus-within:ring-4 focus-within:ring-coral ${picked === o ? 'border-forest bg-forest text-lime' : 'border-ivory-line bg-white hover:border-forest'}`}>
            <input type="radio" name="answer" className="sr-only" checked={picked === o} onChange={() => setPicked(o)} />{o}
          </label>
        ))}</div>
      </motion.fieldset>
      <div className="mt-6 flex justify-end"><Button disabled={!picked} onClick={submit}>{i === questions.length - 1 ? 'See results' : 'Next question'}</Button></div>
    </MotionConfig>
  );
}
