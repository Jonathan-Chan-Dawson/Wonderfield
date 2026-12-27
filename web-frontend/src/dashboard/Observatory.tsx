import { lazy, Suspense, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Telescope } from 'lucide-react';
import { useStudyAudio } from '../audio';
import { useWorlds } from '../hooks/useWorlds';
import { reviewed } from '../services/reviewed';
import Sheet from '../study/Sheet';
import { makeWorld, completeStudyModule } from '../study/studyWorld';

const Study = lazy(() => import('../study/Study'));
const starter = 'Discover the secrets of space.';

function SampleLesson({ close }: { close: () => void }) {
  const navigate = useNavigate();
  const { addWorld } = useWorlds();
  const [sample] = useState(() => reviewed(starter, 'quick')!);
  const [done, finish] = useState(false);
  const entered = useRef(false);
  const entry = sample.expedition.modules[0];
  useStudyAudio();

  function keep() {
    if (entered.current) return;
    entered.current = true;
    // A sample is disposable. Only explicit acceptance can write progress or earn XP.
    const world = makeWorld(sample, starter);
    addWorld(done ? completeStudyModule(world, entry.key) : world);
    close();
    navigate('/world/' + world.id);
  }

  return (
    <Sheet title={entry.title} close={close}>
      <p className="wf-muted mb-4" role="status">
        Reviewed sample · {done ? 'Lesson complete. Save to keep your progress.' : 'Try the orbital clock below. Your progress stays here until you save.'}
      </p>
      <Suspense fallback={<p role="status">Opening the lesson…</p>}>
        <Study module={entry} modules={sample.expedition.modules} done={done} onDone={() => finish(true)} />
      </Suspense>
      <div className="wf-row mt-5 border-t border-forest/20 pt-4">
        <button className="wf-link" onClick={close}>Back to my question</button>
        <button className="wf-primary" onClick={keep}>Save and explore <ArrowRight aria-hidden size={18} /></button>
      </div>
    </Sheet>
  );
}

export default function Observatory({ landmark = false }: { landmark?: boolean }) {
  const [open, show] = useState(false);
  return (
    <>
      <button type="button" className={landmark ? 'wf-dome' : 'wf-link'}
        aria-haspopup="dialog" onClick={() => show(true)}>
        <Telescope size={21} aria-hidden />
        <span>{landmark ? 'Try a space lesson' : 'Try the sample'}
          {landmark && <small>Interactive observatory</small>}
        </span>
      </button>
      {open && <SampleLesson close={() => show(false)} />}
    </>
  );
}
