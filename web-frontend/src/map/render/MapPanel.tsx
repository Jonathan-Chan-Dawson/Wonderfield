import { useState } from 'react';
import { Missions } from '../ui/Missions';
import { BookOpen, NotebookPen } from 'lucide-react';
import type { World } from '../../types';
import { useWorlds } from '../../hooks/useWorlds';
import Settings from '../../common/Settings';
import FieldGuide from '../../world/FieldGuide';
import Button from '../../common/Button';
import ProgressBar from '../../common/ProgressBar';
import Sheet from '../../study/Sheet';
import { sourceLabel } from '../../study/studyWorld';
import { regionsFor } from '../generation/regions';
import { nextModule, progressOf, statusOf } from '../../utils/world';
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
          {query.trim() ? 'No matching discoveries.' : 'Keep a Wonderseed lesson to find it here.'}
        </p>
      )}
    </>
  );
}

type Props = {
  world: World;
  visitRegion?: (ids: string[]) => void;
  plant?: (id: string) => void;
  returnView?: () => void;
  panel: Panel;
  close: () => void;
  open: (id: string) => void;
};

function Overview({ world, open, visitRegion, returnView, plant }: Props) {
  const course = world.expedition?.expedition;
  const regions = course && world.chart ? regionsFor(course, world.chart.seed) : [];
  const [selection, select] = useState('');
  const region = regions.find(r => r.id === selection);
  const modules = world.modules.filter(m => m.kind !== 'root' && (!region || region.conceptIds.includes(m.id)));
  const { done, total, pct } = progressOf({ ...world, modules });
  const next = region ? modules.find(m => statusOf(world,m) === 'current') : nextModule(world);
  const prefKey = 'wf:overview:' + world.id;
  const [favorite, pin] = useState(() => {
    try { return localStorage.getItem(prefKey); } catch { return null; }
  });
  const [temporary, warn] = useState(false);
  const saved = modules.find(m => m.id === favorite);
  const origin = world.expedition?.origin;
  const destinations = region?.conceptIds.filter(id => world.chart?.plots.some(p => p.id === id));
  return <div className="grid gap-4">
    <h3 className="text-xl font-bold">Overview</h3>
    {!region && <Missions world={world} full />}
    {regions.length > 0 && <label className="grid min-w-0 gap-1">
      Show
      <select className="w-full rounded-lg border bg-white p-3" value={selection} onChange={e=>select(e.target.value)}>
        <option value="">Whole world</option>
        {regions.map(r=><option key={r.id} value={r.id}>{r.title}</option>)}
      </select>
    </label>}
    <p className="font-semibold">{region?.guidingQuestion || world.prompt}</p>
    {!region && course?.objective && course.objective !== world.prompt && <p>{course.objective}</p>}
    {next && <Button variant="lime" onClick={() => open(next.id)}>
      <BookOpen size={18} />{done ? 'Continue' : 'Start'} · {next.title}
    </Button>}
    {total > 0 && <><ProgressBar pct={pct} /><strong>{done} of {total} stops complete</strong></>}
    {plant && modules.length > 0 && <Button onClick={() => plant(modules[0].id)}>Plant a Wonderseed</Button>}
    {visitRegion && !!destinations?.length && <div className="grid gap-1">
      <Button onClick={()=>visitRegion(destinations)}>Show {region?.title} on map</Button>
      <small>Return to your previous view from Places.</small>
    </div>}
    {returnView && <button className="min-h-11 underline" onClick={returnView}>Return to previous view</button>}
    {saved && <button className="min-h-11 text-left font-semibold underline" onClick={()=>open(saved.id)}>Pinned · {saved.title}</button>}
    {temporary && <small role="status">Pin changes only last while this panel is open.</small>}
    <ul className="divide-y divide-forest/20">
      {modules.map(m=><li key={m.id} className="flex items-center gap-3 py-2">
        <button className="grid min-h-11 min-w-0 flex-1 text-left" onClick={()=>open(m.id)}>
          <strong>{m.title}</strong>
          <small>{m.discovery ? 'Discovery' : m.practiceOf ? 'Practice' : m.completed ? 'Complete' : 'Study'}
            {m.mastery?.firstScore !== undefined && ' · First try '+m.mastery.firstScore+'%'}
            {m.mastery?.independent && (m.mastery.firstScore === 100 ? ' · Independent success' : ' · Independent attempt')}
            {m.studyNote && ' · Note saved'}
          </small>
        </button>
        <button className="min-h-11 min-w-11 underline" aria-label={'Pin '+m.title} aria-pressed={favorite===m.id}
          onClick={()=>{
            const id = favorite===m.id ? null : m.id;
            pin(id);
            try {
              if(id) localStorage.setItem(prefKey,id);
              else localStorage.removeItem(prefKey);
              warn(false);
            } catch { warn(true); }
          }}>{favorite===m.id ? 'Unpin' : 'Pin'}</button>
      </li>)}
    </ul>
    <details><summary>World source and XP</summary>
      {origin === 'reviewed' && world.modules.some(m => m.discovery && m.discoveryOrigin!=='authored')
        ? 'Reviewed + AI branches' : sourceLabel(origin ?? 'unknown')}
      {' · '}{world.history.reduce((n,h)=>n+(h.xp??0),0)} XP
    </details>
  </div>;
}

export default function MapPanel(props: Props) {
  const { world, panel, close, open } = props;
  if (panel === 'guide') return <FieldGuide world={world} onDismiss={close} travel={open} />;
  if (panel === 'settings') return <Settings onDismiss={close} />;
  if (panel === 'journal')
    return (
      <Sheet title="Journal" close={close}>
        <Journal />
      </Sheet>
    );
  if (panel === 'details') {
    return <Sheet title={world.title} close={close}>
      <Overview key={world.id} {...props} />
    </Sheet>;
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
