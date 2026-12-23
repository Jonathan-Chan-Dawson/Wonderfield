import { Link } from 'react-router-dom';
import { Award, BookCheck, CheckCircle2, ClipboardCheck, Layers, Puzzle, Sparkles, Timer, Zap } from 'lucide-react';
import type { ActivityType, HistoryEntry } from '../../types';
import { fmtDateTime } from '../../utils/format';
import { xpOf } from '../../utils/stats';

const ICONS: Record<ActivityType, { icon: typeof Layers; bg: string; label: string }> = {
  flashcards: { icon: Layers, bg: '#C7F36B', label: 'Flashcards' },
  quiz: { icon: BookCheck, bg: '#F2C66D', label: 'Quiz' },
  matching: { icon: Puzzle, bg: '#FF795D', label: 'Matching' },
  pomodoro: { icon: Timer, bg: '#A8B9A0', label: 'Focus session' },
  assessment: { icon: ClipboardCheck, bg: '#A8B9A0', label: 'Assessment' },
  mastery: { icon: Award, bg: '#F2C66D', label: 'Final mastery' },
  completed: { icon: CheckCircle2, bg: '#C7F36B', label: 'Completed' },
  created: { icon: Sparkles, bg: '#F2C66D', label: 'World created' },
};

type Row = HistoryEntry & { worldId?: string; worldTitle?: string };

export default function ActivityList({ entries }: { entries: Row[] }) {
  return (
    <ul className="space-y-3">
      {entries.map((h) => {
        const { icon: Icon, bg, label } = ICONS[h.type];
        return (
          <li key={h.id} className="flex items-start gap-4 rounded-3xl bg-white p-4 shadow-card">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-forest" style={{ background: bg }}><Icon size={19} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{label}: {h.moduleTitle}</p>
              <p className="text-sm text-ink-700">{h.detail}</p>
              <p className="mt-0.5 text-xs text-ink-500">{fmtDateTime(h.at)}{h.worldId && <> · <Link className="font-semibold text-coral-deep hover:underline" to={`/world/${h.worldId}`}>{h.worldTitle}</Link></>}</p>
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-xs font-bold text-lime"><Zap size={11} />{xpOf(h)}</span>
          </li>
        );
      })}
    </ul>
  );
}
