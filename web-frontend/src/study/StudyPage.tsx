import { outline } from '../dashboard/outline';
import { useZero } from '../map/ui/Missions';
import { setShelf } from '../dashboard/shelf';
import { project as projectRift } from '../map/generation/chart';
import { blockedRiftUndo, undoPatch } from '../world/patch';
import { areaOf, readArea } from '../map/generation/atlas';
import { lake, safeBasin } from '../map/generation/village';
import VillagePanel from '../world/living/VillagePanel';
import { parseVillageState } from '../world/living/state';
import { saveVillage } from '../world/settlement';
import { revision, planFor } from '../world/patch';
import { Compass } from 'lucide-react';
import Settings from '../common/Settings';
import { cue, useStudyAudio } from '../audio';
import Discovery from '../world/Discovery';
import LegacyTrail from '../map/LegacyTrail';
import { useEffect, useMemo, useState } from 'react';
import { usePreferences } from '../hooks/usePreferences';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, List, Map as MapIcon, Play, Ellipsis, BookOpen } from 'lucide-react';
import InfinityBot from '../common/InfinityBot';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import { useWorlds } from '../hooks/useWorlds';
import TrailMap, { rememberedView, type MapTarget } from '../map/TrailMap';
import WorldArrival from '../map/render/WorldArrival';
import { parseExpedition } from '../services/expedition';
import type { World } from '../types';
import { nextModule, prereqsOf, progressOf, statusOf } from '../utils/world';
import ModuleListView from '../world/ModuleListView';
import Sheet from './Sheet';
import Study from './Study';
import { RefineActivity } from './RefineActivity';
import { editStop, completeStudyModule, restoreStudyMap, sourceLabel } from './studyWorld';
import './study.css';

