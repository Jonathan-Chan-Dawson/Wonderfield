import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Flame, Pencil, Plus, Zap } from 'lucide-react';
import type { Stats } from '../../utils/stats';
import { DAILY_GOAL_XP } from '../../utils/stats';
import ProgressRing from '../common/ProgressRing';
import Button from '../common/Button';

const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

interface Props { stats: Stats; name: string; onName: (n: string) => void }

export default function StatsHero({ stats: s, name, onName }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const commit = () => { onName(draft); setEditing(false); };

  return (
    <section className="relative overflow-hidden rounded-[36px] bg-forest p-6 text-ivory md:p-9">
      <span className="drift absolute right-16 top-8 h-3 w-3 rounded-full bg-lime" /><span className="drift absolute right-1/3 top-24 h-2 w-2 rounded-full bg-coral [animation-delay:2s]" />
      <span className="drift absolute bottom-10 right-1/4 h-2.5 w-2.5 rounded-full bg-amber [animation-delay:4s]" />
      <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-sage">{greeting()}{name ? '' : ', explorer'}</p>
          {editing ? (
            <form onSubmit={(e) => { e.preventDefault(); commit(); }} className="mt-1 flex items-center gap-2">
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} maxLength={24} placeholder="Your name" aria-label="Your name"
                className="w-full max-w-xs rounded-2xl border-2 border-lime bg-forest-700 px-4 py-2 font-display text-3xl font-bold outline-none placeholder:text-sage/60" />
            </form>
          ) : (
            <h1 className="mt-1 text-4xl font-bold leading-tight md:text-5xl">
              {name ? `${name}, what` : 'What'} will you <span className="italic text-lime">discover</span> today?
              <button onClick={() => { setDraft(name); setEditing(true); }} aria-label="Edit your name" className="ml-3 inline-grid h-8 w-8 place-items-center rounded-full bg-forest-700 align-middle text-sage hover:text-lime"><Pencil size={14} /></button>
            </h1>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/create"><Button variant="lime" size="lg"><Plus size={18} /> Create new world</Button></Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 self-center">
          <motion.div whileHover={{ y: -4 }} className="rounded-3xl bg-forest-700 p-4 text-center">
            <Flame size={30} className={`mx-auto ${s.streak ? 'animate-flame text-coral' : 'text-sage'}`} fill={s.streak ? '#FF795D' : 'none'} />
            <p className="mt-1 font-display text-3xl font-bold">{s.streak}</p>
            <p className="text-xs text-sage">{s.streak === 1 ? 'day streak' : 'day streak'}</p>
          </motion.div>
          <motion.div whileHover={{ y: -4 }} className="rounded-3xl bg-forest-700 p-4 text-center">
            <ProgressRing pct={(s.levelXp / s.levelSize) * 100} size={64} stroke={6} color="#C7F36B" track="rgba(255,255,255,.12)">
              <span className="font-display text-xl font-bold">{s.level}</span>
            </ProgressRing>
            <p className="mt-1 flex items-center justify-center gap-1 text-xs text-sage"><Zap size={11} /> {s.xp} XP</p>
          </motion.div>
          <motion.div whileHover={{ y: -4 }} className="rounded-3xl bg-forest-700 p-4 text-center">
            <ProgressRing pct={s.goalPct} size={64} stroke={6} color="#F2C66D" track="rgba(255,255,255,.12)">
              {s.goalPct >= 100 ? <Check size={22} className="text-amber" /> : <span className="text-sm font-bold">{s.todayXp}</span>}
            </ProgressRing>
            <p className="mt-1 text-xs text-sage">of {DAILY_GOAL_XP} XP today</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
