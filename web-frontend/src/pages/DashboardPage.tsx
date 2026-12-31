import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Library, Plus, Search, Sparkles, Telescope } from 'lucide-react';
import { useWorlds } from '../hooks/useWorlds';
import ByteGuide from '../common/ByteGuide';
import { useProfileName } from '../hooks/useProfile';
import { computeStats } from '../utils/stats';
import { FEATURED } from '../data/discover';
import Observatory from '../dashboard/Observatory';
import StatsHero from '../dashboard/StatsHero';
import ContinueCard from '../dashboard/ContinueCard';
import WorldCard from '../dashboard/WorldCard';
import DiscoveryCard from '../dashboard/DiscoveryCard';
import DailyChallengeCard from '../dashboard/DailyChallengeCard';
import DiscoveryJournal from '../dashboard/DiscoveryJournal';
import { recentWorlds, resumeWorld, searchWorlds } from '../dashboard/library';
import EmptyState from '../common/EmptyState';
import Button from '../common/Button';

import { setShelf, shelf } from '../dashboard/shelf';
import { progressOf } from '../utils/world';
import { SubjectBrowser } from '../dashboard/SubjectBrowser';
import { questionDraft as draft } from '../dashboard/questionDraft';

function FirstQuestion({ compact = false }) {
  const [question, ask] = useState(draft.text);
  const navigate = useNavigate();
  return (
    <div className="wf-question">
      {!compact && <><h1>What do you <i>wonder?</i></h1>
      <p>Ask a question. Explore the answer one place at a time.</p></>}
      <label htmlFor="home-question">{compact ? 'Ask a new question' : 'Your question'}</label>
      <form onSubmit={(event) => {
        event.preventDefault();
        navigate('/create', { state: { bytePrompt: question, fromHome: true } });
      }}>
        <Search size={21} aria-hidden />
        <input
          id="home-question"
          value={question}
          maxLength={600}
          onSelect={e => { draft.cursor = e.currentTarget.selectionStart ?? 0; }}
          onChange={(event) => { draft.text = event.target.value; ask(draft.text); }}
          placeholder="A topic or question"
        />
        <button type="submit" aria-label="Plan my world" className="wf-gold">
          <span>Plan my world</span> <ArrowRight size={19} aria-hidden />
        </button>
      </form>
      <div className="flex flex-wrap gap-x-5 font-semibold text-sm">
        <button className="min-h-11 underline underline-offset-4" onClick={() => navigate('/study?term=' + encodeURIComponent(question.trim()))}>Look up</button>
        <button className="min-h-11 underline underline-offset-4" onClick={() => navigate('/create', { state: { bytePrompt: question, single: true, fromHome: true } })}>One lesson</button>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { worlds, deleteWorld, updateWorld } = useWorlds();
  const { pathname, search } = useLocation();
  const library = pathname === '/library' || new URLSearchParams(search).get('view') === 'library';
  const navigate = useNavigate();
  const { name, save } = useProfileName();
  const [sort, order] = useState('recent');
  const [query, setQuery] = useState('');
  const [notice, report] = useState('');
  const stats = useMemo(() => computeStats(worlds), [worlds]);
  const recent = useMemo(() => recentWorlds(worlds), [worlds]);
  const [filter, choose] = useState('all');
  const [, redraw] = useState(0);
  const preferences = new Map(recent.map(w=>[w.id,shelf(w.id)]));
  const folders = Array.from(new Set([...preferences.values()].map(p=>p.folder).filter(Boolean)));
  const available = recent.filter(w=>!preferences.get(w.id)?.archived);
  const active = resumeWorld(available);
  const filtered = (filter === 'archived' ? recent : available).filter(w=>{
    const meta = preferences.get(w.id);
    if (filter === 'archived') return meta?.archived;
    if (filter === 'pinned') return meta?.pinned;
    if (filter.startsWith('folder:')) return meta?.folder === filter.slice(7);
    if (filter === 'complete') return progressOf(w).pct === 100;
    if (filter === 'started') return progressOf(w).pct < 100;
    return true;
  });
  const visible = library ? searchWorlds(filtered,query,sort).sort((a,b)=>
    Number(!!preferences.get(b.id)?.pinned)-Number(!!preferences.get(a.id)?.pinned)) : available.slice(0,3);
  const starters = FEATURED.filter((d) => !worlds.some((w) => w.expedition?.origin === 'reviewed' && w.prompt === d.prompt));

  const cards = (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map((world) => (
        <WorldCard key={world.id} world={world} organize={(id,{title,...changes})=>{
          if (title && title !== world.title) updateWorld(id,w=>({...w,title}));
          const saved = setShelf(id,changes);
          redraw(n=>n+1);
          if (filter.startsWith('folder:') && changes.folder !== undefined) choose('all');
          report(saved ? 'Library updated.' : 'Storage unavailable. Organization only lasts for this visit.');
          document.querySelector<HTMLElement>('main')?.focus();
        }} onDelete={(id) => {
          setShelf(id,null);
          choose('all');
          deleteWorld(id);
          report('Removed ' + world.title + ' from this browser.');
          document.querySelector<HTMLElement>('main')?.focus();
        }} />
      ))}
    </div>
  );

  return (
    <>
      <p className={notice.includes("unavailable") ? "my-2" : "sr-only"} role="status">{notice}</p>
      {library ? (
        <>
          <div className="wf-row">
            <h1 className="wf-title">My worlds</h1>
            <Link to="/create" className="wf-primary"><Plus aria-hidden size={18} /> Create world</Link>
          </div>
          <p className="wf-muted mt-2">Worlds and progress are stored in this browser.</p>
          <Link className="wf-link" to="/beacon"><Sparkles size={17} aria-hidden /> Plant a Wonderseed</Link>
          {!worlds.length ? (
            <EmptyState icon={<Library size={26} />} title="No saved worlds yet"
              text="Preview a starter below, then open it to add it here.">
              <Observatory />
            </EmptyState>
          ) : (
            <>
              <div className="my-5 flex flex-wrap gap-3">
                <label className="relative block min-w-0 grow basis-60">
                  <Search size={18} aria-hidden className="absolute left-4 top-1/2 -translate-y-1/2" />
                  <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
                    placeholder="Find a world, stop or question" aria-label="Search your worlds" className="wf-input !pl-11" />
                </label>
                <select aria-label="Filter worlds" className="wf-input !w-auto max-w-full" value={filter} onChange={e=>choose(e.target.value)}>
                  <option value="all">All active worlds</option>
                  <option value="pinned">Pinned</option>
                  <option value="started">In progress</option>
                  <option value="complete">Completed</option>
                  <option value="archived">Archived</option>
                  {folders.map(folder=><option key={folder} value={'folder:'+folder}>Folder · {folder}</option>)}
                </select>
                <select value={sort} onChange={(event) => order(event.target.value)}
                  aria-label="Sort worlds" className="wf-input !w-auto">
                  <option value="recent">Recent first</option>
                  <option value="title">Title A–Z</option>
                  <option value="progress">Most complete</option>
                </select>
              </div>
              <DiscoveryJournal worlds={filtered} query={query} />
              <p className="wf-muted mb-3" role="status">
                {visible.length} {visible.length === 1 ? 'world' : 'worlds'}
              </p>
              {visible.length ? cards : (
                <EmptyState icon={<Search size={26} />} title="No worlds match"
                  text="Try a different topic or stop title.">
                  <Button variant="secondary" onClick={() => {setQuery('');choose('all');}}>Clear search</Button>
                </EmptyState>
              )}
              <div className="wf-section grid gap-4 md:grid-cols-[1.5fr_1fr]">
                <StatsHero stats={stats} name={name} onName={save} />
                {active && <DailyChallengeCard stats={stats} worldId={active.id} />}
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <section className="wf-wonder">
            <div className="wf-wrap">
              {active ? <ContinueCard world={active} name={name} /> : (
                <><FirstQuestion /><Observatory landmark /><ByteGuide tour /></>
              )}
            </div>
          </section>
          {active && (
            <section className="wf-section">
              <div className="wf-new-question"><FirstQuestion compact /></div>
              <div className="wf-row mb-4">
                <h2 className="wf-heading">Recently opened</h2>
                <Link className="wf-link" to="/?view=library">
                  All worlds ({worlds.length}) <ArrowRight aria-hidden size={17} />
                </Link>
              </div>
              {cards}
            </section>
          )}
        </>
      )}
      {!library && <SubjectBrowser />}
      {(!library || !worlds.length) && starters.length > 0 && (
        <section className="wf-section">
          <div className="wf-row mb-4">
            <div>
              <h2 className="wf-heading flex items-center gap-3">
                <Telescope size={26} aria-hidden /> Starter worlds
              </h2>
              <p className="wf-muted mt-1">Preview three reviewed stops. No AI request.</p>
            </div>
            <Link className="wf-link" to="/create"><Sparkles size={17} aria-hidden /> Create your own</Link>
          </div>
          <div className="wf-topics">
            {(library ? starters : starters.slice(0, 3)).map((t) => (
              <DiscoveryCard key={t.prompt} topic={t}
                onPick={({ prompt }) => navigate('/create', { state: { starter: prompt } })} />
            ))}
          </div>
          {!active && (
            <div className="wf-hints mt-4">
              {['Why do planets stay in orbit?', 'How does the brain remember?'].map((question) => (
                <button key={question} onClick={() => navigate('/create', { state: { starter: question } })}>
                  {question}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
