import { readOrders } from '../map/generation/front';
import type { World } from '../types';
import { safeBasin } from '../map/generation/village';
import { parseVillageState } from './living/state';
import type { VillageState } from './interaction';
import { revision } from './patch';

// Only accept a panel update against its original settlement and map revision.
// Structural undo restores geography, while these local observations survive.
export function saveVillage(current: World, settlementId: string, base: number, next: VillageState): World {
  if (!current.chart || safeBasin(current.chart)?.id !== settlementId || base !== revision(current))
    return current;
  const saved = current.villages?.[settlementId];
  if ((saved && saved.version !== 1) || next.version !== 1) return current;
  const state = parseVillageState(next);
  // Older panel clients omit the optional orders when recording observations.
  const front = readOrders(next.front) ?? readOrders(saved?.front);
  if (front) state.front = front;
  return { ...current, villages: { ...current.villages, [settlementId]: state } };
}
