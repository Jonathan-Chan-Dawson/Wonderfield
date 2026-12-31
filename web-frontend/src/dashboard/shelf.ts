import type { World } from '../types';
import { nextModule, statusOf } from '../utils/world';

// Only browser presentation preferences and existing IDs. The world remains the authority on progress.
type Shelf = { pinned?: boolean; archived?: boolean; folder?: string; stop?: string; study?: boolean };
const key = (id:string) => 'wf:shelf:' + id;
const transient = new Map<string, Shelf>();
export function shelf(id:string): Shelf {
  if (transient.has(id)) return transient.get(id)!;
  try {
    const raw = JSON.parse(localStorage.getItem(key(id)) ?? '{}');
    return {
      pinned: raw.pinned === true, archived: raw.archived === true,
      folder: typeof raw.folder === 'string' ? raw.folder.slice(0,48) : '',
      stop: typeof raw.stop === 'string' ? raw.stop : undefined, study: raw.study === true,
    };
  } catch { return {}; }
}

export function setShelf(id:string, changes: Shelf | null) {
  const value = changes && {...shelf(id), ...changes};
  try {
    if (value) localStorage.setItem(key(id), JSON.stringify(value));
    else localStorage.removeItem(key(id));
    transient.delete(id);
    return true;
  } catch {
    transient.set(id, value ?? {});
    return false;
  }
}

export function resumePoint(world:World) {
  const pref = shelf(world.id);
  const last = world.expedition && world.modules.find(m => m.id === pref.stop);
  const next = last && statusOf(world,last) === 'current' ? last : nextModule(world);
  const url = '/world/' + encodeURIComponent(world.id);
  const to = world.expedition && next
    ? url + '?stop=' + encodeURIComponent(next.id) + (pref.study ? '&study=1' : '')
    : url + (next ? '?continue=1' : '');
  return { next, to };
}
