import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import type { World } from '../types';
import { nextModule, progressOf } from '../utils/world';
import ProgressRing from '../common/ProgressRing';

export default function ContinueCard({ world }: { world: World }) {
  const { pct } = progressOf(world);
  const next = nextModule(world);
  return (
    <Link to={'/world/' + world.id + '?continue=1'} className="wf-panel wf-resume">
      <div className="min-w-0">
        <p className="wf-label">
          <Compass size={16} /> {next ? 'Continue learning' : 'Review your world'}
        </p>
        <h2 className="mb-1 mt-3 line-clamp-2 text-2xl font-bold">{world.title}</h2>
        <p>{next ? 'Up next · ' + next.title : 'Every stop complete'}</p>
        <span className="wf-link mt-2">
          {next ? 'Resume' : 'Explore'} <ArrowRight size={18} />
        </span>
      </div>
      <ProgressRing pct={pct} size={76} stroke={7} color="#18664b" track="#c5dec7">
        <strong>{pct}%</strong>
      </ProgressRing>
    </Link>
  );
}
