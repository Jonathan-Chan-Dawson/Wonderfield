import { useState } from 'react';
import { BookOpen, NotebookPen } from 'lucide-react';
import type { World } from '../../types';
import { useWorlds } from '../../hooks/useWorlds';
import Settings from '../../common/Settings';
import FieldGuide from '../../world/FieldGuide';
import Button from '../../common/Button';
import ProgressBar from '../../common/ProgressBar';
import Sheet from '../../study/Sheet';
import { sourceLabel } from '../../study/studyWorld';
import { nextModule, progressOf } from '../../utils/world';
import DiscoveryJournal, { savedDiscoveries } from '../../dashboard/DiscoveryJournal';

export type Panel = 'guide' | 'details' | 'journal' | 'settings';

function Journal() {
  const { worlds } = useWorlds();
  const [query, setQuery] = useState('');
  return (
    <>
      <label className="grid gap-2 font-semibold">
        Search saved discoveries
        <input
          type="search"
          className="min-w-0 rounded-xl border border-forest/30 bg-white p-3 font-normal"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Question, lesson or world"
        />
      </label>
      {savedDiscoveries(worlds, query).length ? (
        <DiscoveryJournal worlds={worlds} query={query} />
      ) : (
        <p role="status" className="mt-5">
          {query.trim() ? 'No matching discoveries.' : 'Keep a Wonder Beacon lesson to find it here.'}
        </p>
      )}
    </>
  );
}

type Props = {
  world: World;
  panel: Panel;
  close: () => void;
  open: (id: string) => void;
};

export default function MapPanel({ world, panel, close, open }: Props) {
  if (panel === 'guide') return <FieldGuide world={world} onDismiss={close} travel={open} />;
  if (panel === 'settings') return <Settings onDismiss={close} />;
  if (panel === 'journal')
    return (
      <Sheet title="Journal" close={close}>
        <Journal />
      </Sheet>
    );
  if (panel === 'details') {
    const { done, total, pct } = progressOf(world);
    const next = nextModule(world);
    const origin = world.expedition?.origin;
    return (
      <Sheet title={world.title} close={close}>
        <div className="grid gap-4">
          <span>
            {origin === 'reviewed' && world.modules.some((m) => m.discovery && m.discoveryOrigin!=='authored')
              ? 'Reviewed + AI branches'
              : sourceLabel(origin ?? 'unknown')}
          </span>
          <ProgressBar pct={pct} />
          <strong>
            {done} of {total} stops complete · {world.history.reduce((n, h) => n + (h.xp ?? 0), 0)} XP
          </strong>
          {next && (
            <Button variant="lime" onClick={() => open(next.id)}>
              <BookOpen size={18} />
              Continue learning
            </Button>
          )}
        </div>
      </Sheet>
    );
  }
  return null;
}

export function FieldNotes({ world, open }: Pick<Props, 'world' | 'open'>) {
  const notes = world.modules.filter((m) => !!m.studyNote);
  return (
    <div className="mt-6 grid gap-2 border-t border-forest/20 pt-4">
      <h3 className="flex items-center gap-2 font-bold">
        <NotebookPen size={18} />
        My notes
      </h3>
      {notes.length ? (
        notes.map((m) => (
          <button
            key={m.id}
            className="grid gap-1 rounded-xl bg-white p-3 text-left"
            onClick={() => open(m.id)}
          >
            <strong>{m.title}</strong>
            <span className="whitespace-pre-wrap">{m.studyNote}</span>
          </button>
        ))
      ) : (
        <p>Notes you add to lessons in this world appear here.</p>
      )}
    </div>
  );
}
