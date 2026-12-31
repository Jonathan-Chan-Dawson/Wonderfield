import type { World } from '../types';
import { parseExpedition, type ExpeditionModule } from '../services/expedition';

/** Change one activity only. Preserve the original completion and first attempt,
 * and reject an outdated editor after another change to the same activity. */
export function refineActivity(world: World, before: ExpeditionModule, draft: ExpeditionModule, edited = true, regenerated?: boolean) {
  const result = world.expedition;
  if (!result || before.key !== draft.key || before.type !== draft.type || before.title !== draft.title) return world;
  const e = result.expedition;
  const current = e.modules.find(m => m.key === draft.key);
  if (JSON.stringify(current) !== JSON.stringify(before)) return world;
  const expedition = parseExpedition({...e,
    ...(e.plan && {plan:{...e.plan, revision:e.plan.revision+1}}),
    modules:e.modules.map(m => m.key === draft.key ? draft : m),
  });
  return {...world, undo:undefined, expedition:{...result, expedition},
    modules:world.modules.map(m => m.id === draft.key ? {...m, edited, regenerated:regenerated ?? m.regenerated} : m)};
}
