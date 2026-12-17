/** Only durable world state lives here. Screens own form fields and gestures. */
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { library, type World } from './model';
const storageKey = 'wonderfield.v1';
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
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = localStorage.getItem(storageKey);
        set(library.parse(JSON.parse(raw ?? '[]')));
        enable(true);
      } catch {
        warn(
          'Session only · Browser storage unavailable or invalid. Existing data left untouched.',
        );
      }
      start(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  function commit(next: World[]) {
    set(next);
    if (persistent)
      try {
        localStorage.setItem(storageKey, JSON.stringify(library.parse(next)));
      } catch {
        warn('Save failed · Changes are available for this session only.');
      }
  }
  function remove(id: string) {
    commit(worlds.filter((w) => w.id !== id));
  }
  function save(w: World) {
    commit([
      { ...w, updated: Date.now() },
      ...worlds.filter((x) => x.id !== w.id),
    ]);
  }
  return (
    <Context.Provider value={{ worlds, save, remove, notice }}>
      {ready && children}
    </Context.Provider>
  );
}
