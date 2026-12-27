import { TOPICS } from './topics';
import { payload, planPath } from '@/worlds/model';
// Adapt Vite's lesson tuples into registered activities. Only local topics use this adapter.
export function discovery(prompt: string, path: 'quick' | 'full') {
  const seed = TOPICS.find((t) => t.match.test(prompt));
  if (!seed) return null;
  const lessons = seed.regions.flatMap((r) => r.lessons);
  const cards = lessons
    .flatMap((l) => l[3])
    .map(([front, back]) => ({ front, back }))
    .slice(0, 12);
  const modules = [0, 1, 2].map((i) => {
    const region = seed.regions[i];
    return {
      key: 'region-' + i,
      title: region.title,
      type: 'overview',
      config: {
        introduction: region.description,
        sections: region.lessons.map(([heading, body, , terms]) => ({
          heading,
          body,
          example: terms.map((pair) => pair.join(' — ')).join('\n'),
        })),
      },
    };
  });
  const questions = cards.slice(0, 6).map(({ front, back }, i) => {
    const answer = (i + 1) % 3;
    const options = Array.from(
      { length: 3 },
      (_, j) => cards[(i + j - answer + cards.length) % cards.length].back,
    );
    return {
      prompt: 'What is ' + front + '?',
      answer,
      options,
      explanation: front + ' — ' + back,
    };
  });
  const data = payload.parse({
    title: seed.title,
    difficulty: 'beginner',
    description: seed.regions[0].description,
    objective: 'Explore ' + seed.title + ' and test your recall.',
    modules: [
      ...modules,
      {
        key: 'cards',
        type: 'flashcards',
        title: 'Key concepts',
        config: { cards },
      },
      {
        key: 'exam',
        type: 'quiz',
        title: 'Final challenge',
        config: { questions },
      },
    ],
    connections: [
      ['region-0', 'region-1'],
      ['region-0', 'region-2'],
      ['region-1', 'cards'],
      ['region-2', 'cards'],
      ['cards', 'exam'],
    ].map(([source, target]) => ({ source, target, relationship: 'practice' })),
  });
  return path === 'quick'
    ? planPath(data, ['region-0', 'cards', 'exam'])
    : data;
}
