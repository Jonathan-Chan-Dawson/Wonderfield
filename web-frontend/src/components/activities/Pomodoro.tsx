import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Flower2, Pause, Play, RotateCcw, Sprout } from 'lucide-react';
import { clock } from '../../utils/format';
import Button from '../common/Button';
import Confetti from '../common/Confetti';
import ProgressRing from '../common/ProgressRing';

const FOCUS = 25 * 60;

export default function Pomodoro({ onDone }: { onDone: () => void }) {
  const [left, setLeft] = useState(FOCUS);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (left <= 0) { setRunning(false); setSessions((n) => n + 1); doneRef.current(); }
  }, [left]);

  const finished = left <= 0;
  const progress = (FOCUS - Math.max(left, 0)) / FOCUS;
  const reset = () => { setRunning(false); setLeft(FOCUS); };

  return (
    <div className="relative flex flex-col items-center rounded-[32px] bg-forest px-4 py-8 text-ivory">
      {finished && <Confetti />}
      <div className="relative">
        {running && <motion.span className="absolute inset-0 rounded-full bg-lime/20" animate={{ scale: [1, 1.12, 1] }} transition={{ repeat: Infinity, duration: 3 }} />}
        <ProgressRing pct={progress * 100} size={230} stroke={12} color={finished ? '#F2C66D' : '#C7F36B'} track="rgba(255,255,255,.12)">
          <div className="text-center">
            <motion.div animate={{ scale: 0.7 + progress * 0.5 }} className="mx-auto mb-1 w-fit text-lime">{finished ? <Flower2 size={34} className="text-amber" /> : <Sprout size={34} />}</motion.div>
            <p className="font-display text-5xl font-bold tabular-nums">{clock(Math.max(left, 0))}</p>
            <p className="mt-1 text-sm text-sage">{finished ? 'Session complete' : running ? 'Growing…' : left === FOCUS ? '25-minute focus' : 'Paused'}</p>
          </div>
        </ProgressRing>
      </div>
      <div className="mt-6 flex gap-3">
        {!finished && (running
          ? <Button size="lg" variant="coral" onClick={() => setRunning(false)}><Pause size={18} /> Pause</Button>
          : <Button size="lg" variant="lime" onClick={() => setRunning(true)}><Play size={18} /> {left === FOCUS ? 'Start' : 'Resume'}</Button>)}
        <Button size="lg" variant="dark" onClick={reset}><RotateCcw size={18} /> {finished ? 'New session' : 'Reset'}</Button>
      </div>
      <p className="mt-5 text-center text-sm text-sage">{finished ? 'Your focus garden bloomed! Take a five-minute break.' : 'Your sprout grows as time passes. Keep this tab open.'}{sessions > 0 && ` Sessions this visit: ${sessions}.`}</p>
    </div>
  );
}