export default function StudyPage({ world }: { world: World }) {
  const zero = useZero(world);
  const [saveError, reportError] = useState('');
  const { updateWorld, commitWorld } = useWorlds();
  const [place, visit] = useState<string>();
  const [unwritten, setUnwritten] = useState(false);
  const [pendingPoint, setPendingPoint] = useState<MapTarget['point']>();
  const [draft, setDraft] = useState<string>();
  const [discover, setDiscover] = useState(false);
  const [newStop, setNewStop] = useState<string>();
  useEffect(() => {
    if (!newStop) return;
    const timer = window.setTimeout(() => setNewStop(undefined), 6500);
    return () => window.clearTimeout(timer);
  }, [newStop]);
  const [area, moveArea] = useState(() => readArea(world));
  useEffect(() => {
    try {
      localStorage.setItem('wf:area:' + world.id, String(area));
    } catch {
      /* Optional camera preference. */
    }
  }, [world.id, area]);
  const [anchor, focus] = useState(
    () => rememberedView(world.id, innerWidth < 820)?.anchor ?? world.modules[0]?.id,
  );
  const [params, setParams] = useSearchParams();
  const [target, setTarget] = useState<MapTarget>();
  const [more, setMore] = useState(false);
  const prefs = usePreferences();
  const [view, setView] = useState(params.has('journal') ? 'map' : prefs.view);
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const reading = params.get('reading');
    return world.modules.some(m => m.id === reading) ? reading : null;
  });
  const [paper, setPaper] = useState(() => {
    try { const tone = localStorage.getItem('wf-reading-paper'); return tone === 'sage' || tone === 'white' ? tone : 'paper'; }
    catch { return 'paper'; }
  });
  // Keep one mounted activity when changing the reading surface. The URL holds only a stop ID.
  const quietStudy = params.has('study');
  function readingMode(on: boolean, key: string | null) {
    const query = new URLSearchParams(params);
    if (on && key) { query.set('study', '1'); query.set('reading', key); }
    else { query.delete('study'); query.delete('reading'); }
    query.delete('note');
    setParams(query, {replace:true});
  }
  function leaveActivity() {
    setSelectedId(null);
    if (quietStudy) readingMode(false, null);
  }
  useEffect(() => {
    const jump = params.get('locate') ?? params.get('beacon');
    const requested = jump ?? params.get('stop');
    if (!requested && !params.has('continue')) return;
    const stop = requested ? world.modules.find((m) => m.id === requested) : nextModule(world);
    const rift = world.chart?.rift;
    if (rift && jump === rift.id && !rift.lesson) {
      moveArea(0);
      focus(rift.anchorId);
      setView('map');
      setTarget({ id: rift.id, locate: true, point: projectRift(rift) });
      setNewStop(rift.id);
    }
    if (stop) {
      if (params.has('locate') && rift && jump === rift.id) setNewStop(rift.id);
      moveArea(areaOf(world, stop.area));
      focus(stop.id);
      if (jump || stop.discovery) {
        setView('map');
        setTarget({
          id: stop.id,
          beacon: params.has('beacon'),
          locate: params.has('locate'),
          point: params.has('beacon') ? undefined : stop.beacon,
        });
      }
      if (!jump) setSelectedId(stop.id);
    }
    const next = new URLSearchParams(params);
    if (quietStudy && stop && !jump) next.set('reading', stop.id);
    else { next.delete('reading'); next.delete('study'); }
    next.delete('locate');
    next.delete('beacon');
    next.delete('stop');
    next.delete('continue');
    setParams(next, { replace: true });
  }, [params, setParams, world, quietStudy]);
  useEffect(() => {
    if (selectedId) setShelf(world.id, { stop: selectedId, study: quietStudy });
  }, [world.id, selectedId, quietStudy]);
  useEffect(() => {
    if (!selectedId || !params.has('note')) return;
    const frame = requestAnimationFrame(() => {
      document.querySelector<HTMLTextAreaElement>('dialog[open] textarea[name="note"]')?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [params,selectedId]);
  useStudyAudio(!!selectedId);
  const select = (id: string) => {
    cue('open');
    setNewStop(undefined);

    focus(id);
    setSelectedId(id);
  };
  const [finished, celebrate] = useState(false);
  const { id } = world;
  const expedition = useMemo(() => {
    try {
      return parseExpedition(world.expedition?.expedition);
    } catch {
      return null;
    }
  }, [world.expedition]);
  const mapped = useMemo(() => expedition && restoreStudyMap(world, expedition), [world, expedition]);

  useEffect(() => {
    if (!expedition) return;
    const lastOpenedAt = new Date().toISOString();
    updateWorld(id, (previous) => ({ ...restoreStudyMap(previous, expedition), lastOpenedAt }));
  }, [id, expedition, updateWorld]);

  if (!mapped || !expedition)
    return (
      <p className="p-8">
        This path could not be verified.{' '}
        <Link to="/" className="underline">
          Back to home
        </Link>
      </p>
    );

  const village = mapped.chart && safeBasin(mapped.chart);
  const sites = village && lake(village).sites;
  const site = sites?.find((s) => s.id === place);
  const explore = (id: string) => {
    cue('open');
    visit(id);
  };
  const start = world.modules.find((m) => m.id === anchor) ?? world.modules[0];

  const active = expedition.modules.find((module) => module.key === selectedId);
  const selected = mapped.modules.find((module) => module.id === selectedId);
  const missing =
    selected && statusOf(mapped, selected) === 'locked'
      ? prereqsOf(mapped, selected).filter((module) => statusOf(mapped, module) !== 'completed')
      : [];
  const next = nextModule(mapped);
  const { done, total, pct } = progressOf(mapped);

  const review = mapped.modules.find(
    (m) => m.completed && m.mastery && Date.parse(m.mastery.reviewAt) <= Date.now(),
  );
  const controls = (
    <>
      <div role="group" aria-label="View" className="flex rounded-2xl bg-ivory-deep p-1">
        {(
          [
            ['map', MapIcon, 'Map'],
            ['list', List, 'List'],
          ] as const
        ).map(([value, Icon, label]) => (
          <button
            type="button"
            key={value}
            aria-pressed={view === value}
            onClick={() => {
              cue('turn');
              setMore(false);
              setView(value);
            }}
            className={
              'flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold ' +
              (view === value ? 'bg-forest text-lime' : '')
            }
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>
      {world.chart && (
        <Button
          size="sm"
          onClick={() => {
            cue('signal');
            setMore(false);
            setUnwritten(false);
            setDiscover(true);
          }}
        >
          Discover
        </Button>
      )}
    </>
  );
  return (
    <main className="lg-study-map flex h-full flex-col bg-ivory">
      {(!mapped.chart || view === 'list') && (
        <header className="z-30 flex flex-wrap items-center gap-x-3 gap-y-2 bg-ivory px-3 py-2.5 shadow-card md:px-4 md:py-3">
          <Link
            to="/"
            aria-label="Back to home"
            className="inline-flex items-center gap-1.5 rounded-2xl px-2.5 py-2 text-sm font-semibold hover:bg-forest/10"
          >
            <ArrowLeft size={16} /> <span className="hidden sm:inline">Home</span>
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-bold leading-tight" title={world.title}>
              {world.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {world.chart && (
                <span className="text-xs font-bold">
                  {mapped.history.reduce((sum, h) => sum + (h.xp ?? 0), 0)} XP
                </span>
              )}
              <ProgressBar pct={pct} className="hidden md:block md:w-36" />
              <span className="text-xs text-ink-500">
                {done}/{total} · {pct}%
              </span>
              <span className="text-xs text-ink-700">
                {world.modules.some((m) => m.discovery && m.discoveryOrigin !== 'authored') &&
                world.expedition?.origin === 'reviewed'
                  ? 'Reviewed + AI branches'
                  : sourceLabel(world.expedition?.origin ?? 'unknown')}
              </span>
            </div>
          </div>
          <Settings />
          <div className="map-actions flex flex-wrap items-center gap-1.5 md:gap-2">
            <div className="map-inline">{controls}</div>
            <button aria-label="Map options" className="map-more" onClick={() => setMore(true)}>
              <Ellipsis size={20} />
            </button>
            {!next && review && (
              <Button size="sm" onClick={() => select(review.id)}>
                Review
              </Button>
            )}
            <Button
              size="sm"
              variant="lime"
              aria-label={next ? 'Continue learning' : 'All complete'}
              aria-haspopup="dialog"
              disabled={!next}
              onClick={() => next && select(next.id)}
            >
              <Play size={14} />
              <span className="hidden sm:inline">
                {next ? 'Continue learning' : done === total ? 'All complete' : 'No open modules'}
              </span>
              <span className="sm:hidden">{done === total ? 'Done' : 'Next'}</span>
            </Button>
          </div>
        </header>
      )}

      <div className="relative min-h-0 flex-1">
        <WorldArrival
          world={mapped}
          enabled={view === 'map' && !selectedId && !target && !params.has('beacon') && !params.has('locate')}
        />
        <div className={'h-full' + (view === 'list' ? ' invisible' : '')} aria-hidden={view === 'list'}>
          {mapped.chart ? (
            <TrailMap
              key={area}
              area={area}
              travel={(n) => {
                setTarget(undefined);
                setNewStop(undefined);
                moveArea(areaOf(world, n));
              }}
              world={mapped}
              onSite={explore}
              onSelect={select}
              target={target}
              anchor={start.id}
              actions={{
                study: select,
                discover: (current) => {
                  cue('signal');
                  setNewStop(undefined);
                  setUnwritten(false);
                  setPendingPoint(current.point);
                  setDraft(current.question);
                  setDiscover(true);
                },
                explore: () => {
                  setNewStop(undefined);
                  setTarget(undefined);
                },
                list: () => {
                  setNewStop(undefined);
                  setView('list');
                },
                added: (id, point) => {
                  cue('expand');
                  setNewStop(id);
                  focus(id);
                  setTarget({ id, point, locate: true });
                },
              }}
            />
          ) : (
            <LegacyTrail world={mapped} onSelect={select} />
          )}
        </div>
        {newStop &&
          !params.has('journal') &&
          (mapped.chart?.rift?.id === newStop || mapped.modules.some((m) => m.id === newStop)) && (
            <div className="stop-added survey-added" role="status">
              {mapped.chart?.rift?.id === newStop && !mapped.chart.rift.lesson ? (
                <span>Volcanic Rift</span>
              ) : (
                <button onClick={() => select(newStop)}>Open activity ↗</button>
              )}
              {mapped.undo?.riftId === newStop && !blockedRiftUndo(mapped) && (
                <button
                  onClick={() => {
                    const problem = commitWorld(id, undoPatch);
                    if (problem) {
                      reportError(problem);
                      return;
                    }
                    reportError('');
                    setNewStop(undefined);
                    focus(mapped.undo!.anchorId);
                    setTarget({ id: mapped.undo!.anchorId, locate: true });
                  }}
                >
                  Undo
                </button>
              )}
              {saveError && <span role="alert">{saveError}</span>}
              <Link
                className="px-2 py-3 underline"
                to="?journal=1"
                onClick={() => setNewStop(undefined)}
                aria-label="Discovery Journal"
              >
                Journal
              </Link>
              <button aria-label="Dismiss" onClick={() => setNewStop(undefined)}>
                ×
              </button>
            </div>
          )}
        {view === 'list' && (
          <div className="absolute inset-0 flex flex-col">
            {village && (
              <button
                className="mx-auto my-1 flex min-h-11 items-center gap-2 font-bold"
                onClick={() => explore('places')}
              >
                <Compass size={19} />
                Explore the village
              </button>
            )}
            {mapped.chart && mapped.modules.length < 20 && (
              <button
                className="min-h-11 px-4 font-semibold underline"
                onClick={() => {
                  moveArea(0);
                  setView('map');
                  setTarget({ id: start.id, beacon: true });
                }}
              >
                Plant a Wonderseed
              </button>
            )}
            <div className="min-h-0 flex-1">
              <ModuleListView world={mapped} onSelect={select} />
            </div>
          </div>
        )}
      </div>

      {more && (
        <Sheet title="Map options" close={() => setMore(false)}>
          <div className="map-secondary">
            {controls}
            {world.chart && (
              <Link to="/beacon">
                <Compass size={19} /> Plant a Wonderseed
              </Link>
            )}
            <Link to="/?view=library">
              <BookOpen size={19} /> My worlds and Journal
            </Link>
          </div>
        </Sheet>
      )}
      {village && sites && place === 'places' && (
        <Sheet title="Lakeside village" close={() => visit(undefined)}>
          <p>Visit the shore or follow a path up the hill. You can leave at any time.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {sites.map((s) => (
              <button
                key={s.id}
                className="min-h-12 rounded-xl border border-forest/20 bg-ivory-deep p-3 text-left font-bold"
                onClick={() => explore(s.id)}
              >
                {s.label} ↗
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {village && site && (
        <Sheet key={site.id} title={site.label} close={() => visit(undefined)}>
          <VillagePanel
            site={site}
            seed={village.seed}
            state={parseVillageState(mapped.villages?.[village.id])}
            loreEnabled={!mapped.story?.off && zero.intensity !== 'Off'}
            onChange={(next) =>
              updateWorld(id, (prev) => saveVillage(prev, village.id, revision(mapped), next))
            }
            onDiscover={(question) => {
              visit(undefined);
              focus(village.approach);
              setUnwritten(false);
              setDraft(question.slice(0, 600));
              setDiscover(true);
            }}
            onClose={() => visit(undefined)}
          />
          <button className="mt-4 min-h-11 font-semibold underline" onClick={() => visit('places')}>
            All village locations
          </button>
        </Sheet>
      )}
      {discover && world.chart && (
        <Discovery
          key={world.id + start.id}
          initialQuestion={draft}
          placement={pendingPoint ? { point: pendingPoint, area } : undefined}
          onPlace={(question) => {
            setView('map');
            setTarget({ id: start.id, beacon: true, question, point: pendingPoint });
            setDiscover(false);
            setPendingPoint(undefined);
            setDraft(undefined);
          }}
          unwritten={unwritten}
          added={(key) => {
            cue('expand');
            setView('map');
            if (!pendingPoint) moveArea(0);
            setTarget({ id: key, point: pendingPoint, locate: !!pendingPoint });
            setNewStop(key);
            focus(key);
          }}
          world={mapped}
          initial={start.id}
          close={() => {
            setPendingPoint(undefined);
            setDraft(undefined);
            setDiscover(false);
          }}
          open={(key) => {
            setPendingPoint(undefined);
            setDraft(undefined);
            setDiscover(false);
            select(key);
          }}
        />
      )}
      {finished && done === total && (
        <Sheet title="Path complete!" close={() => celebrate(false)}>
          <div className="flex items-center gap-4">
            <InfinityBot mood="proud" size={84} />
            <div>
              <strong>{world.title}</strong>
              <p>
                You finished all {total} stops. Can you explain one idea from the trail without looking back?
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Link className="rounded-xl bg-forest px-5 py-3 font-bold text-lime" to="/">
              Explore another topic
            </Link>
            <button onClick={() => celebrate(false)}>Review this map</button>
          </div>
        </Sheet>
      )}

      {active && selected && (
        <Sheet key={selectedId} title={active.title} close={leaveActivity}>
          <div className="wf-reader" data-paper={quietStudy ? paper : 'world'}>
            {quietStudy && <button onClick={leaveActivity}><ArrowLeft size={17}/> Back to {view === 'list' ? 'list' : 'map'}</button>}
            <button aria-pressed={quietStudy} onClick={() => readingMode(!quietStudy, selected.id)}>
              <BookOpen size={17}/> {quietStudy ? 'Exit Quick Study' : 'Quick Study'}
            </button>
            {quietStudy && <>
              <label>Page
                <select value={paper} onChange={event => {
                  const value = event.currentTarget.value;
                  setPaper(value);
                  try { localStorage.setItem('wf-reading-paper', value); } catch { /* Session only. */ }
                }}>
                  <option value="paper">Paper</option>
                  <option value="sage">Sage</option>
                  <option value="white">White</option>
                </select>
              </label>
              <details>
                <summary>Outline</summary>
                <ol>{outline(expedition.plan, mapped.modules, m=>m.id).map(({item:stop,heading},i) => <li key={stop.id}>
                  {heading && <h3>{heading}</h3>}
                  <button aria-current={selected.id === stop.id ? 'step' : undefined} onClick={() => {
                    focus(stop.id);
                    moveArea(areaOf(mapped,stop.area));
                    setSelectedId(stop.id);
                    readingMode(true, stop.id);
                  }}>{i+1}. {stop.title}{stop.discovery ? ' · Branch' : stop.practiceOf ? ' · Practice' : ''}{stop.studyNote ? ' · Note' : ''}{stop.completed ? ' · Complete' : ''}</button>
                </li>)}</ol>
              </details>
            </>}
          </div>
          {(selected.regenerated || (world.expedition?.origin === 'provider' && !selected.discovery)) && (
            <p className="mb-3 text-sm font-semibold text-ink-700">AI generated · Check important facts</p>
          )}
          {selected.edited && <p className="mb-3 text-sm">Edited activity · First results refer to the original attempt</p>}
          {selected.practiceOf && <p className="mb-3 text-sm">Recall practice from your saved lesson</p>}
          {selected.discovery && (
            <p className="mb-3 text-sm">
              {selected.regenerated ? 'Original question' : selected.discoveryOrigin === 'authored' ? 'Local activity' : 'AI generated'} ·{' '}
              {selected.discovery}
            </p>
          )}
          {selected.mastery?.firstScore !== undefined && (
            <p className="mb-3">First pass · {selected.mastery.firstScore}%
              {selected.mastery.independent && (selected.mastery.firstScore === 100 ? ' · Independent success' : ' · Independent attempt')}</p>
          )}
          {missing.length > 0 && (
            <p className="mb-3 rounded-xl bg-amber-100 p-3 text-sm">
              Practice now, or complete {missing.map((module) => module.title).join(', ')} first to earn XP.
            </p>
          )}
          <Study
            key={active.key + JSON.stringify(active.config)}
            loreEnabled={!quietStudy && (zero.intensity === 'Standard' || zero.intensity === 'Chaos')}
            {...{
              firstScore: selected.mastery?.firstScore,
              reviewAt: selected.mastery?.reviewAt,
              onAsk: mapped.chart
                ? (question: string) => {
                    leaveActivity();
                    focus(selected.id);
                    setDraft(question.slice(0, 600));
                    setUnwritten(false);
                    setDiscover(true);
                  }
                : undefined,
            }}
            {...(mapped.chart ? { plan: planFor(mapped), modules: expedition.modules } : {})}
            record={(score, independent) =>
              !missing.length &&
              updateWorld(id, (w) => ({
                ...w,
                modules: w.modules.map((m) =>
                  m.id === active.key && m.mastery?.firstScore === undefined
                    ? {
                        ...m,
                        mastery: {
                          firstScore: score,
                          ...(independent && {independent:true}),
                          reviewAt: new Date(Date.now() + 86400000).toISOString(),
                        },
                      }
                    : m,
                ),
              }))
            }
            module={active}
            done={selected.completed}
            onDone={() => {
              if (missing.length) {
                leaveActivity();
                return;
              }
              if (!selected.completed) cue('complete');
              updateWorld(id, (previous) =>
                completeStudyModule(previous, active.key, selected.mastery?.firstScore),
              );
              if (!selected.completed && !selected.discovery && !selected.practiceOf && done + 1 === total) celebrate(true);
              leaveActivity();
            }}
          />
          <RefineActivity key={active.key + active.title} world={mapped} item={active} />
          <details open={params.has('note') && !!selected.studyNote} className="mt-4 rounded-xl bg-forest/5 px-3 py-2 text-sm text-forest">
            <summary className="cursor-pointer font-semibold">
              {selected.studyNote ? 'View note or edit stop' : 'Edit stop or add a note'}
            </summary>
            <form
              className="mt-3 grid gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const title = String(data.get('title')).trim();
                if (!title) return;
                updateWorld(id, (prev) => editStop(prev, active.key, title, String(data.get('note'))));
                e.currentTarget.closest('details')?.removeAttribute('open');
              }}
            >
              <label>
                Stop title
                <input
                  required
                  pattern=".*\S.*"
                  className="mt-1 w-full rounded-lg p-2"
                  name="title"
                  maxLength={80}
                  defaultValue={selected.title}
                />
              </label>
              <label>
                Personal note
                <textarea
                  className="mt-1 w-full rounded-lg p-2"
                  name="note"
                  maxLength={600}
                  rows={3}
                  defaultValue={selected.studyNote}
                />
              </label>
              <Button type="submit" size="sm">
                Save on this device
              </Button>
            </form>
          </details>

          {world.chart && (
            <button
              className="mt-4 font-bold text-forest underline"
              onClick={() => {
                leaveActivity();
                setUnwritten(false);
                setDiscover(true);
              }}
            >
              Explore from this stop
            </button>
          )}
        </Sheet>
      )}
    </main>
  );
}
