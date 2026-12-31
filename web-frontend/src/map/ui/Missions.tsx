import { useSyncExternalStore } from 'react';
import { intensities, milestones, restoration, type Intensity } from '../../world/missions';
import { bridges, project } from '../generation/chart';
import type { World } from '../../types';

const event = 'wf:missions-change';
function watch(refresh: () => void) {
  window.addEventListener(event,refresh);
  window.addEventListener('storage',refresh);
  return () => { window.removeEventListener(event,refresh); window.removeEventListener('storage',refresh); };
}
const temporary = new Map<string,boolean>();
const local = new Map<string,string>();
export function useZero(world: World) {
  const key = 'wf:zero:' + world.id;
  const raw = useSyncExternalStore(watch, () => {
    try { return local.get(key) ?? localStorage.getItem(key) ?? ''; }
    catch { return local.get(key) ?? ''; }
  }, () => '');
  let intensity: Intensity = 'Standard';
  let start: string[] | undefined;
  try {
    const data = JSON.parse(raw || '{}');
    if (intensities.includes(data.intensity)) intensity = data.intensity;
    if (Array.isArray(data.start) && data.start.every((s: unknown) => typeof s === 'string')) start = data.start;
  } catch { /* Keep local defaults if the preference is damaged. */ }
  if (world.story?.off) intensity = 'Off';
  const [visible] = useVisible(world.id);
  const state = restoration(world, intensity, visible ? start : undefined);
  function change(next: Intensity, begin = false) {
    const value = JSON.stringify({ intensity: next, start: begin ? world.modules.filter(m => m.completed).map(m => m.id) : undefined });
    try { localStorage.setItem(key, value); } catch { local.set(key, value); }
    window.dispatchEvent(new Event(event));
  }
  return { ...state, intensity, change, visible };
}

export function ZeroOptions({world}: {world: World}) {
  const {intensity, change, visible, active, count, target, restored} = useZero(world);
  if (world.story?.off) return null;
  return <section className="grid gap-2 py-3">
    <label>Zero in this world
      <select value={intensity} className="wf-input mt-1 text-forest" onChange={e => change(e.target.value as Intensity)}>
        {intensities.map(t => <option key={t}>{t}</option>)}
      </select>
    </label>
    {intensity === 'Subtle' && <small>“Could another explanation fit?” · Zero</small>}
    {visible && (intensity === 'Standard' || intensity === 'Chaos') && (active ?
      <><p role="status">Restore daylight · {count}/{target} new activities complete</p>
        <button type="button" onClick={() => change(intensity)}>Restore the map now</button></> :
      restored ? <small>Daylight restored · A new star shines at Overview.</small> :
      world.modules.some(m => m.kind !== 'root' && !m.discovery && !m.practiceOf && !m.completed) &&
      <button type="button" onClick={() => change(intensity,true)}>Eclipse the map · Finish up to {target} activities to restore it</button>)}
  </section>;
}
function useVisible(id: string) {
  const key = 'wf:missions:' + id;
  const visible = useSyncExternalStore(watch, () => {
    try { return temporary.get(key) ?? localStorage.getItem(key) !== 'off'; }
    catch { return temporary.get(key) ?? true; }
  }, () => true);
  return [visible, () => {
    try { localStorage.setItem(key, visible ? 'off' : 'on'); }
    catch { temporary.set(key, !visible); }
    window.dispatchEvent(new Event(event));
  }] as const;
}

export function Missions({world, full = false}: {world: World; full?: boolean}) {
  const [visible,toggle] = useVisible(world.id);
  const { missions, fragments, target, evidence } = milestones(world);
  return <details className="py-2">
    <summary className="cursor-pointer font-semibold">Missions · {visible ? missions.filter(m => m.earned).length + ' of ' + missions.length : 'Off'}</summary>
    <label className="flex items-center gap-2 py-3"><input type="checkbox" checked={visible} onChange={toggle}/> Show missions in this world</label>
    {visible && <>
      <small>Study normally. Rewards appear automatically and never lock a lesson.</small>
      {missions.map(m => <div key={m.metric} className="my-2">
        <b>{m.earned && '✓ '}{m.label} · {m.count}/{m.target}</b>
        <progress aria-label={m.label} className="block w-full" value={m.count} max={m.target}/>
        {full && <small>{m.reward}</small>}
      </div>)}
      {target === 5 && <p><strong>The Five Fragments · {fragments}/5</strong><br/>
        <small>{fragments === 5 ? 'The Relay is awake.' : 'Each original stop adds one fragment to the ring at Overview.'}</small></p>}
    </>}
    {full && evidence.length > 0 && <section className="mt-3">
      <strong>First attempts by topic</strong>
      {evidence.map(r=><p key={r.id}>{r.title} · {r.passed}/{r.total} passed · {r.independent} independently perfect</p>)}
      <small>Passing means at least 80%. An independent success requires 100% before feedback. Neither is required to explore.</small>
    </section>}
  </details>;
}

