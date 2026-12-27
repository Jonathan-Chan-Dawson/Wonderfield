import {usePreferences} from '../hooks/usePreferences'
import Settings from '../common/Settings'
import {useStudyAudio} from '../audio'
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Compass, History, List, Map as MapIcon, Play, Trash2 } from 'lucide-react';
import { useWorlds } from '../hooks/useWorlds';
import { useRewards } from '../hooks/useRewards';
import { ai } from '../services/ai';
import { addConnectedModule, addModules, deleteModule, logHistory, patchModule, setCompleted } from '../services/worldOps';
import { nextModule, progressOf, statusOf } from '../utils/world';
import { XP } from '../utils/stats';
import type { ActivityType, LearningModule, Point } from '../types';
import KnowledgeMap from '../map/KnowledgeMap';
import ModulePanel from '../modules/ModulePanel';
import EditModuleDialog from '../modules/EditModuleDialog';
import AddModuleDialog from '../modules/AddModuleDialog';
import ActivityModal, { type LogExtra } from '../activities/ActivityModal';
import ActivityList from '../world/ActivityList';
import ModuleListView from '../world/ModuleListView';
import Modal from '../common/Modal';
import ConfirmDialog from '../common/ConfirmDialog';
import ProgressBar from '../common/ProgressBar';
import EmptyState from '../common/EmptyState';
import Button from '../common/Button';

