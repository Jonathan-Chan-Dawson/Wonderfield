import type { Point, World } from '../types';
import type { Expedition } from '../services/expedition';
import { project } from '../map/generation/chart';
import { volcanicSite } from '../map/generation/rift';
import { suggestIntent, volcanoLesson } from './volcano';

export type VolcanicChange = { kind: 'volcano'; point: Point; question: string; lesson: boolean };
export function landing(w: World, point: Point) {
  if (
    !w.chart ||
    !Number.isFinite(point?.x) ||
    !Number.isFinite(point?.y) ||
    Math.max(Math.abs(point.x), Math.abs(point.y)) > 1000000
  )
    return;
  return volcanicSite(
    w.chart,
    point,
    w.modules.flatMap((m) => (m.beacon && !m.area ? [m.beacon] : [])),
  );
}
export function ventPoint(site: Point) {
  return { x: site.x, y: site.y };
}
export function lessonLimit(w: World) {
  if (w.modules.length >= 20 || (w.expedition?.expedition.connections.length ?? 60) >= 60)
    return 'This path is full. You can still add terrain.';
  if (w.modules.some((m) => m.title.toLowerCase() === volcanoLesson().title.toLowerCase()))
    return 'That lesson is already on this map.';
}
export function supported(w: World, c: VolcanicChange) {
  return (
    typeof c.question === 'string' &&
    [...c.question].length <= 600 &&
    suggestIntent(c.question).status === 'ready' &&
    typeof c.lesson === 'boolean' &&
    (!c.lesson || !lessonLimit(w))
  );
}

// Wrap trusted local content in the same single-activity contract as Expand.
// This never sends the question, coordinates or source material to a provider.
export function localAddition(w: World, c: VolcanicChange, cell: Parameters<typeof project>[0]) {
  const lesson = volcanoLesson(),
    id = lesson.key;
  const objective = 'Explain how repeated lava flows build new land.';
  const addition: Expedition = {
    title: lesson.title,
    description: objective,
    objective,
    difficulty: 'beginner',
    modules: [lesson],
    connections: [],
    plan: {
      id: 'w-rift',
      schemaVersion: 1,
      generatorVersion: 1,
      seed: w.chart!.seed,
      revision: 0,
      originalGoal: objective,
      level: 'beginner',
      timeBudget: 3,
      scenario: 'restoration',
      links: [],
      regions: [
        {
          id,
          title: 'Volcanic Rift',
          guidingQuestion: 'How does lava build land?',
          biome: 'volcano',
          material: 'copper',
          conceptIds: [id],
        },
      ],
      landmarks: [
        {
          id,
          regionId: id,
          activityId: id,
          conceptId: id,
          assetKey: 'gate',
          title: lesson.title,
          minutes: 3,
        },
      ],
    },
  };
  return { kind: 'expand' as const, question: c.question, beacon: ventPoint(project(cell)), addition };
}
