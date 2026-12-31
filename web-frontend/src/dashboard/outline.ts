import type { Plan } from '../services/expedition';

// Display order only. Never change saved module order or rebuild a linked plan.
export function outline<T>(plan: Plan | undefined, items: T[], key: (item: T) => string) {
  const byId = new Map(items.map(item => [key(item), item]));
  const rows: { item: T; heading?: string }[] = [];
  if (plan && /^w-(archipelago|journey|hub|tree)-/.test(plan.id)) {
    const regions = [...plan.regions].sort((a, b) => {
      const rank = (id: string) => id === 'home' ? -1 : /^topic-\d+$/.test(id) ? Number(id.slice(6)) : Infinity;
      return rank(a.id) - rank(b.id);
    });
    for (const region of regions) {
      let first = true;
      for (const id of region.conceptIds) {
        const item = byId.get(id);
        if (!item) continue;
        rows.push({ item, heading: first ? region.title : undefined });
        byId.delete(id);
        first = false;
      }
    }
  }
  for (const item of byId.values()) rows.push({ item });
  return rows;
}
