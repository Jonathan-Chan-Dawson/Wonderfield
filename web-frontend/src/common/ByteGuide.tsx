import { getNickname } from '../lowglass/useSurvey';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal';
import { nextModule } from '../utils/world';
import type { World } from '../types';

function Byte() { return <img width="50" src="/lowglass/surveyor.webp" alt="" />; }
export default function ByteGuide({
  world,
  compact,
}: {
  world?: World;
  compact?: boolean;
}) {
  const [open, show] = useState(false);
  const next = world && nextModule(world);
  const close = () => show(false);
  const action =
    'block rounded-2xl bg-white/80 px-4 py-3 font-semibold text-forest hover:bg-lime';
  return (
    <>
      <button
        aria-label={'Ask ' + getNickname()}
        onClick={() => show(true)}
        className="flex items-center gap-3 rounded-2xl text-left text-ivory hover:bg-forest-700 md:px-3 md:py-2"
      >
        <Byte />
        {!compact && (
          <span>
            <strong>Ask {getNickname()}</strong>
            <span className="block text-xs text-sage">Find your next step</span>
          </span>
        )}
      </button>
      <Modal open={open} onClose={close} title={getNickname() + ' · Local study guide'}>
        <div className="space-y-3 text-forest">
          <div className="flex items-center gap-4 rounded-2xl bg-forest p-4 text-ivory">
            <div className="shrink-0">
              <Byte />
            </div>
            <p>
              {next
                ? 'Ready for ' +
                  next.title +
                  '? Start with the flashcards, then test yourself.'
                : 'Pick a sample and I’ll fill in a learning goal. You can edit it before you start.'}
            </p>
          </div>
          {world && next && (
            <Link
              className={action}
              onClick={close}
              to={'/world/' + world.id + '?continue=1'}
            >
              Continue {world.title} →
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
