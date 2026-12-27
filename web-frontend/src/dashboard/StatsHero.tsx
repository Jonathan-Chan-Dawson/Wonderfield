import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pencil, UserRound } from 'lucide-react';
import type { Stats } from '../utils/stats';

interface Props {
  stats: Stats;
  name: string;
  onName: (n: string) => void;
}

export default function StatsHero({ stats, name, onName }: Props) {
  const [draft, setDraft] = useState(name);
  const [editing, edit] = useState(false);
  return (
    <div className="wf-panel flex flex-wrap items-center gap-4 p-5">
      <UserRound size={24} />
      <div className="min-w-0 flex-1 basis-44">
        {editing ? (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onName(draft);
              edit(false);
            }}
          >
            <input
              className="wf-input min-w-0 flex-1"
              maxLength={24}
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') edit(false);
              }}
              aria-label="Your name"
              placeholder="Your name"
            />
            <button className="wf-link">Save</button>
          </form>
        ) : (
          <button
            className="wf-link"
            aria-label="Edit your name"
            onClick={() => {
              setDraft(name);
              edit(true);
            }}
          >
            {name || 'Add your name'} <Pencil size={16} />
          </button>
        )}
        <p>
          Level {stats.level} · {stats.xp} XP · {stats.streak} day streak
        </p>
      </div>
      <Link className="wf-link" to="/activity">
        View progress <ArrowRight size={17} />
      </Link>
    </div>
  );
}
