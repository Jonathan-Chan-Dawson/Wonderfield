import { useStore } from '@xyflow/react';
import { Sprout } from 'lucide-react';
import { useMemo } from 'react';
import type { World } from '../../types';
import type { Draft } from '../render/Beacon';
import { seedSite, suggestion } from '../../world/seeds';

/** One invitation per world. Recompute only when a stop changes, never on pan. */
export function WildSeed({ world, change }: { world: World; change: (draft: Draft) => void }) {
  const zoom = useStore(s => s.transform[2]);
  const seed = useMemo(() => {
    if (world.modules.length >= 20 || world.modules.some(m => m.discovery)) return;
    const anchor = world.modules.find(m => !m.completed && m.kind !== 'root') ?? world.modules[0];
    if (!anchor) return;
    const item = suggestion(world, anchor.id);
    const point = seedSite(world, anchor.id);
    if (point && item) return { point, question: item.question, anchorId: anchor.id };
  }, [world]);
  if (!seed || zoom < .4) return null;
  return <button type="button" className="wild-seed nopan nodrag" title={seed.question}
    aria-label={'Wonderseed · ' + seed.question}
    style={{ left: seed.point.x, top: seed.point.y, transform: 'translate(-50%, -50%) scale(' + 1/zoom + ')' }}
    onClick={() => change({ ...seed, step: 'ask' })}>
    <Sprout aria-hidden size={25} />
  </button>;
}
