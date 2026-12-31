import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useReactFlow, useStore } from '@xyflow/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  House,
  LocateFixed,
  Map,
  Minus,
  Plus,
} from 'lucide-react';
import { activities } from '../activities/presentation';
import { reviewed } from '../services/reviewed';
import { makeWorld } from '../study/studyWorld';
import Study from '../study/Study';
import Sheet from '../study/Sheet';
import TrailMap from './TrailMap';
import { project, type Chart } from './generation/chart';
import { bounds } from './generation/village';
import './review.css';

// Dev-only comparison. Both routes use the normal chart and player but no world,
// score, camera or guide state is written to the learner's saved library.
const topic = 'Discover the secrets of space.';
type Target = 'stop' | 'island' | 'village';
type Frame = { target: Target; index: number };

function Navigation({ chart, frame }: { chart: Chart; frame: Frame }) {
  const camera = useReactFlow();
  const w = useStore((s) => s.width),
    h = useStore((s) => s.height);
  const z = useStore((s) => s.transform[2]);
  const box = useMemo(() => bounds(chart), [chart]);
  const fit = Math.min((w - 28) / box.width, (h - 50) / box.height);
  const center = useCallback(
    (target: Target) => {
      const { x, y } = project(
        target === 'village' && chart.village ? chart.village : chart.plots[frame.index],
      );
      if (target === 'island')
        return camera.setCenter(box.x + box.width / 2, box.y + box.height / 2, { zoom: fit });
      const zoom =
        target === 'village'
          ? Math.min(1.48, w / 568, h / 408)
          : Math.min(1.08, Math.max(0.78, w / 905), h / 460);
      return camera.setCenter(x, y - (target === 'village' ? 35 : 74), { zoom });
    },
    [camera, chart, frame.index, box, fit, w, h],
  );
  useEffect(() => {
    if (w && h) void center(frame.target);
  }, [center, frame, w, h]);
  return (
    <>
      <div
        className="review-locations travel"
        data-scale={z < fit * 0.59 ? 'far' : z <= fit * 1.09 ? 'land' : 'near'}
        role="group"
        aria-label="Orient map"
      >
        <button onClick={() => center('stop')}>
          <LocateFixed /> Stop {frame.index + 1}
        </button>
        <button onClick={() => center('island')}>
          <Map />
          Island
        </button>
        {chart.village && (
          <button onClick={() => center('village')}>
            <House />
            Lake
          </button>
        )}
      </div>
      <div className="review-zoom">
        <button aria-label="Zoom in" onClick={() => camera.zoomIn()}>
          <Plus />
        </button>
        <button aria-label="Zoom out" onClick={() => camera.zoomOut()}>
          <Minus />
        </button>
      </div>
    </>
  );
}

export default function MapReview() {
  const [query] = useSearchParams();
  const atlas = query.get('view') === 'atlas';
  const world = useMemo(() => ({ ...makeWorld(reviewed(topic, 'quick')!, topic), story: { off: true } }), []);
  const modules = world.expedition!.expedition.modules;
  const [frame, setFrame] = useState<Frame>({ target: atlas ? 'island' : 'stop', index: 0 });
  const [lesson, open] = useState<string>();
  const current = modules[frame.index];
  const active = modules.find((m) => m.key === lesson);
  function locate(index: number) {
    setFrame({ target: 'stop', index: (index + modules.length) % modules.length });
  }
  const read = (
    <button className="review-open" onClick={() => open(current.key)}>
      Open {activities[current.type].label.toLowerCase()} <ArrowRight />
    </button>
  );
  return (
    <main className={'map-review ' + (atlas ? 'atlas-mode' : 'trail-mode')}>
      <header>
        <Link to="/" aria-label="Exit map preview">
          <ArrowLeft /> Exit
        </Link>
        <nav aria-label="Compare map layouts">
          <Link
            to="/map-review"
            aria-current={!atlas ? 'page' : undefined}
            onClick={() => setFrame({ target: 'stop', index: frame.index })}
          >
            A · Trail
          </Link>
          <Link
            to="/map-review?view=atlas"
            aria-current={atlas ? 'page' : undefined}
            onClick={() => setFrame({ target: 'island', index: frame.index })}
          >
            B · Atlas
          </Link>
        </nav>
        <small>Preview · Reviewed content · No saves</small>
      </header>
      <section className="review-canvas" aria-label={world.title}>
        <TrailMap
          world={world}
          anchor={current.key}
          onSelect={open}
          onSite={() => {}}
          onDiscover={() => {}}
          previewTools={<Navigation chart={world.chart!} frame={frame} />}
        />
      </section>
      {atlas ? (
        <aside>
          <h1>{world.title}</h1>
          <p>Choose a stop to find it on the island.</p>
          <ol>
            {modules.map((m, i) => {
              const { icon: Icon, label } = activities[m.type];
              return (
                <li key={m.key}>
                  <button aria-pressed={i === frame.index} onClick={() => locate(i)}>
                    <span>{i + 1}</span>
                    <div>
                      <small>{label}</small>
                      <strong>{m.title.replace(/ Flashcards$/i, '')}</strong>
                    </div>
                    <Icon />
                  </button>
                </li>
              );
            })}
          </ol>
          {read}
        </aside>
      ) : (
        <footer>
          <button aria-label="Previous stop" onClick={() => locate(frame.index - 1)}>
            <ChevronLeft />
          </button>
          <div aria-live="polite">
            <small>
              Stop {frame.index + 1} of {modules.length}
            </small>
            <h1>{current.title.replace(/ Flashcards$/i, '')}</h1>
          </div>
          <button aria-label="Next stop" onClick={() => locate(frame.index + 1)}>
            <ChevronRight />
          </button>
          {read}
        </footer>
      )}
      {active && (
        <Sheet key={active.key} close={() => open(undefined)} title={active.title}>
          <p className="mb-3 text-sm">Reviewed practice · No progress is saved.</p>
          <Study module={active} modules={modules} done={false} onDone={() => open(undefined)} />
        </Sheet>
      )}
    </main>
  );
}
