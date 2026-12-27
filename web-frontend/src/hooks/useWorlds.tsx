import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { World } from '../types';
import { loadWorlds, saveWorlds } from '../utils/storage';

interface WorldsApi {
  worlds: World[];
  getWorld: (id: string | undefined) => World | undefined;
  addWorld: (w: World) => void;
  deleteWorld: (id: string) => void;
  updateWorld: (id: string, fn: (w: World) => World) => void;
}

const Ctx = createContext<WorldsApi | null>(null);

export function WorldsProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState(loadWorlds);
  const [worlds, setWorlds] = useState(snapshot.worlds);
  const { error } = snapshot;
  useEffect(() => {
    if (worlds !== snapshot.worlds) setSnapshot(saveWorlds(worlds, snapshot));
  }, [worlds, snapshot]);

  const getWorld = useCallback((id?: string) => worlds.find((w) => w.id === id), [worlds]);
  const addWorld = useCallback((w: World) => setWorlds((p) => [w, ...p]), []);
  const deleteWorld = useCallback((id: string) => setWorlds((p) => p.filter((w) => w.id !== id)), []);
  const updateWorld = useCallback((id: string, fn: (w: World) => World) => setWorlds((p) => p.map((w) => (w.id === id ? fn(w) : w))), []);

  const value = useMemo(() => ({ worlds, getWorld, addWorld, deleteWorld, updateWorld }), [worlds, getWorld, addWorld, deleteWorld, updateWorld]);
  return (
    <Ctx.Provider value={value}>
      {error && (
        <p role="alert" className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">
          {error === 'load' && 'Could not read your saved worlds. New library changes will only last in this tab.'}
          {error === 'conflict' && 'Your library changed in another tab. Reload to see it and discard unsaved changes here.'}
          {error === 'save' && 'Library changes are unsaved. Check browser storage before your next edit.'}
        </p>
      )}
      {children}
    </Ctx.Provider>
  );
}

export function useWorlds() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useWorlds must be used inside <WorldsProvider>');
  return ctx;
}
