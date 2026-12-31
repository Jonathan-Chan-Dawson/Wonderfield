import type { World } from '../types';

type Mission = {
  metric: 'completed' | 'quizzes' | 'planted'; target: number; region?: string; reward: string; label: string;
};

export const intensities = ['Off','Subtle','Standard','Chaos'] as const;
export type Intensity = typeof intensities[number];
export function restoration(world: World, intensity: Intensity, start: string[] | undefined) {
  const required = world.modules.filter(m => m.kind !== 'root' && !m.practiceOf && !m.discovery);
  const remaining = required.filter(m => !start?.includes(m.id));
  const target = Math.min(remaining.length, intensity === 'Chaos' ? 5 : 3);
  const count = Math.min(target, new Set(remaining.filter(m => m.completed).map(m => m.id)).size);
  const enabled = !world.story?.off && (intensity === 'Standard' || intensity === 'Chaos');
  return { target, count, active: !!start && enabled && count < target,
    restored: enabled && !!start && target > 0 && count === target };
}

// Rewards are projections of saved, distinct activities. Opening a world,
// retrying a question or toggling missions cannot duplicate a reward.
export function milestones(world: World) {
  const e = world.expedition?.expedition;
  const original = world.modules.filter(m => m.kind !== 'root' && !m.discovery && !m.practiceOf);
  const quizzes = new Set(e?.modules.filter(m => m.type === 'quiz').map(m => m.key));
  const quizCount = original.filter(m => quizzes.has(m.id)).length;
  // Only the saved first pass counts. Practice retries and XP cannot upgrade it.
  const evidence = (e?.plan?.regions ?? []).flatMap(r=>{
    const checks = original.filter(m=>quizzes.has(m.id) && r.conceptIds.includes(m.id));
    if (!checks.length) return [];
    return [{id:r.id,title:r.title, total:checks.length,
      passed:checks.filter(m=>m.completed && (m.mastery?.firstScore ?? 0) >= 80).length,
      independent:checks.filter(m=>m.completed && m.mastery?.independent && m.mastery.firstScore === 100).length}];
  });
  const goals: Mission[] = [];
  if (original.length) goals.push({ metric: 'completed', target: Math.min(3,original.length),
    label: 'Finish activities', reward: 'Light the landmarks' });
  if (quizCount) goals.push({ metric: 'quizzes', target: Math.min(3,quizCount), label: 'Finish quizzes',
    reward: 'Awaken the guardian at Overview' });
  const planted = world.modules.filter(m => m.discovery && m.beacon);
  if (planted.length || (world.chart && world.modules.length < 20 && (e?.connections.length ?? 60) < 60))
    goals.push({ metric: 'planted', target: 1, label: 'Plant a Wonderseed', reward: 'Grow a golden sprout at home' });
  const missions = goals.map(goal => {
    const eligible = goal.metric === 'planted' ? planted : original.filter(m => m.completed &&
      (!goal.region || m.region === goal.region) && (goal.metric !== 'quizzes' || quizzes.has(m.id)));
    const count = Math.min(goal.target, new Set(eligible.map(m => m.id)).size);
    return {...goal, count, earned: count === goal.target};
  });
  const target = Math.min(original.length, 5);
  const fragments = Math.min(target, new Set(original.filter(m => m.completed).map(m => m.id)).size);
  return { missions, fragments, target, awake: target > 0 && fragments === target, evidence };
}
