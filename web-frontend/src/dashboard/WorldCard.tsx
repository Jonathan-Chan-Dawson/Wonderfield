import { useState } from 'react';
import { Link } from 'react-router-dom';
import Sheet from '../study/Sheet';
import { ArrowUpRight, MoreHorizontal, Map, Play, Trash2 } from 'lucide-react';
import type { World } from '../types';
import { timeAgo } from '../utils/format';
import { resumePoint, shelf } from './shelf';
import { progressOf } from '../utils/world';
import ProgressBar from '../common/ProgressBar';
import { useWorlds } from '../hooks/useWorlds';
import { parseExpedition } from '../services/expedition';
import { makeWorld, sourceLabel } from '../study/studyWorld';

export default function WorldCard({ world, onDelete, organize }: {
  world: World;
  onDelete: (id: string) => void;
  organize: (id: string, change: {pinned?:boolean; archived?:boolean; folder?:string; title?:string}) => void;
}) {
  const { addWorld } = useWorlds();
  const [copyError, setCopyError] = useState('');
  // Only copy an intact starter. Later discoveries depend on stored anchors and revision history.
  const canCopy = world.expedition && !world.chart?.rift && !world.modules.some(m=>m.discovery || m.edited || m.practiceOf);
  function duplicate() {
    if (!world.expedition || !canCopy) return;
    try {
      const expedition = parseExpedition(world.expedition.expedition);
      const copy = makeWorld({...world.expedition,expedition},world.prompt);
      copy.title = world.title.slice(0,72) + ' (copy)';
      if (world.atlas) copy.atlas = { ...world.atlas };
      addWorld(copy);
      show(false);
    } catch {
      setCopyError('This route cannot be duplicated safely. Your original is unchanged.');
    }
  }
  const [menu, show] = useState(false);
  const { next, to } = resumePoint(world);
  const { pinned, archived, folder } = shelf(world.id);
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
        <span className="wf-label">{pinned && 'Pinned · '}{source}</span>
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
        <p className="wf-muted mt-2 line-clamp-2">{next?.discovery || world.prompt}</p>
        {folder && <p className="mt-1 text-sm font-semibold">{folder}</p>}
      </Link>
      <ProgressBar pct={pct} />
      <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm">
        <span>
          {done} of {total} stops
        </span>
        <span>Opened {timeAgo(world.lastOpenedAt)}</span>
      </div>
      {next && <Link className="wf-link relative z-10 mt-2 min-h-11" to={to}>Resume {next.title}</Link>}
      {menu && (
        <Sheet title={world.title} close={() => show(false)}>
          <p className="mb-3 text-sm text-ink-700">
            {source} · {done} of {total} complete
          </p>
          <div className="grid gap-2">
            {next && (
              <Link
                className="flex items-center gap-3 rounded-2xl bg-forest p-4 font-semibold text-white"
                to={to}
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
            <div className="flex flex-wrap gap-3">
              <button className="wf-link min-h-11" onClick={() => {organize(world.id,{pinned:!pinned});show(false);}}>{pinned ? 'Unpin' : 'Pin world'}</button>
              <button className="wf-link min-h-11" onClick={() => {organize(world.id,{archived:!archived});show(false);}}>{archived ? 'Restore world' : 'Archive world'}</button>
            </div>
            <details>
              <summary className="cursor-pointer py-3 font-semibold">Rename or move</summary>
              <form className="grid gap-3 py-2" onSubmit={event=>{
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                const title = String(data.get('title')).trim();
                if (!title) return;
                organize(world.id,{title,folder:String(data.get('folder')).trim()});
                show(false);
              }}>
                <label>World name<input className="wf-input block w-full rounded-xl p-3" required pattern=".*\S.*" name="title" maxLength={80} defaultValue={world.title}/></label>
                <label>Folder<input className="wf-input block w-full rounded-xl p-3" name="folder" placeholder="Leave empty to remove from folder" maxLength={48} defaultValue={folder}/></label>
                <button className="min-h-11 rounded-xl bg-forest font-semibold text-white">Save changes</button>
              </form>
            </details>
            {canCopy && <details>
              <summary className="cursor-pointer py-3 font-semibold">Duplicate route</summary>
              <p className="mb-2">Start a fresh copy in this browser without progress, attempts or personal notes.</p>
              <button className="min-h-11 rounded-xl bg-forest px-4 font-semibold text-white" onClick={duplicate}>Create fresh copy</button>
              {copyError && <p role="alert">{copyError}</p>}
            </details>}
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
          <p>“{world.title}” and its progress ({done} of {total} stops complete) will be removed from this browser. This can’t be undone.</p>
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
