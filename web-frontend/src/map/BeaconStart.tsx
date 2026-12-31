import PracticeLauncher from '../study/PracticeLauncher';
import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useWorlds } from '../hooks/useWorlds';
import { makeWorld, sourceLabel } from '../study/studyWorld';
import { reviewed } from '../services/reviewed';
import { bounds, lessonChart } from './generation/village';
import Landscape from './render/Landscape';
import { regionsFor } from './generation/regions';
import { recentWorlds } from '../dashboard/library';
import DiscoveryJournal from '../dashboard/DiscoveryJournal';

// A reviewed starter is only saved after the learner explicitly opens it.
// Choosing an existing map always keeps its original chart and lesson IDs.
export default function BeaconStart() {
  const { worlds, addWorld } = useWorlds();
  const navigate = useNavigate();
  const recent = useMemo(() => recentWorlds(worlds), [worlds]);
  const [selected, pick] = useState('');
  const [sample] = useState(() => {
    const prompt = 'Discover the secrets of space.';
    return makeWorld(reviewed(prompt, 'quick')!, prompt);
  });
  const available = useMemo(() => {
    const maps = recent.filter((w) => w.chart && w.expedition && (w.modules.length < 20 || !w.chart.rift));
    if (!maps.some((w) => w.prompt === sample.prompt && w.expedition?.origin === 'reviewed'))
      maps.push(sample);
    return maps;
  }, [recent, sample]);
  const world = available.find((w) => w.id === selected) ?? available[0];
  const chart = lessonChart(world,world.chart!);
  const box = bounds(chart);
  const expedition = world.expedition!;
  const source = sourceLabel(expedition.origin);
  const saved = world !== sample;
  function enter() {
    if (!saved) addWorld(world);
    navigate('/world/' + encodeURIComponent(world.id) + '?beacon=' + encodeURIComponent(world.modules[0].id));
  }
  return (
    <>
      <section className="mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-2 lg:gap-12">
        <div>
          <h1 className="wf-title">Wonderseed</h1>
          <p className="mt-3 max-w-md leading-relaxed">
            Pick any spot on the map. Ask a question, try a lesson and decide whether to keep it.
          </p>
          <div className="mt-5 grid gap-4">
            {available.length > 1 && (
              <label className="grid gap-2 font-semibold">
                World
                <select
                  className="wf-input min-w-0"
                  value={world.id}
                  onChange={(e) => {
                    pick(e.target.value);
                  }}
                >
                  {available.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <button className="wf-primary" onClick={enter}>
              <MapPin size={18} /> Choose a spot <ArrowRight size={17} />
            </button>
            <PracticeLauncher />
            <p className="text-sm leading-relaxed text-ink-700">
              {saved ? 'Opens your saved map.' : 'Saves the reviewed starter in this browser.'} Your question
              is sent only when you request a live preview.
            </p>
          </div>
        </div>
        <figure className="overflow-hidden rounded-2xl bg-[#071318] text-ivory">
          <svg
            aria-hidden="true"
            className="h-48 w-full overflow-hidden lg:h-80 [&_.landscape]:overflow-visible [&_.outer-sky]:hidden"
            viewBox={[box.x, box.y, box.width, box.height].join(' ')}
          >
            <Landscape
              map={chart}
              regions={regionsFor(expedition.expedition, chart.seed)}
              topic={world.title}
              lit={false}
              expedition={false}
            />
          </svg>
          <figcaption className="flex flex-wrap items-center justify-between gap-1 px-5 pb-4">
            <strong>{world.title}</strong>
            <small>
              {world.modules.some((m) => m.discovery && m.discoveryOrigin!=='authored') && expedition.origin === 'reviewed'
                ? 'Reviewed + AI discoveries'
                : source}
            </small>
          </figcaption>
        </figure>
      </section>
      <DiscoveryJournal worlds={recent} />
      <Link to="/?view=library" className="wf-link mt-4">
        <BookOpen size={18} /> My worlds
      </Link>
    </>
  );
}
