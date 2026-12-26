import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal';
import { nextModule } from '../utils/world';
import type { World } from '../types';

function Byte() {
  return (
    <svg aria-hidden="true" width="44" height="42" viewBox="0 0 44 42">
      <path d="M22 5v10" stroke="#F8F5EA" strokeWidth="2" />
      <circle cx="22" cy="5" r="3.5" fill="#FF795D" />
      <rect x="1" y="11" width="42" height="30" rx="12" fill="#0E2A21" />
      <rect x="5" y="15" width="34" height="22" rx="9" fill="#C7F36B" />
      <path
        d="M17 23v6m10-6v6"
        stroke="#173D32"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
        aria-label="Ask BYTE"
        onClick={() => show(true)}
        className="flex items-center gap-3 rounded-2xl text-left text-ivory hover:bg-forest-700 md:px-3 md:py-2"
      >
        <Byte />
        {!compact && (
          <span>
            <strong>Ask BYTE</strong>
            <span className="block text-xs text-sage">Find your next step</span>
          </span>
        )}
      </button>
      <Modal open={open} onClose={close} title="BYTE · Local study guide">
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
