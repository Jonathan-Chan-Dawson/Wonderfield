import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Plus, Search } from 'lucide-react';
import { useWorlds } from '../hooks/useWorlds';
import { reviewed } from '../services/reviewed';
import { makeWorld } from '../study/studyWorld';
import InfinityBot from '../common/InfinityBot';
import { useProfileName } from '../hooks/useProfile';
import { ACHIEVEMENTS, computeStats } from '../utils/stats';
import { FEATURED } from '../data/discover';
import StatsHero from '../dashboard/StatsHero';
import ContinueCard from '../dashboard/ContinueCard';
import WorldCard from '../dashboard/WorldCard';
import DiscoveryCard from '../dashboard/DiscoveryCard';
import DailyChallengeCard from '../dashboard/DailyChallengeCard';
import AchievementBadge from '../common/AchievementBadge';
import EmptyState from '../common/EmptyState';
import Button from '../common/Button';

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
  const { worlds, deleteWorld, addWorld } = useWorlds();
  const navigate = useNavigate();
  const [question, ask] = useState('');
  function discover(prompt: string) {
    const path = reviewed(prompt, 'full');
    if (!path) return navigate('/create', {state:{bytePrompt:prompt}});
    const previous = worlds.find(w=>w.expedition?.origin==='reviewed' && w.title===path.expedition.title && w.modules.length===path.expedition.modules.length);
    const world = previous ?? makeWorld(path,prompt);
    if (!previous) addWorld(world);
    navigate('/world/'+world.id);
  }
  const { name, save } = useProfileName();
  const [query, setQuery] = useState('');
  const stats = useMemo(() => computeStats(worlds), [worlds]);
  const byRecent = useMemo(() => [...worlds].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt)), [worlds]);
  const results = query.trim() ? worlds.filter((w) => `${w.title} ${w.prompt}`.toLowerCase().includes(query.trim().toLowerCase())) : null;
  const earned = ACHIEVEMENTS.filter((a) => a.test(stats));
  const latest = byRecent[0];
  const recs = FEATURED.filter((d) => !worlds.some((w) => w.prompt === d.prompt)).slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-10 md:py-10">
      <section className="rounded-[28px] bg-forest p-5 text-ivory sm:p-9">
        <div className="mb-3 flex items-center gap-3 text-lime"><InfinityBot mood={question ? "thinking" : "curious"} size={68}/><span className="font-semibold">Explore with Infinity</span></div>
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">What do you <i className="text-lime">wonder?</i></h1>
        <form className="mt-6 flex gap-2 rounded-2xl bg-ivory p-2 text-forest" onSubmit={e=>{e.preventDefault();navigate('/create',{state:{bytePrompt:question.trim()}})}}>
          <input aria-label="Discovery question" className="min-w-0 flex-1 bg-transparent px-2 sm:px-4 sm:text-lg" value={question} maxLength={600} onChange={e=>ask(e.target.value)} placeholder="How does the brain learn?" />
          <Button type="submit" variant="lime">Explore <ArrowRight size={17}/></Button>
        </form>
      </section>
      {worlds.length > 0 && <div className="my-5 flex items-center justify-between gap-2"><h2 className="text-2xl font-bold text-forest">My worlds</h2><Link to="/create"><Button><Plus size={16}/> New map</Button></Link></div>}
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
          <Section title="Start exploring" hint="Pick a topic to open a learning map.">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">{FEATURED.map((d) => <DiscoveryCard key={d.prompt} topic={d} onPick={(t) => discover(t.prompt)} />)}</div>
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
            <Section title="Start exploring" hint="Choose a topic to open its path.">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{recs.map((d, i) => <motion.div variants={item} key={d.prompt}><DiscoveryCard topic={d} tall={i % 2 === 0} onPick={(t) => discover(t.prompt)} /></motion.div>)}</div>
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
