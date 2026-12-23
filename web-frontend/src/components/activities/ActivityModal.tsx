import { useState } from 'react';
import { Award, BookCheck, Check, ClipboardCheck, Layers, Puzzle, Timer } from 'lucide-react';
import type { ActivityType, LearningModule, World } from '../../types';
import { XP } from '../../utils/stats';
import Modal from '../common/Modal';
import Flashcards from './Flashcards';
import Quiz from './Quiz';
import Matching from './Matching';
import Pomodoro from './Pomodoro';
import Challenge from './Challenge';
import { activityDone, buildAssessment, buildMastery } from '../../services/content';

type Tab = 'flashcards' | 'quiz' | 'matching' | 'assessment' | 'pomodoro';
const TABS: { id: Tab; label: string; icon: typeof Layers }[] = [
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'quiz', label: 'Quiz', icon: BookCheck },
  { id: 'matching', label: 'Matching', icon: Puzzle },
  { id: 'assessment', label: 'Assess', icon: ClipboardCheck },
  { id: 'pomodoro', label: 'Focus', icon: Timer },
];

const HOW: Record<Tab, string> = {
  flashcards: 'Flip each card, then say whether you know it or need practice.',
  quiz: 'Choose an answer to see why it is right. 70% completes the module.',
  matching: 'Pair each term with its definition.',
  assessment: 'Answer every question first; feedback comes at the end. 70% completes the module.',
  pomodoro: 'Focus on this module for 25 minutes.',
};

export interface LogExtra { xp: number; score?: number }
interface Props {
  world: World; module: LearningModule | null; onClose: () => void;
  onLog: (type: ActivityType, detail: string, extra: LogExtra) => void;
  onPassQuiz: () => void;
}

export default function ActivityModal({ world, module, onClose, onLog, onPassQuiz }: Props) {
  const [tab, setTab] = useState<Tab>('flashcards');
  return (
    <Modal open={!!module} onClose={onClose} title={module ? module.kind === 'root' ? `Final mastery: ${world.title}` : `Learning: ${module.title}` : ''} wide>
      {module?.kind === 'root' && (
        <>
          <p className="mb-5 flex gap-3 rounded-2xl bg-amber-soft p-4 text-sm"><Award className="shrink-0" size={20} />One challenge drawing on every module you have completed. Score 80% to earn mastery.</p>
          <Challenge key={module.id} kind="Final mastery" pass={80} build={() => buildMastery(world)} onDone={(s, t) => {
            const pct = Math.round((s / t) * 100);
            onLog('mastery', `Scored ${s} of ${t} (${pct}%)`, { xp: 10 + s * 5, score: pct });
          }} />
        </>
      )}
      {module && module.kind !== 'root' && (
        <>
          <p className="text-sm text-ink-700">{module.description}</p>
          <details className="mb-4 mt-1 text-sm"><summary className="cursor-pointer font-semibold">Learning objectives</summary><ul className="mt-1 list-disc pl-5">{module.objectives.map((o) => <li key={o}>{o}</li>)}</ul></details>
          <div role="tablist" className="mb-6 grid grid-cols-5 gap-1.5 rounded-3xl bg-ivory-deep p-1.5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`flex flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] sm:text-xs font-semibold transition-all sm:flex-row sm:justify-center sm:gap-2 sm:text-sm ${tab === id ? 'bg-forest text-lime shadow-[0_3px_0_#0E2A21]' : 'text-ink-700 hover:bg-white/70'}`}>
                {activityDone(world, module.id, id) ? <Check size={16} aria-label="Done" /> : <Icon size={16} />} {label}
              </button>
            ))}
          </div>
          <p className="mb-4 text-center text-sm text-ink-500">{HOW[tab]}</p>
          {tab === 'flashcards' && <Flashcards key={module.id} terms={module.terms} onDone={(k, t) => onLog('flashcards', `${k} of ${t} cards known`, { xp: 10 + k * 3 })} />}
          {tab === 'quiz' && <Quiz key={module.id} world={world} module={module} onDone={(s, t) => {
            const pct = Math.round((s / t) * 100);
            onLog('quiz', `Scored ${s} of ${t} (${pct}%)`, { xp: 10 + s * 5, score: pct });
            if (pct >= 70) onPassQuiz();
          }} />}
          {tab === 'matching' && <Matching key={module.id} terms={module.terms} onDone={(m, t) => onLog('matching', `Matched ${t} pairs with ${m} mistake${m === 1 ? '' : 's'}`, { xp: Math.max(10, 25 - m * 3) })} />}
          {tab === 'assessment' && <Challenge key={module.id} kind="Assessment" pass={70} build={() => buildAssessment(world, module)} onDone={(s, t) => {
            const pct = Math.round((s / t) * 100);
            onLog('assessment', `Scored ${s} of ${t} (${pct}%)`, { xp: 10 + s * 5, score: pct });
            if (pct >= 70) onPassQuiz();
          }} />}
          {tab === 'pomodoro' && <Pomodoro key={module.id} onDone={() => onLog('pomodoro', '25-minute focus session finished', { xp: XP.pomodoro })} />}
        </>
      )}
    </Modal>
  );
}