export default function WorldPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { getWorld, updateWorld, deleteWorld } = useWorlds();
  const { awardXp, celebrate } = useRewards();
  const world = getWorld(id);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const preferences=usePreferences()
  const [view,setView]=useState(preferences.view)
  const [learning, setLearning] = useState<LearningModule | null>(null);
  useStudyAudio(!!learning)
  const [editing, setEditing] = useState<LearningModule | null>(null);
  const [adding, setAdding] = useState<LearningModule | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const opened = useRef(false);

  const update = useCallback((fn: Parameters<typeof updateWorld>[1]) => id && updateWorld(id, fn), [id, updateWorld]);
  const focus = useCallback((mid: string) => { setSelectedId(mid); setFocusId(mid); }, []);

  useEffect(() => {
    if (!world || opened.current) return;
    opened.current = true;
    update((w) => ({ ...w, lastOpenedAt: new Date().toISOString() }));
    if (params.get('continue')) {
      const next = nextModule(world);
      if (next) focus(next.id);
      setParams({}, { replace: true });
    }
  }, [world, update, params, setParams, focus]);

  if (!world) {
    return (
      <div className="grid h-full place-items-center p-6">
        <EmptyState icon={<Compass size={28} />} title="This world doesn’t exist" text="It may have been deleted from this browser.">
          <Link to="/library"><Button>Back to dashboard</Button></Link>
        </EmptyState>
      </div>
    );
  }

  const selected = world.modules.find((m) => m.id === selectedId) ?? null;
  const { done, total, pct } = progressOf(world);
  const next = nextModule(world);

  const complete = (m: LearningModule) => {
    const after = setCompleted(world, m.id, true);
    const unlocked = after.modules.filter((x) => statusOf(world, x) === 'locked' && statusOf(after, x) !== 'locked').map((x) => x.title);
    const mastered = progressOf(after).pct === 100;
    update((w) => (w.modules.find((x) => x.id === m.id)?.completed ? w : setCompleted(w, m.id, true)));
    celebrate({ title: mastered ? 'World mastered!' : 'Module complete!', subtitle: mastered ? `You finished every module in ${world.title}.` : m.title, xp: XP.completed, unlocked });
  };
  const toggle = (m: LearningModule) => (m.completed ? update((w) => setCompleted(w, m.id, false)) : complete(m));
  const log = (m: LearningModule, type: ActivityType, detail: string, extra: LogExtra) => {
    update((w) => logHistory(w, m, type, detail, extra));
    awardXp(extra.xp, detail);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-full flex-col bg-forest">
      <header className="z-30 flex flex-wrap items-center gap-x-3 gap-y-2 bg-ivory px-3 py-2.5 shadow-card md:px-4 md:py-3">
        <Link to="/library" aria-label="Back to dashboard" className="inline-flex items-center gap-1.5 rounded-2xl px-2.5 py-2 text-sm font-semibold hover:bg-forest/10"><ArrowLeft size={16} /> <span className="hidden sm:inline">My worlds</span></Link>
        <div className="min-w-0 flex-1 basis-32">
          <h1 className="truncate text-lg font-bold leading-tight">{world.title}</h1>
          <div className="flex items-center gap-3"><ProgressBar pct={pct} className="w-24 sm:w-44" /><span className="text-xs text-ink-500">{done}/{total} · {pct}%</span></div>
        </div>
        <Settings />
        <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
          <div role="tablist" aria-label="View" className="flex rounded-2xl bg-ivory-deep p-1">
            {([['map', MapIcon, 'Map'], ['list', List, 'List']] as const).map(([v, Icon, label]) => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold ${view === v ? 'bg-forest text-lime' : ''}`}><Icon size={14} /> {label}</button>
            ))}
          </div>
          <Button size="sm" variant="lime" disabled={!next} onClick={() => { if (next) { setView('map'); focus(next.id); } }}><Play size={14} /> <span className="hidden sm:inline">{next ? 'Continue learning' : 'All complete'}</span><span className="sm:hidden">{next ? 'Next' : 'Done'}</span></Button>
          <Button size="sm" variant="secondary" aria-label="History" onClick={() => setShowHistory(true)}><History size={14} /> <span className="hidden sm:inline">History</span></Button>
          <Button size="sm" variant="ghost" aria-label="Delete world" onClick={() => setConfirmDelete(true)}><Trash2 size={16} /></Button>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <div className={view === 'list' ? 'invisible h-full' : 'h-full'}>
          <KnowledgeMap world={world} selectedId={selectedId} focusId={focusId} onSelect={setSelectedId} onMove={(mid, p: Point) => update((w) => patchModule(w, mid, { position: p }))} />
        </div>
        {view === 'list' && <div className="absolute inset-0 overflow-auto"><ModuleListView world={world} onSelect={(mid) => setSelectedId(mid)} /></div>}
        <AnimatePresence>
          {selected && (
            <ModulePanel key={selected.id} world={world} module={selected} onClose={() => setSelectedId(null)} onSelect={focus}
              onStart={() => setLearning(selected)} onToggle={() => toggle(selected)} onEdit={() => setEditing(selected)} onAdd={() => setAdding(selected)}
              onExpand={async () => { const r = await ai.expandTopic(world, selected); update((w) => addModules(w, r.modules, r.edges)); setFocusId(r.modules[0].id); awardXp(5, `Discovered ${r.modules.length} new modules`); }} />
          )}
        </AnimatePresence>
      </div>

      <ActivityModal world={world} module={learning && world.modules.find((m) => m.id === learning.id) || null} onClose={() => setLearning(null)}
        onLog={(type, detail, extra) => learning && log(learning, type, detail, extra)}
        onPassQuiz={() => { const m = learning && world.modules.find((x) => x.id === learning.id); if (m && !m.completed) complete(m); }} />
      <EditModuleDialog module={editing} onClose={() => setEditing(null)} onSave={(patch) => editing && update((w) => patchModule(w, editing.id, patch))}
        onDelete={() => { if (editing) { update((w) => deleteModule(w, editing.id)); setSelectedId(null); } }} />
      <AddModuleDialog parent={adding} onClose={() => setAdding(null)}
        onAdd={(title, desc) => { if (!adding) return; const r = addConnectedModule(world, adding, title, desc); update(() => r.world); focus(r.module.id); awardXp(5, `Added “${title}”`); }} />
      <Modal open={showHistory} onClose={() => setShowHistory(false)} title="Learning history" wide>
        {world.history.length ? <ActivityList entries={world.history} /> : <p className="text-ink-500">No activity yet.</p>}
      </Modal>
      <ConfirmDialog open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete this world?" confirmLabel="Delete world"
        message={`“${world.title}” and all of its progress will be removed from this browser. This can’t be undone.`}
        onConfirm={() => { deleteWorld(world.id); navigate('/library'); }} />
    </motion.div>
  );
}
