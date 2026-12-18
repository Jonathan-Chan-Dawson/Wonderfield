import { motion } from 'framer-motion';
import { Check, ChevronRight, Clock, Lock, Play } from 'lucide-react';
import type { LearningModule, Status } from '../../types';

const STATUS = {
  completed: { icon: Check, cls: 'bg-lime text-forest', label: 'Completed' },
  current: { icon: Play, cls: 'bg-coral text-forest', label: 'Ready' },
  locked: { icon: Lock, cls: 'bg-ivory-line text-ink-500', label: 'Locked' },
} as const;

export default function ModuleMiniCard({ module: m, status, onClick }: { module: LearningModule; status: Status; onClick: () => void }) {
  const s = STATUS[status];
  return (
    <motion.button whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }} onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl border border-ivory-line p-3 text-left transition-colors hover:border-forest ${status === 'locked' ? 'bg-ivory-deep/60' : 'bg-white'}`}>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${s.cls}`}><s.icon size={16} strokeWidth={2.5} /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{m.title}</span>
        <span className="flex items-center gap-2 text-xs text-ink-500"><span className="h-2 w-2 rounded-full border border-forest/30" style={{ background: m.color }} />{m.region}<Clock size={11} /> {m.minutes} min</span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-ink-300" />
    </motion.button>
  );
}
