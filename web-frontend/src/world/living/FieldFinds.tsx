import { useState } from 'react';
import type { World } from '../../types';
import { useWorlds } from '../../hooks/useWorlds';
import { FindArt } from './FindArt';
import { RiverWalk } from './RiverWalk';
import { findsFor, hasFind, setFind, type FindSite } from './finds';
import { accounts } from './accounts';
import './finds.css';

export function FindView({ world, site }: { world: World; site: FindSite }) {
  const { updateWorld } = useWorlds();
  const [detail, inspect] = useState<number>();
  const [acted, mark] = useState(false);
  const changed = hasFind(world, site.id);
  const account = accounts[site.id];
  if (!findsFor(world).some(s => s.id === site.id && s.anchorId === site.anchorId)) return null;

  function act() {
    updateWorld(world.id, previous => setFind(previous, site, !changed));
    mark(!changed);
    inspect(undefined);
  }

  return (
    <div className="lw-place">
      <div className="lw-print"><FindArt id={site.id} changed={changed} /></div>
      <div role="status">
        <p>{changed ? acted ? account.result : account.returnVisit : account.scene}</p>
      </div>
      {changed && <small>Original observations</small>}
      <div className="lw-props">
        {account.details.map(([label], index) => (
          <button key={label} type="button" aria-pressed={detail === index}
            onClick={() => inspect(detail === index ? undefined : index)}>{label}</button>
        ))}
      </div>
      <div role="status">{detail !== undefined && <p>{account.details[detail][1]}</p>}</div>
      <button className="lw-handle" type="button" onClick={act}>
        {changed ? account.undo : account.action}
      </button>
      {site.id === 'refuge' && <RiverWalk key={String(changed)} changed={changed} />}
    </div>
  );
}

// The native disclosure makes the return visit explicit. Closing unmounts
// the inspection, but its physical consequence belongs to the world.
function Place({ world, site }: { world: World; site: FindSite }) {
  const [open, toggle] = useState(false);
  const stop = world.modules.find(m => m.id === site.anchorId);
  return (
    <details onToggle={event => toggle(event.currentTarget.open)}>
      <summary>{site.label}<small>Near {stop?.title}</small></summary>
      {open && <FindView world={world} site={site} />}
    </details>
  );
}

export default function FieldFinds({ world }: { world: World }) {
  const [open, toggle] = useState(false);
  const sites = findsFor(world);
  if (!sites.length) return null;
  return (
    <details className="lw-finds" onToggle={event => toggle(event.currentTarget.open)}>
      <summary>Off the path</summary>
      {open && sites.map(site => <Place key={world.id + '/' + site.id} world={world} site={site} />)}
    </details>
  );
}
