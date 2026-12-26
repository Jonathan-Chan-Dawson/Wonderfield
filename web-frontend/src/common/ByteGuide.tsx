import { personalities, readGuide, saveGuide, type Guide } from '../services/guide';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal';
import { nextModule } from '../utils/world';
import type { World } from '../types';

import InfinityBot from './InfinityBot';

export default function ByteGuide({
  world,
  compact,
}: {
  world?: World;
  compact?: boolean;
}) {
  const [open, show] = useState(false);
  const [guide, setGuide] = useState(readGuide);
  const [saved, setSaved] = useState(true);
  function change(value:Guide) { setGuide(value); setSaved(saveGuide(value)); }
  const voice = personalities[guide.style];
  const next = world && nextModule(world);
  const close = () => show(false);
  const action =
    'block rounded-2xl bg-white/80 px-4 py-3 font-semibold text-forest hover:bg-lime';
  return (
    <>
      <button
        aria-label="Ask Infinity"
        onClick={() => show(true)}
        className="flex items-center gap-3 rounded-2xl text-left text-ivory hover:bg-forest-700 md:px-3 md:py-2"
      >
        <InfinityBot mood={next ? "curious" : "happy"} size={46} />
        {!compact && (
          <span>
            <strong>Ask Infinity</strong>
            <span className="block text-xs text-sage">Find your next step</span>
          </span>
        )}
      </button>
      <Modal open={open} onClose={close} title="Infinity · Local study guide">
        <div className="space-y-3 text-forest">
          <div className="flex items-center gap-4 rounded-2xl bg-forest p-4 text-ivory">
            <div className="shrink-0">
              <InfinityBot size={74} mood={guide.style==='rival'?'determined':guide.style==='clumsy'?'surprised':guide.humor?'playful':guide.style==='direct'?'thinking':'happy'} />
            </div>
            <p>
              {voice.greeting} {guide.humor && voice.joke}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 px-2">
            <label>Guide voice <select className="rounded-lg bg-white p-2" value={guide.style}
              onChange={e=>change({...guide,style:e.target.value as Guide['style']})}>
              {Object.entries(personalities).map(([key,item])=><option value={key} key={key}>{item.name}</option>)}
            </select></label>
            <label><input type="checkbox" checked={guide.humor} onChange={e=>change({...guide,humor:e.target.checked})}/> Humor</label>
          </div>
          <p className="px-2 text-sm">{saved ? 'Voice applies to new AI lessons. Saved lessons stay the same.' : 'Could not save this preference.'}</p>
          {world && next && (
            <Link
              className={action}
              onClick={close}
              to={'/world/' + world.id + '?continue=1'}
            >
              Continue with {next.title} →
            </Link>
          )}
          {[
            'Learn Python from zero',
            'Explore the secrets of space',
            'Understand machine learning',
          ].map((prompt) => (
            <Link
              key={prompt}
              className={action}
              to="/create"
              state={{ bytePrompt: prompt }}
              onClick={close}
            >
              {prompt} →
            </Link>
          ))}
          <details className="p-3">
            <summary className="cursor-pointer font-semibold">
              How do I unlock a lesson?
            </summary>
            <p className="mt-2">
              Follow the lines back to the earlier modules. Complete each
              prerequisite, then return to the map.
            </p>
          </details>
        </div>
      </Modal>
    </>
  );
}
