import { connected, subscribeVisitor, forgetVisitor } from '../services/visitor.js';
import { useSyncExternalStore } from 'react';
import type { MapShadow } from '../map/ui/MapShadowSetting';
export type MapTheme = 'forest' | 'midnight' | 'ember';
type Preferences = { mapTheme: MapTheme; shadow: MapShadow; liveAI: boolean; view: 'list' | 'map'; quiet: boolean; large: boolean };
import { preferenceKey as key, temporaryPermission } from '../services/aiPermission.js';
export { liveAIEnabled } from '../services/aiPermission.js';
export const useVisitor = () => useSyncExternalStore(subscribeVisitor, connected);
function load(): Preferences {
  const defaults: Preferences = { mapTheme: 'forest', shadow: 'deep', liveAI: true, view: 'map', quiet: false, large: false };
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}');
    return {
      mapTheme: data.mapTheme === 'midnight' || data.mapTheme === 'ember' ? data.mapTheme : 'forest',
      shadow: data.shadow === 'mist' || data.shadow === 'off' ? data.shadow : 'deep',
      liveAI: data.liveAI !== false,
      view: data.view === 'list' ? 'list' : 'map',
      quiet: data.quiet === true,
      large: data.large === true,
    };
  } catch {
    return defaults;
  }
}
let current = load();
const listeners = new Set<() => void>();
if (typeof window !== 'undefined' && window.addEventListener)
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    temporaryPermission(undefined);
    current = load();
    if (!current.liveAI) forgetVisitor();
    listeners.forEach((f) => f());
  });
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
export const usePreferences = () => useSyncExternalStore(subscribe, () => current);
export function setPreferences(patch: Partial<Preferences>) {
  current = { ...current, ...patch };
  let saved = false;
  try {
    const old = JSON.parse(localStorage.getItem(key) || '{}');
    if (patch.liveAI === undefined && old?.liveAI === false) current.liveAI = false;
    localStorage.setItem(key, JSON.stringify({ ...old, ...current }));
    saved = true;
  } catch {
    /* Keep the permission in memory if this browser blocks storage. */
  }
  if (!current.liveAI) forgetVisitor();
  temporaryPermission(saved ? undefined : current.liveAI);
  listeners.forEach((f) => f());
  return saved;
}
