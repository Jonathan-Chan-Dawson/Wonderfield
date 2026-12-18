import { useState } from 'react';
import { BookCheck, Layers, Puzzle, Timer } from 'lucide-react';
import type { ActivityType, LearningModule, World } from '../../types';
import { XP } from '../../utils/stats';
import Modal from '../common/Modal';
import Flashcards from './Flashcards';
import Quiz from './Quiz';
import Matching from './Matching';
import Pomodoro from './Pomodoro';

type Tab = 'flashcards' | 'quiz' | 'matching' | 'pomodoro';
const TABS: { id: Tab; label: string; icon: typeof Layers }[] = [
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'quiz', label: 'Quiz', icon: BookCheck },
  { id: 'matching', label: 'Matching', icon: Puzzle },
  { id: 'pomodoro', label: 'Focus', icon: Timer },
];

export interface LogExtra { xp: number; score?: number }
interface Props {
  world: World; module: LearningModule | null; onClose: () => void;
  onLog: (type: ActivityType, detail: string, extra: LogExtra) => void;
  onPassQuiz: () => void;
}

export default function ActivityModal({ world, module, onClose, onLog, onPassQuiz }: Props) {
  const [tab, setTab] = useState<Tab>('flashcards');
  return (
    <Modal open={!!module} onClose={onClose} title={module ? `Learning: ${module.title}` : ''} wide>
      {module && (
        <>
          <div role="tablist" className="mb-6 grid grid-cols-4 gap-1.5 rounded-3xl bg-ivory-deep p-1.5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`flex flex-col items-center gap-1 rounded-2xl py-2.5 text-xs font-semibold transition-all sm:flex-row sm:justify-center sm:gap-2 sm:text-sm ${tab === id ? 'bg-forest text-lime shadow-[0_3px_0_#0E2A21]' : 'text-ink-700 hover:bg-white/70'}`}>
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
          {tab === 'flashcards' && <Flashcards key={module.id} terms={module.terms} onDone={(k, t) => onLog('flashcards', `${k} of ${t} cards known`, { xp: 10 + k * 3 })} />}
          {tab === 'quiz' && <Quiz key={module.id} world={world} module={module} onDone={(s, t) => {
            const pct = Math.round((s / t) * 100);
            onLog('quiz', `Scored ${s} of ${t} (${pct}%)`, { xp: 10 + s * 5, score: pct });
            if (pct >= 70) onPassQuiz();
          }} />}
          {tab === 'matching' && <Matching key={module.id} terms={module.terms} onDone={(m, t) => onLog('matching', `Matched ${t} pairs with ${m} mistake${m === 1 ? '' : 's'}`, { xp: Math.max(10, 25 - m * 3) })} />}
          {tab === 'pomodoro' && <Pomodoro key={module.id} onDone={() => onLog('pomodoro', '25-minute focus session finished', { xp: XP.pomodoro })} />}
        </>
      )}
    </Modal>
  );
}
