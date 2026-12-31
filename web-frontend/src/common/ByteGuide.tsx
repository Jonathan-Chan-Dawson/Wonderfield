import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, MapPinned, Search, Sparkles } from 'lucide-react';
import { nextModule } from '../utils/world';
import type { World } from '../types';
import Sheet from '../study/Sheet';
import InfinityBot from './InfinityBot';
import Observatory from '../dashboard/Observatory';
import Settings from './Settings';

const steps = [
  [
    'Start with a question',
    Search,
    'Preview a starter or type a topic. Open a preview to save it here. Live AI only receives your question when you choose Generate with AI.',
  ],
  [
    'Find your first stop',
    MapPinned,
    'Open the building marked Next or switch to List. Drag to explore, pinch to zoom, or use Fit View to see the whole route. Practice is always open.',
  ],
  [
    'Follow a new idea',
    Sparkles,
    'From a stop, open Discover. Ask a question without saving it, preview a branch with Expand, or change a title or landscape with Modify.',
  ],
] as const;

// Optional and replayable. Following a starter link previews it without writing a world.
export default function ByteGuide({ world, tour = false }: { world?: World; tour?: boolean }) {
  const [open, show] = useState(false);
  const [help, setHelp] = useState(false);
  const [step, go] = useState(0);
  const next = world && nextModule(world);
  const close = () => { show(false); setHelp(false); };
  const [title, , copy] = steps[step];
  return (
    <>
      {tour ? (
        <button
          type="button"
          className="wf-tour-link" aria-haspopup="dialog"
          onClick={() => {
            go(0);
            show(true);
          }}
        >
          <Compass size={17} />
          How it works
        </button>
      ) : (
        <button
          aria-label="Ask Infinity" aria-haspopup="dialog"
          title="Infinity · Help and teaching style"
          onClick={() => {
            go(0);
            show(true);
          }}
          className="flex items-center gap-2 rounded-full"
        >
          <InfinityBot mood={next ? 'curious' : 'happy'} size={46} />
        </button>
      )}
      {open && (
        <Sheet title={tour ? 'Your first world' : 'Ask Infinity'} close={close}>
          {!tour && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              {world && next && (
                <Link
                  className="font-semibold underline"
                  onClick={close}
                  to={'/world/' + world.id + '?continue=1'}
                >
                  Resume {next.title} →
                </Link>
              )}
              <Settings teaching />
            </div>
          )}
          {!tour && (
            <>
              <p>I found a light in the old observatory. We can follow it, or start with your question.</p>
              <div className="my-2 flex flex-wrap gap-x-6">
                <Observatory />
                <button className="wf-link" aria-expanded={help} onClick={() => setHelp(!help)}>
                  Help me ask
                </button>
              </div>
              {help && <p className="mb-4 rounded-xl bg-white p-4">
                Pick something you’ve seen and ask what makes it happen. For example, “Why can I see the Moon during the day?”
              </p>}
            </>
          )}
          <div className="wf-tour">
            <div className="flex items-center gap-3">
              <InfinityBot size={70} mood={step === 0 ? 'curious' : step === 1 ? 'thinking' : 'proud'} />
              <p className="text-sm font-semibold wf-brief">Infinity · Step {step + 1} of 3</p>
            </div>
            <div aria-live="polite">
              <h3 className="mb-2 text-2xl font-bold">{title}</h3>
              <p>{copy}</p>
            </div>
            <div className="mt-5 flex gap-2">
              {steps.map(([name, Symbol], i) => (
                <button
                  key={name}
                  className="grow rounded-xl"
                  aria-label={name}
                  aria-pressed={step === i}
                  onClick={() => go(i)}
                >
                  <Symbol aria-hidden size={18} />
                </button>
              ))}
            </div>
          </div>
          <div className="my-4 flex flex-wrap items-center justify-between gap-3">
            <button className="min-h-11 px-2 font-semibold" onClick={step ? () => go(step - 1) : close}>
              {step ? 'Back' : 'Skip tour'}
            </button>
            {step < 2 ? (
              <button className="wf-option !flex-none" onClick={() => go(step + 1)}>
                Next tip <ArrowRight size={17} />
              </button>
            ) : (
              <Link className="wf-option !flex-none" onClick={close} to="/create">
                Create your world <ArrowRight size={17} />
              </Link>
            )}
          </div>
          {tour && <Observatory />}
          {!tour && (
            <details className="mt-3">
              <summary className="cursor-pointer py-2 font-semibold">
                How do scores and practice work?
              </summary>
              <p>
                Finish each stop for 10 XP once. If a stop recommends an earlier lesson, you can practice now.
                Finish that lesson to unlock scoring. Quiz reviews keep the first score.
              </p>
            </details>
          )}
        </Sheet>
      )}
    </>
  );
}
