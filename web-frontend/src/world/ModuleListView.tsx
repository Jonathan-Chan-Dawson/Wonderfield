import { motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Clock3, PencilLine, Play } from 'lucide-react';
import { activities } from '../activities/presentation';
import type { World } from '../types';
import { nextModule, prereqsOf, statusOf } from '../utils/world';
import ModuleMiniCard from '../modules/ModuleMiniCard';

const states = {
  completed: { label: 'Complete', icon: CheckCircle2, style: 'bg-sage-soft' },
  current: { label: 'Ready', icon: Play, style: 'bg-lime' },
  locked: { label: 'Practice', icon: PencilLine, style: 'bg-ivory-deep' },
};

/** The list follows the numbered map and opens the same activity dialogs. */
export default function ModuleListView({
  world,
  onSelect,
}: {
  world: World;
  onSelect: (id: string) => void;
}) {
  if (world.chart && world.expedition) {
    const { expedition } = world.expedition;
    const next = nextModule(world);
    const remaining = world.modules.reduce((sum, m) => sum + (m.completed ? 0 : m.minutes), 0);
    return (
      <div className="h-full overflow-y-auto bg-ivory px-3 pb-20 pt-5 text-forest sm:px-6 sm:pt-8">
        <div className="mx-auto max-w-3xl">
          <header className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
            <h2 className="text-2xl font-bold sm:text-3xl">Learning path</h2>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-700">
              {remaining ? (
                <>
                  <Clock3 size={16} aria-hidden="true" /> About {remaining} min left
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} aria-hidden="true" /> All stops complete
                </>
              )}
            </p>
          </header>
          <ol className="space-y-3">
            {world.modules.map((m, index) => {
              const activity = expedition.modules.find((a) => a.key === m.id);
              if (!activity) return null;
              const { label, icon: Icon } = activities[activity.type];
              const status = statusOf(world, m);
              const { label: state, icon: StateIcon, style } = states[status];
              const isNext = next?.id === m.id;
              const required =
                status === 'locked'
                  ? prereqsOf(world, m).filter((p) => !p.completed && p.kind !== 'root')
                  : [];
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-current={isNext ? 'step' : undefined}
                    onClick={() => onSelect(m.id)}
                    className={
                      'flex w-full scroll-my-3 items-center gap-3 rounded-3xl border bg-white p-4 text-left shadow-card transition-colors hover:bg-brand-soft focus-visible:outline-forest sm:gap-5 sm:p-5 ' +
                      (isNext ? 'border-forest-600' : 'border-forest/15')
                    }
                  >
                    <span
                      className={
                        'grid h-9 w-9 shrink-0 place-items-center rounded-full font-bold tabular-nums sm:h-11 sm:w-11 ' +
                        (isNext ? 'bg-forest text-lime' : 'bg-ivory')
                      }
                    >
                      <span className="sr-only">Stop </span>
                      {index + 1}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-ink-700">
                          <span className="inline-flex items-center gap-1.5">
                            <Icon size={16} aria-hidden="true" />
                            {label}
                          </span>
                          <span>{m.minutes} min</span>
                          {m.discovery && <span>{m.discoveryOrigin==='authored'?'Authored lesson':'AI branch'}</span>}
                          {m.mastery?.firstScore !== undefined && (
                            <span>First pass {m.mastery.firstScore}%</span>
                          )}
                        </span>
                        <span className="mt-1 block text-lg font-bold leading-tight">{m.title}</span>
                        {required.length > 0 && (
                          <span className="mt-1.5 block text-sm text-ink-700">
                            Practice now. Finish {required.map((p) => p.title).join(', ')} to{' '}
                            {activity.type === 'quiz' ? 'save your score and earn XP.' : 'earn XP.'}
                          </span>
                        )}
                      </span>
                      <span
                        className={
                          'inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ' +
                          style
                        }
                      >
                        <StateIcon size={15} aria-hidden="true" />
                        {state}
                      </span>
                    </span>
                    <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-forest-600" />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    );
  }

  const regions = [...new Set(world.modules.filter((m) => m.kind !== 'root').map((m) => m.region))];
  return (
    <div className="h-full overflow-y-auto bg-ivory px-4 pb-28 pt-4">
      {regions.map((r, i) => {
        const mods = world.modules.filter((m) => m.region === r && m.kind !== 'root');
        const done = mods.filter((m) => m.completed).length;
        return (
          <motion.section
            key={r}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="mb-5 rounded-[28px] bg-white p-4 shadow-card"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <span
                  className="h-3.5 w-3.5 rounded-full border border-forest/30"
                  style={{ background: mods[0].color }}
                />
                {r}
              </h3>
              <span className="rounded-full bg-ivory-deep px-2.5 py-1 text-xs font-semibold">
                {done}/{mods.length}
              </span>
            </div>
            <div className="space-y-2">
              {mods.map((m) => (
                <ModuleMiniCard
                  key={m.id}
                  module={m}
                  status={statusOf(world, m)}
                  onClick={() => onSelect(m.id)}
                />
              ))}
            </div>
          </motion.section>
        );
      })}
      {world.modules
        .filter((m) => m.kind === 'root')
        .map((m) => (
          <button
            key={m.id}
            onClick={() => onSelect(m.id)}
            className="w-full rounded-[28px] bg-forest p-5 text-left text-ivory shadow-card"
          >
            <span className="block font-display text-lg font-bold text-lime">Final mastery</span>
            <span className="text-sm text-sage">Bring every concept together in one challenge.</span>
          </button>
        ))}
    </div>
  );
}
