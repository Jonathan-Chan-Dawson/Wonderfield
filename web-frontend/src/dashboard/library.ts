import type { World } from '../types';
import { nextModule, progressOf } from '../utils/world';

export function recentWorlds(worlds: World[]) {
  return [...worlds].sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt));
}

// A visit to a completed map shouldn't displace the last playable activity.
export function resumeWorld(recent: World[]): World | undefined {
  return recent.find((world) => nextModule(world)) ?? recent[0];
}

export function searchWorlds(recent: World[], query: string, sort: string) {
  const term = query.trim().toLowerCase();
  const matches = recent.filter((w) =>
    [w.title, w.prompt, w.chart?.rift?.question??'',w.chart?.rift?'Volcanic Rift':'', ...w.modules.flatMap((m) => [m.title, m.region ?? '', typeof m.discovery === 'string' ? m.discovery : ''])].some((s) => s.toLowerCase().includes(term)),
  );
  if (sort === 'title') matches.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'progress') matches.sort((a, b) => progressOf(b).pct - progressOf(a).pct);
  return matches;
}
