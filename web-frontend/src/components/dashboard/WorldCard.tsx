import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Play, Trash2 } from 'lucide-react';
import type { World } from '../../types';
import { fmtDate, timeAgo } from '../../utils/format';
import { progressOf } from '../../utils/world';
import ProgressRing from '../common/ProgressRing';
import ConfirmDialog from '../common/ConfirmDialog';

const ACCENTS = [
  { bg: '#C7F36B', fg: '#173D32' }, { bg: '#FF795D', fg: '#173D32' }, { bg: '#F2C66D', fg: '#173D32' }, { bg: '#A8B9A0', fg: '#173D32' },
];
const accentFor = (id: string) => ACCENTS[[...id].reduce((s, c) => s + c.charCodeAt(0), 0) % ACCENTS.length];

function Constellation({ world, color }: { world: World; color: string }) {
  const byId = new Map(world.modules.map((m) => [m.id, m]));
  return (
    <svg viewBox="-780 -700 1560 1400" className="h-full w-full" aria-hidden>
      {world.edges.map((e) => {
        const a = byId.get(e.source), b = byId.get(e.target);
        return a && b ? <line key={e.id} x1={a.position.x} y1={a.position.y} x2={b.position.x} y2={b.position.y} stroke="#173D32" strokeOpacity=".45" strokeWidth="7" /> : null;
      })}
      {world.modules.map((m) => (
        <circle key={m.id} cx={m.position.x} cy={m.position.y} r={m.kind === 'root' ? 80 : m.kind === 'region' ? 52 : 34}
          fill={m.completed || m.kind === 'root' ? '#173D32' : color} stroke="#173D32" strokeWidth="10" />
      ))}
    </svg>
  );
}

export default function WorldCard({ world, onDelete }: { world: World; onDelete: (id: string) => void }) {
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const { done, total, pct } = progressOf(world);
  const a = accentFor(world.id);

  return (
    <>
      <motion.article whileHover={{ y: -6 }} className="group relative overflow-hidden rounded-[32px] bg-white shadow-card transition-shadow hover:shadow-lift">
        <div role="link" tabIndex={0} aria-label={`Open ${world.title}`} onClick={() => navigate(`/world/${world.id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/world/${world.id}`)}
          className="relative block h-40 cursor-pointer overflow-hidden p-4" style={{ background: a.bg }}>
          <div className="h-full w-full origin-center transition-transform duration-700 ease-out group-hover:rotate-6 group-hover:scale-110"><Constellation world={world} color={a.bg === '#C7F36B' ? '#F8F5EA' : '#F8F5EA'} /></div>
          <span className="absolute bottom-3 right-3 rounded-full bg-ivory p-1 shadow-card">
            <ProgressRing pct={pct} size={52} stroke={6} color="#173D32" track="rgba(23,61,50,.12)"><span className="text-xs font-bold">{pct}%</span></ProgressRing>
          </span>
          <button onClick={(e) => { e.stopPropagation(); setConfirm(true); }} aria-label={`Delete ${world.title}`}
            className="absolute left-3 top-3 rounded-xl bg-forest/80 p-2 text-ivory transition hover:bg-coral hover:text-forest md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"><Trash2 size={15} /></button>
        </div>
        <div className="p-5">
          <h3 className="truncate font-display text-xl font-bold">{world.title}</h3>
          <p className="mt-0.5 text-sm text-ink-500">{done} of {total} modules · created {fmtDate(world.createdAt)}</p>
          <p className="text-xs text-ink-500">Opened {timeAgo(world.lastOpenedAt)}</p>
          <div className="mt-4 flex gap-2">
            <Link to={`/world/${world.id}?continue=1`} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-forest py-2.5 text-sm font-semibold text-ivory shadow-[0_3px_0_#0E2A21] hover:bg-forest-700"><Play size={14} /> Continue</Link>
            <Link to={`/world/${world.id}`} className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-ivory-line px-4 py-2.5 text-sm font-semibold hover:border-forest"><Compass size={14} /> Explore</Link>
          </div>
        </div>
      </motion.article>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} title="Delete this world?" confirmLabel="Delete world"
        message={`“${world.title}” and all of its progress will be removed from this browser. This can’t be undone.`} onConfirm={() => onDelete(world.id)} />
    </>
  );
}
