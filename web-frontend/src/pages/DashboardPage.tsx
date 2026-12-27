import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { ArrowRight, Plus, Search, Sparkles, Library } from 'lucide-react';
import { useWorlds } from '../hooks/useWorlds';
import { reviewed } from '../services/reviewed';
import ByteGuide from '../common/ByteGuide';
import InfinityBot from '../common/InfinityBot';
import { useProfileName } from '../hooks/useProfile';
import { progressOf } from '../utils/world';
import { computeStats } from '../utils/stats';
import { FEATURED } from '../data/discover';
import StatsHero from '../dashboard/StatsHero';
import ContinueCard from '../dashboard/ContinueCard';
import WorldCard from '../dashboard/WorldCard';
import DiscoveryCard from '../dashboard/DiscoveryCard';
import DailyChallengeCard from '../dashboard/DailyChallengeCard';

import EmptyState from '../common/EmptyState';
import Button from '../common/Button';

// A small orbital motif keeps the guide visible without repeating map scenery.
function Orbit({ thinking }: { thinking: boolean }) {
  return (
    <div className="wf-orbit" aria-hidden="true">
      <svg viewBox="-180 -180 360 360">
        {[106, 147, 184, 231].map((r, i) => (
          <circle
            key={r}
            r={r}
            stroke="#d9ffae"
            strokeOpacity={0.29 - i * 0.055}
            strokeDasharray={i === 2 ? '3 7' : undefined}
            fill="none"
          />
        ))}
        <g transform="rotate(-25)">
          <ellipse rx="168" ry="58" stroke="#b9e677" strokeOpacity=".5" fill="none" />
          <circle cx="-168" r="8" fill="#ffc667" />
          <circle cx="168" r="6" fill="#c7f36b" />
        </g>
        <circle cx="62" cy="-86" r="10" fill="#ff967b" />
        <circle cx="-121" cy="-83" r="6" fill="#a8f3d2" />
        <circle cx="-14" cy="105" r="5" fill="#a8f3d2" />
        <path
          fill="#f7efb1"
          d="M-89-101q0 13-13 13q13 0 13 13q0-13 13-13q-13 0-13-13M109 51q0 19-19 19q19 0 19 19q0-19 19-19q-19 0-19-19"
        />
      </svg>
      <InfinityBot mood={thinking ? 'thinking' : 'curious'} size={150} />
    </div>
  );
}

export default function DashboardPage() {
  const { worlds, deleteWorld } = useWorlds();
  const navigate = useNavigate();
  const [question, ask] = useState('');
  function discover(prompt: string) {
    const path = reviewed(prompt, 'full');
    if (!path) return navigate('/create', { state: { bytePrompt: prompt } });
    const previous = worlds.find(
      (w) => w.expedition?.origin === 'reviewed' && w.title === path.expedition.title && w.prompt === prompt,
    );
    if (previous) return navigate('/world/' + previous.id);
    navigate('/create', { state: { starter: prompt } });
  }
  const { name, save } = useProfileName();
  const [sort, order] = useState('recent');
  const [query, setQuery] = useState('');
  const stats = useMemo(() => computeStats(worlds), [worlds]);
  const byRecent = useMemo(
    () => [...worlds].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt)),
    [worlds],
  );
  const results = query.trim()
    ? worlds.filter((w) => `${w.title} ${w.prompt}`.toLowerCase().includes(query.trim().toLowerCase()))
    : null;

  const visible = [...(results ?? byRecent)];
  if (sort === 'title') visible.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'progress') visible.sort((a, b) => progressOf(b).pct - progressOf(a).pct);
  const latest = byRecent[0];
  const recs = FEATURED.filter((d) => !worlds.some((w) => w.prompt === d.prompt));

  return (
    <>
      <section className={'wf-wonder' + (latest ? ' wf-return' : '')}>
        <Orbit thinking={!!question} />
        <p className="wf-label">
          <Sparkles size={16} />
          {latest && name ? 'Welcome back, ' + name : 'Explore with Infinity'}
        </p>
        <h1>
          What do you <i className="text-lime">wonder?</i>
        </h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate('/create', { state: { bytePrompt: question.trim() } });
          }}
        >
          <input
            aria-label="Discovery question"
            value={question}
            maxLength={600}
            onChange={(e) => ask(e.target.value)}
            placeholder="Ask a question…"
          />
          <Button type="submit" variant="lime" aria-label="Explore">
            <span>Explore</span> <ArrowRight size={18} />
          </Button>
        </form>
        <div className="wf-welcome">
          {latest ? (
            <a
              href="#worlds"
              onClick={(e) => {
                e.preventDefault();
                const h = document.getElementById('worlds');
                h?.focus({ preventScroll: true });
                h?.scrollIntoView({ block: 'start' });
              }}
            >
              My worlds ({worlds.length}) ↓
            </a>
          ) : (
            <span>Turn a question into a map of short lessons.</span>
          )}
          <ByteGuide tour />
        </div>
      </section>

      {latest && (
        <>
          <section className="wf-section grid gap-4 md:grid-cols-[1.75fr_1fr]">
            <ContinueCard world={latest} />
            <DailyChallengeCard stats={stats} worldId={latest.id} />
          </section>
          <section className="wf-section">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="worlds" tabIndex={-1} className="wf-heading">
                My worlds <span className="text-ink-500 text-xl">({worlds.length})</span>
              </h2>
              <Link className="wf-link" to="/create">
                <Plus size={18} />
                New map
              </Link>
            </div>
            <div className="mb-4 flex flex-wrap gap-2">
              <label className="relative block grow">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your worlds"
                  aria-label="Search your worlds"
                  className="wf-input !pl-11"
                />
              </label>
              {worlds.length > 1 && (
                <select
                  value={sort}
                  onChange={(e) => order(e.target.value)}
                  aria-label="Sort worlds"
                  className="min-h-11 rounded-xl border border-forest/20 bg-white px-3 font-semibold text-forest"
                >
                  <option value="recent">Recent first</option>
                  <option value="title">Title A–Z</option>
                  <option value="progress">Most complete</option>
                </select>
              )}
            </div>
            {results?.length === 0 ? (
              <EmptyState
                icon={<Search size={26} />}
                title="No worlds match"
                text="Try a different word or create a new world."
              >
                <Button variant="secondary" onClick={() => setQuery('')}>
                  Clear search
                </Button>
              </EmptyState>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((w) => (
                  <WorldCard key={w.id} world={w} onDelete={deleteWorld} />
                ))}
              </div>
            )}
          </section>
          <details className="mt-4">
            <summary className="mb-2 cursor-pointer py-3 font-semibold">Profile and progress</summary>
            <StatsHero stats={stats} name={name} onName={save} />
          </details>
        </>
      )}
      {!!recs.length && !results && (
        <section className="wf-section">
          <h2 className="wf-heading">Start exploring</h2>
          <p className="wf-muted mb-4 mt-1 flex items-center gap-2">
            <Library size={17} /> Preview a reviewed path. No AI request.
          </p>
          <div className="wf-topics">
            {recs.map((t) => (
              <DiscoveryCard key={t.prompt} topic={t} onPick={(d) => discover(d.prompt)} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
