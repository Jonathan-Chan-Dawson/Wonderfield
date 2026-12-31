import { useId, useMemo } from 'react';
import { shapes, type WorldOptions as Options } from '../world/routes';
import { BIOME_KEYS, type ExpeditionResult } from '../services/expedition';
import { climates } from '../map/art/Sprite';
import { makeWorld } from '../study/studyWorld';
import WorldPreview from '../map/render/WorldPreview';
import './worldOptions.css';

const paths = {
  archipelago: 'M40 24L13 9M40 24L67 10M40 24L26 43M40 24L60 42',
  journey: 'M10 39L25 12L42 34L55 12L72 27',
  hub: 'M40 25L40 6M40 25L10 25M40 25L70 25M40 25L40 44',
  tree: 'M40 6L20 24L10 43M20 24L32 43M40 6L60 24L70 43M60 24L48 43',
};
const descriptions = {
  archipelago: 'Explore clusters of related ideas around Overview.',
  journey: 'Follow a winding path through the topics in order.',
  hub: 'Return to the center to choose another topic.',
  tree: 'Build on a core topic, then take different paths.',
};
export function Customize({ value, change, compact, disabled }: {
  value: Options; change: (value: Options) => void; compact: boolean; disabled: boolean;
}) {
  const id = useId();
  return <details className="wf-customize">
    <summary>Customize world <small>{compact ? 'Quick path' : shapes[value.shape]} · {value.biome === 'auto' ? 'Auto terrain' : climates[value.biome].name}</small></summary>
    <fieldset disabled={disabled}>
      {!compact && <>
        <legend>World shape</legend>
        <div className="wf-shapes">
          {(Object.keys(shapes) as Options['shape'][]).map(shape =>
            <button key={shape} type="button" aria-pressed={value.shape === shape}
              onClick={() => change({...value, shape})}>
              <svg viewBox="0 0 80 50" width="70" aria-hidden>
                <defs><marker id={id+shape} markerWidth="6" markerHeight="6" refX="3" refY="3">
                  <circle cx="3" cy="3" r="2.5" fill="currentColor" />
                </marker></defs>
                <path d={paths[shape]} fill="none" stroke="currentColor" strokeWidth="1.8"
                  markerStart={'url(#'+id+shape+')'} markerMid={'url(#'+id+shape+')'} markerEnd={'url(#'+id+shape+')'} />
              </svg>{shapes[shape]}
            </button>)}
        </div>
        <p className="wf-muted text-sm" aria-live="polite">{descriptions[value.shape]}</p>
        <label>Topic branches
          <select className="wf-input" value={value.branches} onChange={e => change({...value, branches: Number(e.target.value)})}>
            <option value="0">Automatic</option>
            {[1,2,3,4,5].map(n => <option key={n} value={n}>Up to {n}</option>)}
          </select>
        </label>
      </>}
      <label>Terrain
        <select className="wf-input" value={value.biome} onChange={e => change({...value, biome: e.target.value as Options['biome']})}>
          <option value="auto">Match the topic</option>
          {BIOME_KEYS.map(key => <option value={key} key={key}>{climates[key].name}</option>)}
        </select>
      </label>
      <label><input type="checkbox" checked={value.sequential} onChange={e => change({...value, sequential: e.target.checked})}/> Unlock one activity at a time</label>
      <label><input type="checkbox" checked={value.story} onChange={e => change({...value, story: e.target.checked})}/> Include optional story encounters</label>
    </fieldset>
  </details>;
}

export function RouteMap({ result, prompt }: { result: ExpeditionResult; prompt: string }) {
  const world = useMemo(() => makeWorld(result, prompt), [result, prompt]);
  const plan = result.expedition.plan;
  const topics = plan?.regions.filter(r => r.id.startsWith('topic-')) ?? [];
  const shape = plan?.id.split('-')[1] as keyof typeof shapes;
  return <figure className="wf-draft-map">
    <div><WorldPreview world={world} floating /></div>
    <figcaption>
      <strong>{topics.length ? shapes[shape] + ' · ' + topics.length + (topics.length === 1 ? ' topic' : ' topics') : 'Starting route'}</strong>
      <span>{topics.length ? topics.map(r => r.title).join(' · ') : result.expedition.title}</span>
      {plan && <small>{[...new Set(plan.regions.map(r => climates[r.biome].name))].join(' · ')}</small>}
    </figcaption>
  </figure>;
}
