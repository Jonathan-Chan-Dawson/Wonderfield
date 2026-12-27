import { useSyncExternalStore } from 'react';
type Preferences = { view: 'list' | 'map'; quiet: boolean; large: boolean };
const key = 'wonderfield.preferences.v1';
function load(): Preferences {
  const defaults: Preferences = { view: 'map', quiet: false, large: false };
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}');
    return {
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
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
export const usePreferences = () => useSyncExternalStore(subscribe, () => current);
export function setPreferences(patch: Partial<Preferences>) {
  current = { ...current, ...patch };
  listeners.forEach((f) => f());
  try {
    localStorage.setItem(key, JSON.stringify(current));
    return true;
  } catch {
    return false;
  }
}
