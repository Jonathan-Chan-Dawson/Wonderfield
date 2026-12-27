import { useSyncExternalStore } from 'react';
const KEY = 'wonderfield.profile.v1';
function readName() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? '{}').name;
    return typeof value === 'string' ? value.slice(0, 24) : '';
  } catch {
    return '';
  }
}
let name = readName();
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function save(n: string) {
  name = n.trim().slice(0, 24);
  listeners.forEach((fn) => fn());
  try {
    localStorage.setItem(KEY, JSON.stringify({ name }));
    return true;
  } catch {
    return false;
  }
}
export function useProfileName() {
  return { name: useSyncExternalStore(subscribe, () => name), save };
}
