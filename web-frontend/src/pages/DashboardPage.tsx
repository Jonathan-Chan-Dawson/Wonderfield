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

function FirstQuestion() {
  const [question, ask] = useState('');
  const navigate = useNavigate();
  return (
    <div className="wf-question">
      <h1>What do you <i>wonder?</i></h1>
      <p>Ask a question. Explore the answer one place at a time.</p>
      <label htmlFor="home-question">Ask Infinity</label>
      <form onSubmit={(event) => {
        event.preventDefault();
        navigate('/create', { state: { bytePrompt: question.trim() } });
      }}>
        <Search size={21} aria-hidden />
        <input
          id="home-question"
          value={question}
          maxLength={600}
          onChange={(event) => ask(event.target.value)}
          placeholder="A topic or question"
        />
        <button type="submit" className="wf-gold">
          <span>Plan my world</span> <ArrowRight size={19} aria-hidden />
        </button>
      </form>
    </div>
  );
}

export default function DashboardPage() {
  const { worlds, deleteWorld } = useWorlds();
  const { pathname, search } = useLocation();
  const library = pathname === '/library' || new URLSearchParams(search).get('view') === 'library';
  const navigate = useNavigate();
  const { name, save } = useProfileName();
  const [sort, order] = useState('recent');
  const [query, setQuery] = useState('');
  const [notice, report] = useState('');
  const stats = useMemo(() => computeStats(worlds), [worlds]);
  const recent = useMemo(() => recentWorlds(worlds), [worlds]);
  const active = resumeWorld(recent);
  const visible = library ? searchWorlds(recent, query, sort) : recent.slice(0, 3);
  const starters = FEATURED.filter((d) => !worlds.some((w) => w.expedition?.origin === 'reviewed' && w.prompt === d.prompt));

  const cards = (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map((world) => (
        <WorldCard key={world.id} world={world} onDelete={(id) => {
          deleteWorld(id);
          report('Removed ' + world.title + ' from this browser.');
          document.querySelector<HTMLElement>('main')?.focus();
        }} />
      ))}
    </div>
  );

  return (
    <>
      <p className="sr-only" role="status">{notice}</p>
      {library ? (
        <>
          <div className="wf-row">
            <h1 className="wf-title">My worlds</h1>
            <Link to="/create" className="wf-primary"><Plus aria-hidden size={18} /> Create world</Link>
          </div>
          <p className="wf-muted mt-2">Worlds and progress are stored in this browser.</p>
          <Link className="wf-link" to="/beacon"><Sparkles size={17} aria-hidden /> Place a Wonder Beacon</Link>
          {!active ? (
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
                <select value={sort} onChange={(event) => order(event.target.value)}
                  aria-label="Sort worlds" className="wf-input !w-auto">
                  <option value="recent">Recent first</option>
                  <option value="title">Title A–Z</option>
                  <option value="progress">Most complete</option>
                </select>
              </div>
              <DiscoveryJournal worlds={recent} query={query} />
              <p className="wf-muted mb-3" role="status">
                {visible.length} {visible.length === 1 ? 'world' : 'worlds'}
              </p>
              {visible.length ? cards : (
                <EmptyState icon={<Search size={26} />} title="No worlds match"
                  text="Try a different topic or stop title.">
                  <Button variant="secondary" onClick={() => setQuery('')}>Clear search</Button>
                </EmptyState>
              )}
              <div className="wf-section grid gap-4 md:grid-cols-[1.5fr_1fr]">
                <StatsHero stats={stats} name={name} onName={save} />
                <DailyChallengeCard stats={stats} worldId={active.id} />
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
      {(!library || !active) && starters.length > 0 && (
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
            {starters.map((t) => (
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
