import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Plus, Search, Sparkles } from 'lucide-react';
import { useWorlds } from '../hooks/useWorlds';
import { useCreateWorld } from '../hooks/useCreateWorld';
import { useProfileName } from '../hooks/useProfile';
import { ACHIEVEMENTS, computeStats } from '../utils/stats';
import { DISCOVERIES } from '../data/discover';
import StatsHero from '../dashboard/StatsHero';
import ContinueCard from '../dashboard/ContinueCard';
import WorldCard from '../dashboard/WorldCard';
import DiscoveryCard from '../dashboard/DiscoveryCard';
import DailyChallengeCard from '../dashboard/DailyChallengeCard';
import AchievementBadge from '../common/AchievementBadge';
import EmptyState from '../common/EmptyState';
import Button from '../common/Button';
import GeneratingOverlay from '../world/GeneratingOverlay';

const list = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

function Section({ title, hint, children, action }: { title: string; hint?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="mt-12">
      <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="text-2xl font-bold">{title}</h2>{hint && <p className="text-sm text-ink-500">{hint}</p>}</div>{action}</div>
      {children}
    </section>
  );
}

export default function DashboardPage() {
  const { worlds, deleteWorld } = useWorlds();
  const { create, loading, creationError } = useCreateWorld();
  const { name, save } = useProfileName();
  const [query, setQuery] = useState('');
  const stats = useMemo(() => computeStats(worlds), [worlds]);
  const byRecent = useMemo(() => [...worlds].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt)), [worlds]);
  const results = query.trim() ? worlds.filter((w) => `${w.title} ${w.prompt}`.toLowerCase().includes(query.trim().toLowerCase())) : null;
  const earned = ACHIEVEMENTS.filter((a) => a.test(stats));
  const latest = byRecent[0];
  const recs = DISCOVERIES.filter((d) => !worlds.some((w) => w.prompt === d.prompt)).slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-10 md:py-10">
      {loading && <GeneratingOverlay />}
      {creationError && <p role="alert" className="my-3 text-coral-deep">{creationError}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-bold text-forest">My worlds</h1>
        <Link to="/create"><Button><Plus size={16} /> New sample map</Button></Link>
      </div>
      <section aria-label="Illustrated worlds" className="my-6 grid gap-4 lg:grid-cols-2">
        <Link to="/" className="lg-postcard" style={{backgroundImage:"linear-gradient(transparent 15%, #041b24ed),url('/lowglass/lowglass.webp')"}}>
          <strong>Lowglass</strong>Minimax · Keep the beacon lit
        </Link>
        <Link to="/counter" className="lg-postcard"><strong>Midnight Counter</strong>CPU scheduling · Serve the night train</Link>
      </section>
      {worlds.length > 0 && <details>
        <summary className="mb-3 cursor-pointer text-sm font-semibold text-forest">Profile and progress</summary>
        <StatsHero stats={stats} name={name} onName={save} />
      </details>}

      {worlds.length > 0 && <label className="relative mt-6 block">
        <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-ink-500" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your worlds" aria-label="Search your worlds"
          className="w-full rounded-3xl border-2 border-transparent bg-white py-4 pl-12 pr-4 shadow-card outline-none transition-colors focus:border-forest" />
      </label>}

      {worlds.length === 0 ? (
        <>
          <div className="mt-10">
            <EmptyState icon={<Compass size={30} />} title="Start a study map" text="Build a map from local samples. Your saved paths will appear here.">
              <Link to="/create"><Button size="lg"><Plus size={16} /> Create a world</Button></Link>
              <Button size="lg" variant="lime" onClick={() => create('Learn Python from zero.')}><Sparkles size={16} /> Try a sample world</Button>
            </EmptyState>
          </div>
          <Section title="Recommended discoveries" hint="Pick one to generate instantly.">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{DISCOVERIES.slice(0, 4).map((d) => <DiscoveryCard key={d.prompt} topic={d} onPick={(t) => create(t.prompt)} />)}</div>
          </Section>
        </>
      ) : results ? (
        <Section title={`${results.length} result${results.length === 1 ? '' : 's'} for “${query}”`}>
          {results.length === 0
            ? <EmptyState icon={<Search size={26} />} title="No worlds match" text="Try a different word, or create a world for this topic."><Button variant="secondary" onClick={() => setQuery('')}>Clear search</Button></EmptyState>
            : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{results.map((w) => <WorldCard key={w.id} world={w} onDelete={deleteWorld} />)}</div>}
        </Section>
      ) : (
        <motion.div variants={list} initial="hidden" animate="show">
          <motion.div variants={item} className="mt-8 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
            <ContinueCard world={latest} />
            <DailyChallengeCard stats={stats} worldId={latest.id} />
          </motion.div>

          {byRecent.length > 1 && (
            <Section title="Recently explored">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{byRecent.slice(0, 3).map((w) => <motion.div variants={item} key={w.id}><WorldCard world={w} onDelete={deleteWorld} /></motion.div>)}</div>
            </Section>
          )}
          {worlds.length > 3 && (
            <Section title="All your worlds">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[...worlds].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((w) => <WorldCard key={w.id} world={w} onDelete={deleteWorld} />)}</div>
            </Section>
          )}
          {byRecent.length === 1 && (
            <Section title="Your world"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><WorldCard world={latest} onDelete={deleteWorld} /></div></Section>
          )}

          {recs.length > 0 && (
            <Section title="Recommended discoveries" hint="Pick a local sample map.">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{recs.map((d, i) => <motion.div variants={item} key={d.prompt}><DiscoveryCard topic={d} tall={i % 2 === 0} onPick={(t) => create(t.prompt)} /></motion.div>)}</div>
            </Section>
          )}

          <Section title="Achievements" hint={`${earned.length} of ${ACHIEVEMENTS.length} earned`} action={<Link to="/activity" className="text-sm font-semibold text-coral-deep hover:underline">See all progress</Link>}>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{ACHIEVEMENTS.slice(0, 4).map((a) => <AchievementBadge key={a.id} a={a} earned={earned.includes(a)} />)}</div>
          </Section>
        </motion.div>
      )}
    </div>
  );
}
