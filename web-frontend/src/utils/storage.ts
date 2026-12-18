import type { World } from '../types';

const KEY = 'wonderfield.worlds.v1';

// Worlds saved by the first release used a different palette; map them forward.
const LEGACY: Record<string, string> = {
  '#6C4DF6': '#C7F36B', '#2EC4A6': '#FF795D', '#F5A524': '#F2C66D',
  '#F2677A': '#A8B9A0', '#4DA3FF': '#7FD6C2', '#B565F0': '#FF9E80',
};
const migrate = (w: World): World => ({ ...w, modules: w.modules.map((m) => ({ ...m, color: LEGACY[m.color] ?? m.color })) });

export function loadWorlds(): World[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as World[]).map(migrate) : [];
  } catch {
    return [];
  }
}

export function saveWorlds(worlds: World[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(worlds));
  } catch {
    /* storage full or unavailable — the app keeps working in memory */
  }
}
