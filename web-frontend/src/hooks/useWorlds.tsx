import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { World } from '../types';
import { loadWorlds, saveWorlds } from '../utils/storage';

interface WorldsApi {
  saveNewWorld: (w:World)=>string|undefined;
  commitWorld: (id:string, fn:(w:World)=>World)=>string|undefined;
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
  // Keep Create on the preview until the browser confirms its write.
  const saveNewWorld = useCallback((world: World) => {
    if (worlds !== snapshot.worlds || snapshot.raw === undefined || worlds.some(w=>w.id===world.id))
      return 'Your library changed. Reload before saving.';
    const next = saveWorlds([world, ...worlds], snapshot);
    if (next.error) return next.error === 'save' ? 'Not saved. Free some browser storage and try again.' :
      'Your library changed in another tab. Reload before saving.';
    setSnapshot(next);
    setWorlds(next.worlds);
  }, [worlds,snapshot]);
  const deleteWorld = useCallback((id: string) => setWorlds((p) => p.filter((w) => w.id !== id)), []);
  const updateWorld = useCallback((id: string, fn: (w: World) => World) => setWorlds((p) => p.map((w) => (w.id === id ? fn(w) : w))), []);

  // Explicit terrain transactions publish to React only after the existing
  // compare-and-save boundary succeeds. A quota error leaves the draft usable.
  const commitWorld = useCallback((id:string, fn:(w:World)=>World)=>{
    const current=worlds.find(w=>w.id===id);
    if(!current || worlds!==snapshot.worlds || snapshot.raw===undefined)
      return 'Map changed. Reload before trying again.';
    const next=fn(current);
    if(next===current)return 'Map changed. Review the location again.';
    const saved=saveWorlds(worlds.map(w=>w.id===id?next:w),snapshot);
    if(saved.error)return saved.error==='save'?'Could not save. Free some browser storage and try again.':'Another tab changed this map. Reload before trying again.';
    setSnapshot(saved);
    setWorlds(saved.worlds);
  },[worlds,snapshot]);

  const value = useMemo(() => ({ worlds, getWorld, addWorld, saveNewWorld, deleteWorld, updateWorld, commitWorld }), [worlds, getWorld, addWorld, saveNewWorld, deleteWorld, updateWorld, commitWorld]);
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
