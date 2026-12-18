import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import type { World } from '../../types';
import { nextModule, progressOf } from '../../utils/world';
import ProgressRing from '../common/ProgressRing';

export default function ContinueCard({ world }: { world: World }) {
  const p = progressOf(world);
  const next = nextModule(world);
  return (
    <Link to={`/world/${world.id}?continue=1`} className="group relative block overflow-hidden rounded-[32px] bg-lime p-6 text-forest shadow-card transition-all hover:-translate-y-1 hover:shadow-lift md:p-8">
      <span className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-forest/10 transition-transform duration-500 group-hover:scale-125" />
      <span className="absolute -bottom-14 right-24 h-36 w-36 rounded-full border-[14px] border-forest/10" />
      <div className="relative flex flex-wrap items-center gap-6">
        <ProgressRing pct={p.pct} size={92} stroke={9} color="#173D32" track="rgba(23,61,50,.18)"><span className="font-display text-2xl font-bold">{p.pct}%</span></ProgressRing>
        <div className="min-w-[200px] flex-1">
          <p className="text-sm font-medium opacity-70">Continue learning</p>
          <h2 className="font-display text-2xl font-bold md:text-3xl">{world.title}</h2>
          <p className="mt-1 text-sm">{next ? <>Up next: <strong>{next.title}</strong></> : 'Every module is complete. Add more to keep going.'}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-2xl bg-forest px-5 py-3 font-semibold text-ivory shadow-[0_3px_0_#0E2A21] transition-transform group-hover:translate-x-1"><Play size={16} /> Resume <ArrowRight size={16} /></span>
      </div>
    </Link>
  );
}
