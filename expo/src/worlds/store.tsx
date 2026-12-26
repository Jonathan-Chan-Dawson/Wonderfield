/** Only durable world state lives here. Screens own form fields and gestures. */
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { type World } from './model';
import { readLibrary, writeLibrary } from '@/services/storage';
const Context = createContext<{
  worlds: World[];
  save: (w: World) => void;
  remove: (id: string) => void;
  notice: string;
} | null>(null);
export const useWorlds = () => useContext(Context)!;
export function Provider({ children }: { children: ReactNode }) {
  const [worlds, set] = useState<World[]>([]);
  const [notice, warn] = useState('');
  const [ready, start] = useState(false);
  const [persistent, enable] = useState(false);
  useEffect(() => {
    // Browser storage is unavailable during server rendering.
    let cancelled = false;
    readLibrary()
      .then((items) => {
        if (!cancelled) {
          set(items);
          enable(true);
        }
      })
      .catch(() => {
        if (!cancelled)
          warn(
            'Session only · Storage unavailable or invalid. Existing data left untouched.',
          );
      })
      .finally(() => {
        if (!cancelled) start(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  function commit(next: World[]) {
    set(next);
    if (persistent)
      writeLibrary(next).catch(() =>
        warn('Save failed · Changes may only last this session.'),
      );
  }
  function remove(id: string) {
    commit(worlds.filter((w) => w.id !== id));
  }
  function save(w: World) {
    const earned = { ...w.earned };
    for (const [k, p] of Object.entries(w.progress))
      if (p.done) earned[k] ??= Date.now();
    commit([
      { ...w, earned, updated: Date.now() },
      ...worlds.filter((x) => x.id !== w.id),
    ]);
  }
  return (
    <Context.Provider value={{ worlds, save, remove, notice }}>
      {ready && children}
    </Context.Provider>
  );
}
