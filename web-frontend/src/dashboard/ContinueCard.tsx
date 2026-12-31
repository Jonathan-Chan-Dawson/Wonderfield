import { Link } from 'react-router-dom';
import { ArrowRight, Map, Sparkles } from 'lucide-react';
import type { World } from '../types';
import { resumePoint } from './shelf';
import { progressOf } from '../utils/world';

export default function ContinueCard({ world, name }: { world: World; name: string }) {
  const { done, total } = progressOf(world);
  const {next,to} = resumePoint(world);
  return (
    <div className="wf-resume">
      <p className="wf-label">
        <Sparkles size={16} aria-hidden /> {name ? 'Welcome back, ' + name : 'Welcome back'}
      </p>
      <h1 className="line-clamp-2">{world.title}</h1>
      <p className="mt-2 line-clamp-2">{next?.discovery || world.prompt}</p>
      <p className="wf-next line-clamp-2">
        {next ? 'Up next · ' + next.title : done === total && total ? 'Every stop complete' : 'Explore your world'}
      </p>
      {total > 0 && <div className="wf-track">
        <progress aria-label="Completed stops" value={done} max={total} />
        {done} of {total} complete
      </div>}
      <div className="wf-actions">
        <Link to={to} className="wf-gold">
          {next ? 'Resume' : 'Revisit world'} <ArrowRight size={19} aria-hidden />
        </Link>
        {next && <Link to={'/world/' + world.id}><Map size={18} aria-hidden /> Open world</Link>}
      </div>
    </div>
  );
}
