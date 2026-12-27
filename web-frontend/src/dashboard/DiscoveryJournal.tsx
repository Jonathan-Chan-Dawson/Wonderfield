import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, MapPin } from 'lucide-react';
import { BeaconGlyph } from '../map/ui/BeaconGlyph';
import type { World } from '../types';
import { parseExpedition } from '../services/expedition';
import './journal.css';

// Resolve a saved question only to its own validated activity. Removed or
// undone discoveries should disappear without a second index or any writes.
export function savedDiscoveries(worlds: World[], query = '') {
  const term = query.trim().toLowerCase();
  return worlds.flatMap((world) => {
    if (!world.expedition) return [];
    let keys: Set<string>;
    try {
      keys = new Set(parseExpedition(world.expedition.expedition).modules.map((m) => m.key));
    } catch {
      return [];
    }
    const rift = world.chart?.rift;
    const terrain =
      rift &&
      !rift.lesson &&
      [world.title, rift.question, 'Volcanic Rift'].some((s) => s.toLowerCase().includes(term))
        ? [
            {
              title: 'Volcanic Rift',
              worldTitle: world.title,
              question: rift.question,
              source: 'Terrain only',
              to: '',
              locate: '/world/' + encodeURIComponent(world.id) + '?locate=' + encodeURIComponent(rift.id),
            },
          ]
        : [];
    const lessons = world.modules
      .flatMap(({ id, title, discovery, discoveryOrigin }) => {
        if (typeof discovery !== 'string' || !discovery.trim() || !keys.has(id)) return [];
        if (![world.title, title, discovery].some((s) => s.toLowerCase().includes(term))) return [];
        return [
          {
            title,
            ...(discoveryOrigin === 'authored' ? { source: 'Authored lesson' } : {}),
            question: discovery,
            worldTitle: world.title,
            to: '/world/' + encodeURIComponent(world.id) + '?stop=' + encodeURIComponent(id),
            locate: '/world/' + encodeURIComponent(world.id) + '?locate=' + encodeURIComponent(id),
          },
        ];
      })
      .reverse();
    return [...terrain, ...lessons];
  });
}

export default function DiscoveryJournal({ worlds, query = '' }: { worlds: World[]; query?: string }) {
  const [showAll, expand] = useState(false);
  const entries = useMemo(() => savedDiscoveries(worlds, query), [worlds, query]);
  if (!entries.length) return null;

  return (
    <section aria-labelledby="journal-title" className="wf-journal">
      <h2 id="journal-title" className="wf-heading">
        Discovery Journal
      </h2>
      {(showAll ? entries : entries.slice(0, 2)).map(
        ({ title, question, worldTitle, to, locate, source }) => (
          <article key={locate}>
            <div>
              <p>
                {worldTitle} · {source ?? 'AI'}
              </p>
              <h3 className="flex items-center gap-2"><span className="shrink-0"><BeaconGlyph size={22} /></span>{title}</h3>
              <p>{question}</p>
            </div>
            <div className="wf-journal-actions">
              {to && (
                <Link className="wf-primary" to={to} aria-label={'Reopen ' + title}>
                  <BookOpen size={17} aria-hidden /> Reopen
                </Link>
              )}
              <Link className="wf-link" to={locate} aria-label={'Show on map · ' + title}>
                <MapPin size={17} aria-hidden /> Show on map
              </Link>
            </div>
          </article>
        ),
      )}
      {entries.length > 2 && (
        <button className="wf-link" aria-expanded={showAll} onClick={() => expand(!showAll)}>
          {showAll ? 'Show fewer' : 'Show all ' + entries.length + ' discoveries'}
        </button>
      )}
    </section>
  );
}
