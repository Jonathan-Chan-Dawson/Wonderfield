import { useState } from 'react';
import { Link } from 'react-router-dom';
import Sheet from '../study/Sheet';
import { ArrowUpRight, MoreHorizontal, Map, Play, Trash2 } from 'lucide-react';
import type { World } from '../types';
import { timeAgo } from '../utils/format';
import { nextModule, progressOf } from '../utils/world';
import ProgressBar from '../common/ProgressBar';
import { sourceLabel } from '../study/studyWorld';

export default function WorldCard({ world, onDelete }: { world: World; onDelete: (id: string) => void }) {
  const [menu, show] = useState(false);
  const next = nextModule(world);
  const [confirm, setConfirm] = useState(false);
  const { done, total, pct } = progressOf(world);
  const source = !world.expedition
    ? 'Editable outline'
    : world.modules.some((m) => m.discovery && m.discoveryOrigin!=='authored') && world.expedition.origin === 'reviewed'
      ? 'Reviewed + AI'
      : sourceLabel(world.expedition.origin);
  return (
    <article className="wf-panel relative flex flex-col p-5">
      <div className="flex items-center justify-between">
        <span className="wf-label">{source}</span>
        <button
          onClick={() => show(true)}
          aria-haspopup="dialog"
          aria-label={'Options for ' + world.title}
          className="relative z-10 -mr-3 -mt-2 grid h-11 w-11 place-items-center rounded-xl text-ink-500 hover:bg-sage-soft"
        >
          <MoreHorizontal size={20} />
        </button>
      </div>
      <Link
        aria-label={'Open ' + world.title}
        className="mb-4 grow after:absolute after:inset-0 after:rounded-3xl"
        to={'/world/' + world.id}
      >
        <h3 className="text-xl font-bold leading-tight">
          {world.title} <ArrowUpRight className="inline" size={18} />
        </h3>
      </Link>
      <ProgressBar pct={pct} />
      <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm">
        <span>
          {done} of {total} stops
        </span>
        <span>Opened {timeAgo(world.lastOpenedAt)}</span>
      </div>
      {menu && (
        <Sheet title={world.title} close={() => show(false)}>
          <p className="mb-3 text-sm text-ink-700">
            {source} · {done} of {total} complete
          </p>
          <div className="grid gap-2">
            {next && (
              <Link
                className="flex items-center gap-3 rounded-2xl bg-forest p-4 font-semibold text-white"
                to={'/world/' + world.id + '?continue=1'}
              >
                <Play size={18} />
                Resume {next.title}
              </Link>
            )}
            <Link
              className="flex items-center gap-3 rounded-2xl bg-white p-4 font-semibold"
              to={'/world/' + world.id}
            >
              <Map size={18} />
              Open world
            </Link>
            <button
              onClick={() => {
                show(false);
                setConfirm(true);
              }}
              className="flex items-center gap-3 rounded-2xl p-4 font-semibold text-[#932f1a] hover:bg-coral-soft"
            >
              <Trash2 size={18} />
              Delete world
            </button>
          </div>
        </Sheet>
      )}
      {confirm && (
        <Sheet title="Delete this world?" close={() => setConfirm(false)}>
          <p>“{world.title}” and its progress will be removed from this browser. This can’t be undone.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="wf-primary" onClick={() => setConfirm(false)}>Keep it</button>
            <button className="min-h-12 rounded-xl bg-[#922f23] px-4 font-semibold text-white"
              onClick={() => onDelete(world.id)}>Delete world</button>
          </div>
        </Sheet>
      )}
    </article>
  );
}
