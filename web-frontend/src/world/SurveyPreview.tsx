import { useState } from 'react';
import Study from '../study/Study';
import type { Expedition, ExpeditionModule } from '../services/expedition';
import type { World } from '../types';
import { frontierGate } from '../map/generation/chart';
import { applyPatch, type Patch } from './patch';

// A single ambiguous word is a reason to offer two actions, never permission
// to redecorate an existing region. A specific question remains untouched.
export function isSummerDraft(text: string) {
  return /^summer[.!?]?$/i.test(text.trim());
}

export function matchesActivity(addition: Expedition, wanted: ExpeditionModule['type']) {
  return !!addition.plan && addition.modules.length === 1 && addition.modules[0].type === wanted;
}

/** Re-check the actual landing before rendering or keeping the proposal.
 * A stale revision, collision or missing gate cannot become a different stop. */
export function surveyPreview(world: World, proposal: Patch, anchored: boolean) {
  const preview = applyPatch(world, proposal);
  if (preview === world) return;
  if (!anchored || proposal.change.kind !== 'expand') return preview;
  const gate = frontierGate(world.chart!, proposal.anchorId);
  const arrival = preview.chart?.plots.find((p) => p.id === proposal.requestId);
  if (gate && arrival?.q === gate.q && arrival.r === gate.r) return preview;
}

export default function SurveyPreview({ activity }: { activity: Expedition }) {
  const [finished, finish] = useState(false);
  const module = activity.modules[0];
  return (
    <details className="lw-try">
      <summary>Try the activity</summary>
      <p>Preview only. Practice here leaves your saved work and scores unchanged.</p>
      {finished ? (
        <p role="status">
          End of preview. Keep the activity to study it later.{' '}
          <button className="verse-action" onClick={() => finish(false)}>
            Try again
          </button>
        </p>
      ) : (
        <Study
          module={module}
          modules={activity.modules}
          plan={activity.plan}
          done={false}
          onDone={() => finish(true)}
        />
      )}
    </details>
  );
}
