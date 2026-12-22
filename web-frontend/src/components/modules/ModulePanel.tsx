import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Compass, Layers, Pencil, Play, PlusCircle, Target, Undo2, X } from 'lucide-react';
import type { LearningModule, World } from '../../types';
import { childrenOf, prereqsOf, statusOf } from '../../utils/world';
import Button from '../common/Button';
import ProgressRing from '../common/ProgressRing';
import { activityDone, masteryNeeded, masteryPool } from '../../services/content';
import ModuleMiniCard from './ModuleMiniCard';

interface Props {
  world: World; module: LearningModule;
  onClose: () => void; onSelect: (id: string) => void; onStart: () => void; onToggle: () => void;
  onEdit: () => void; onAdd: () => void; onExpand: () => Promise<void>;
}

const STATUS_CHIP = {
  completed: 'bg-lime text-forest', current: 'bg-coral text-forest', locked: 'bg-ivory/20 text-ivory',
} as const;

export default function ModulePanel({ world, module: m, onClose, onSelect, onStart, onToggle, onEdit, onAdd, onExpand }: Props) {
  const [expanding, setExpanding] = useState(false);
  const status = statusOf(world, m);
  const isRoot = m.kind === 'root';
  const pre = prereqsOf(world, m).filter((p) => p.kind !== 'root');
  const related = childrenOf(world, m);
  const blocker = pre.find((p) => !p.completed);
  const group = isRoot ? world.modules.filter((x) => x.kind !== 'root') : world.modules.filter((x) => x.region === m.region);
  const done = group.filter((x) => x.completed).length;
  const pct = group.length ? Math.round((done / group.length) * 100) : 0;
  const label = status === 'completed' ? 'Completed' : status === 'locked' ? 'Locked' : 'Ready to learn';

  const ready = masteryPool(world).length, need = masteryNeeded(world);
  const mastered = world.history.some((h) => h.type === 'mastery' && (h.score ?? 0) >= 80);
  const tile = (Icon: typeof Clock, value: string, name: string) => (
    <div className="rounded-2xl bg-ivory-deep p-3 text-center"><Icon size={16} className="mx-auto mb-1 text-forest" /><p className="font-display text-lg font-bold leading-none">{value}</p><p className="mt-1 text-xs text-ink-500">{name}</p></div>
  );

  return (
    <motion.aside initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 60, opacity: 0 }} transition={{ type: 'spring', damping: 26, stiffness: 260 }}
      className="absolute inset-x-0 bottom-0 z-20 flex max-h-[72%] flex-col overflow-hidden rounded-t-[32px] bg-ivory shadow-lift md:inset-y-3 md:left-auto md:right-3 md:max-h-none md:w-[420px] md:rounded-[32px]">
      <div className="relative bg-forest p-6 pb-6 text-ivory">
        <span className="absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-25" style={{ background: m.color }} />
        <button onClick={onClose} aria-label="Close panel" className="absolute right-4 top-4 z-10 rounded-xl p-1.5 text-sage hover:bg-white/10 hover:text-lime"><X size={18} /></button>
        <div className="relative flex items-start gap-4">
          <ProgressRing pct={pct} size={68} stroke={7} color={m.color} track="rgba(255,255,255,.14)"><span className="text-sm font-bold">{pct}%</span></ProgressRing>
          <div className="min-w-0 pr-8">
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-forest" style={{ background: m.color }}>{isRoot ? 'Central topic' : m.region}</span>
            <h2 className="mt-2 text-2xl font-bold leading-tight">{m.title}</h2>
          </div>
        </div>
        {!isRoot && <span className={`relative mt-4 inline-flex rounded-full px-3 py-1 text-xs font-bold ${STATUS_CHIP[status]}`}>{label}</span>}
        <p className="relative mt-3 text-sm text-sage">{isRoot ? `${done} of ${group.length} modules complete across this world.` : `${done} of ${group.length} modules complete in ${m.region}.`}</p>
      </div>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
        <p className="text-ink-700">{m.description}</p>
        {!isRoot && <div className="grid grid-cols-3 gap-3">{tile(Clock, `${m.minutes}m`, 'Duration')}{tile(Target, String(m.objectives.length), 'Objectives')}{tile(Layers, String(m.terms.length), 'Key terms')}</div>}
        {!isRoot && (
          <section>
            <h3 className="mb-3 text-lg font-bold">Discovery trail</h3>
            <ol className="stage grid grid-cols-4 gap-2 !p-4 text-center text-xs">{[['flashcards', 'Cards'], ['quiz', 'Quiz'], ['matching', 'Match'], ['assessment', 'Assess']].map(([t, name], k) => {
              const ok = activityDone(world, m.id, t);
              return <li key={t}><span className={`mx-auto mb-1 grid h-9 w-9 place-items-center rounded-full font-bold ${ok ? 'bg-lime text-forest' : 'border-2 border-dashed border-ivory/40'}`}>{ok ? <CheckCircle2 size={18} aria-label="Done" /> : k + 1}</span>{name}</li>;
            })}</ol>
          </section>
        )}
        {!isRoot && (
          <section>
            <h3 className="mb-3 text-lg font-bold">What you’ll learn</h3>
            <ul className="space-y-2">{m.objectives.map((o, i) => (
              <li key={i} className="flex gap-3 rounded-2xl bg-white p-3 text-sm shadow-card"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime text-forest"><CheckCircle2 size={13} /></span>{o}</li>
            ))}</ul>
          </section>
        )}
        {!isRoot && (
          <section>
            <h3 className="mb-3 text-lg font-bold">Unlocked by</h3>
            {pre.length ? <div className="space-y-2">{pre.map((p) => <ModuleMiniCard key={p.id} module={p} status={statusOf(world, p)} onClick={() => onSelect(p.id)} />)}</div>
              : <p className="rounded-2xl bg-ivory-deep p-3 text-sm text-ink-500">Nothing required — you can start here.</p>}
          </section>
        )}
        <section>
          <h3 className="mb-3 text-lg font-bold">{isRoot ? 'Regions' : 'Leads to'}</h3>
          {related.length ? <div className="space-y-2">{related.map((p) => <ModuleMiniCard key={p.id} module={p} status={statusOf(world, p)} onClick={() => onSelect(p.id)} />)}</div>
            : <p className="rounded-2xl bg-ivory-deep p-3 text-sm text-ink-500">Nothing builds on this yet. Use “Discover more” to grow the map.</p>}
        </section>
      </div>

      <div className="space-y-2 border-t border-ivory-line bg-white p-4">
        {!isRoot && (
          <div className="flex gap-2">
            <Button className="flex-1" onClick={onStart} disabled={status === 'locked'}><Play size={16} /> Start learning</Button>
            <Button variant="lime" onClick={onToggle} disabled={status === 'locked'}>{m.completed ? <><Undo2 size={16} /> Undo</> : <><CheckCircle2 size={16} /> Done</>}</Button>
          </div>
        )}
        {isRoot && (
          <>
            <Button className="w-full" onClick={onStart} disabled={!need || ready < need}><Play size={16} /> {mastered ? 'Retake final mastery' : 'Start final mastery'}</Button>
            <p className="text-center text-xs text-ink-500">{mastered ? 'Mastery earned.' : ready < need ? `Complete ${need - ready} more module${need - ready === 1 ? '' : 's'} to unlock.` : `Ready, using ${ready} completed modules.`}</p>
          </>
        )}
        {status === 'locked' && blocker && <p className="text-center text-xs text-ink-500">Complete “{blocker.title}” first to unlock this module.</p>}
        <div className="flex gap-2">
          {!isRoot && <Button variant="secondary" size="sm" className="flex-1" onClick={onEdit}><Pencil size={14} /> Edit</Button>}
          <Button variant="coral" size="sm" className="flex-[1.5] whitespace-nowrap" disabled={expanding} onClick={async () => { setExpanding(true); await onExpand(); setExpanding(false); }}><Compass size={14} /> {expanding ? 'Discovering…' : <>Discover<span className="sr-only sm:not-sr-only">&nbsp;more</span></>}</Button>
          <Button variant="secondary" size="sm" className="flex-1" onClick={onAdd}><PlusCircle size={14} /> Add</Button>
        </div>
      </div>
    </motion.aside>
  );
}