export function MissionArt({world}: {world: World}) {
  const [visible] = useVisible(world.id);
  const zero = useZero(world);
  const map = world.chart;
  if (!visible || !map?.plots.length) return null;
  const { missions, fragments, target, awake } = milestones(world);
  const earned = (metric: string) => missions.some(m => m.metric === metric && m.earned);
  const home = project(map.plots[0]);
  const crossing = zero.active && bridges(map)[0];
  const span = crossing ? project(crossing) : home;
  return <svg width="1" height="1" aria-hidden style={{position:'absolute',overflow:'visible',pointerEvents:'none'}}>
    {zero.active && <g transform={`translate(${span.x} ${span.y + (crossing ? 0 : 32)})`}>
      {Array.from({length:zero.target},(_,i)=><path key={i}
        transform={`translate(${(i-(zero.target-1)/2)*14} ${i<zero.count ? 0 : i%2 ? 5 : -6})`}
        d="M-6-12L6-10L6 10L-6 12Z" fill={i<zero.count ? '#ffcf62' : '#331c50'} stroke="#e7beff" strokeWidth="2"/>)}
    </g>}
    {earned('completed') && map.plots.map(p => <g key={p.id} data-reward="light" transform={`translate(${project(p).x} ${project(p).y-12})`}>
      <ellipse rx="82" ry="24" fill="#ffe079" opacity=".32" stroke="#ffef9c" strokeWidth="4"/>
      {[-1,1].map(side => <g key={side} transform={`translate(${side*74} 0)`}>
        <path d="M0 0V-28" stroke="#916427" strokeWidth="5"/><circle cy="-29" r="10" fill="#ffcd47" stroke="#fff7b5" strokeWidth="4"/>
      </g>)}
    </g>)}
    <g transform={`translate(${home.x} ${home.y-92})`} fill="#ffe59e" stroke="#885b29" strokeWidth="2">
      {zero.restored && <path data-reward="daylight" transform="translate(0 -141)" d="M0-22L5-4L21 0L5 4L0 22L-5 4L-21 0L-5-4Z"/>}
      {zero.active && <g data-eclipse={zero.count} transform="translate(0 -150)">
        <circle r="42" fill="#19102e" stroke="#ffb9fb" strokeWidth="4"/>
        {Array.from({length:zero.target},(_,i) => <path key={i} transform={`rotate(${360*i/zero.target})`}
          d="M0-54L-10-68L0-83L10-68Z" fill={i < zero.count ? '#ffdf81' : '#392046'} stroke="#ffeada"/>)}
      </g>}
      {awake && <g data-reward="awakened" fill="none" stroke="#ffee97"><circle r="99" strokeWidth="5"/><circle r="107" strokeDasharray="1 7" strokeWidth="3"/></g>}
      {target === 5 && Array.from({length:fragments}, (_,i) => <path key={i} transform={`rotate(${(i-2)*26}) translate(0 -100)`} d="M0-15L9 0L0 15L-9 0Z"/>)}
      {earned('planted') && <path data-reward="sprout" transform="translate(-95 60)" d="M0 15V-3Q-23-2-23-24Q-5-24 0-8Q6-29 26-29Q25-6 3-3V15Z"/>}
      {earned('quizzes') && <g data-reward="guardian" transform="translate(94 22)">
        <path d="M0-25L18-4L12 13L0 22L-12 13L-18-4Z"/><ellipse rx="13" ry="8" fill="#154a52"/><circle r="5" fill="#baffed" stroke="none"/>
      </g>}
    </g>
  </svg>;
}
