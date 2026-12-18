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
  const [worlds, setWorlds] = useState<World[]>(loadWorlds);
  useEffect(() => saveWorlds(worlds), [worlds]);

  const getWorld = useCallback((id?: string) => worlds.find((w) => w.id === id), [worlds]);
  const addWorld = useCallback((w: World) => setWorlds((p) => [w, ...p]), []);
  const deleteWorld = useCallback((id: string) => setWorlds((p) => p.filter((w) => w.id !== id)), []);
  const updateWorld = useCallback((id: string, fn: (w: World) => World) => setWorlds((p) => p.map((w) => (w.id === id ? fn(w) : w))), []);

  const value = useMemo(() => ({ worlds, getWorld, addWorld, deleteWorld, updateWorld }), [worlds, getWorld, addWorld, deleteWorld, updateWorld]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWorlds() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useWorlds must be used inside <WorldsProvider>');
  return ctx;
}
