// Mock generation system. Everything here runs locally, with a short delay to
// feel like a real request. See services/ai.ts for how to swap in a backend.
import { TOPICS } from '../data/topics';
import type { LearningModule, ModuleKind, Point, Term, World, WorldEdge } from '../types';
import { uid } from '../utils/format';

export const REGION_COLORS = ['#C7F36B', '#FF795D', '#F2C66D', '#A8B9A0', '#7FD6C2', '#FF9E80'];
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const buildObjectives = (title: string, terms: Term[]): string[] => [
  `Explain ${title.toLowerCase()} in your own words`,
  ...terms.slice(0, 2).map((t) => `Recognise and use the term “${t.term}”`),
  `Apply ${title.toLowerCase()} to a small example`,
];

export const genericTerms = (title: string): Term[] => [
  { term: `${title} basics`, definition: `The starting ideas you need before going deeper into ${title}` },
  { term: `${title} in practice`, definition: `Using ${title} to solve a small, real problem` },
  { term: `${title} pitfall`, definition: `A common mistake learners make when working with ${title}` },
];

export function makeModule(p: {
  title: string; description: string; kind: ModuleKind; region: string; color: string;
  position: Point; minutes?: number; terms?: Term[];
}): LearningModule {
  const terms = p.terms ?? genericTerms(p.title);
  return {
    id: uid('m'), title: p.title, description: p.description, kind: p.kind, region: p.region,
    color: p.color, position: p.position, minutes: p.minutes ?? 12, terms,
    objectives: buildObjectives(p.title, terms), completed: p.kind === 'root',
  };
}

const polar = (angle: number, r: number): Point => ({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
const toTitle = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

function subjectFrom(prompt: string) {
  const s = prompt
    .replace(/[.?!]+$/g, '')
    .replace(/\b(teach me|help me|i want to|please|learn|understand|explore|study|how|about|from beginner to advanced|for beginners)\b/gi, ' ')
    .replace(/\s+/g, ' ').trim();
  return toTitle(s || prompt.trim());
}

function genericSeed(subject: string) {
  const g = (title: string, description: string, minutes = 12): [string, string, number, [string, string][]] => [
    title, description, minutes, genericTerms(title).map((t) => [t.term, t.definition]),
  ];
  return [
    { title: 'Foundations', description: `Orient yourself in ${subject}.`, lessons: [g(`What Is ${subject}?`, 'The big picture and why it matters.'), g('Key Vocabulary', 'The words you will see everywhere.', 10), g('Why It Matters', 'Where this knowledge shows up in real life.', 8)] },
    { title: 'Core Ideas', description: 'The principles everything else builds on.', lessons: [g('Core Principles', 'The handful of ideas that explain most things.', 15), g('Common Methods', 'How practitioners usually work.', 15), g('Tools and Resources', 'What to use and where to learn more.', 10)] },
    { title: 'Going Deeper', description: 'Move from knowing to doing.', lessons: [g('Worked Examples', 'Walk through a problem step by step.', 15), g('Common Mistakes', 'Avoid the traps beginners fall into.', 12)] },
    { title: 'Projects and Practice', description: 'Make something with what you know.', kind: 'project' as const, lessons: [g('Capstone Idea', `Plan a small ${subject} project.`, 30), g('Share and Reflect', 'Explain what you built and what you learned.', 20)] },
  ];
}

export async function generateWorld(prompt: string): Promise<World> {
  await delay(2400);
  const topic = TOPICS.find((t) => t.match.test(prompt));
  const title = topic ? topic.title : subjectFrom(prompt);
  const seeds = topic ? topic.regions : genericSeed(title);
  const modules: LearningModule[] = [];
  const edges: WorldEdge[] = [];
  const link = (s: string, t: string) => edges.push({ id: uid('e'), source: s, target: t });

  const root = makeModule({ title, description: `Your learning world for ${title}. Pick a region to begin exploring.`, kind: 'root', region: title, color: REGION_COLORS[0], position: { x: 0, y: 0 }, minutes: 0 });
  modules.push(root);

  seeds.forEach((r, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / seeds.length;
    const color = REGION_COLORS[i % REGION_COLORS.length];
    const regionTerms: Term[] = r.lessons.slice(0, 3).map((l) => ({ term: l[3][0][0], definition: l[3][0][1] }));
    const region = makeModule({ title: r.title, description: r.description, kind: 'region', region: r.title, color, position: polar(angle, 320), minutes: 8, terms: regionTerms });
    modules.push(region);
    link(root.id, region.id);
    let prev = region;
    r.lessons.forEach((l, j) => {
      const spread = (j - (r.lessons.length - 1) / 2) * 0.34;
      const lesson = makeModule({
        title: l[0], description: l[1], minutes: l[2], kind: r.kind === 'project' ? 'project' : 'lesson',
        region: r.title, color, position: polar(angle + spread, 560 + (j % 2) * 70),
        terms: l[3].map(([term, definition]) => ({ term, definition })),
      });
      modules.push(lesson);
      link(prev.id, lesson.id);
      prev = lesson;
    });
  });

  const now = new Date().toISOString();
  return {
    id: uid('w'), title, prompt, createdAt: now, lastOpenedAt: now, modules, edges,
    history: [{ id: uid('h'), moduleId: root.id, moduleTitle: title, type: 'created', detail: `World generated from “${prompt}”`, at: now, xp: 10 }],
  };
}

/** Where to put new children: fan outwards from the parent, nudging away from occupied spots. */
export function placeNear(parent: LearningModule, existing: number, count: number, taken: Point[] = []): Point[] {
  const base = Math.hypot(parent.position.x, parent.position.y) < 1
    ? Math.random() * Math.PI * 2 : Math.atan2(parent.position.y, parent.position.x);
  const baseR = parent.kind === 'root' ? 480 : Math.hypot(parent.position.x, parent.position.y) + 200;
  const used = [...taken];
  return Array.from({ length: count }, (_, i) => {
    const want = base + (i - (count - 1) / 2) * 0.5;
    let best = polar(want, baseR);
    for (let k = 0; k < 60; k++) {
      const a = want + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.16;
      const cand = polar(a, baseR + Math.floor(k / 8) * 70);
      if (used.every((u) => Math.hypot(u.x - cand.x, u.y - cand.y) >= 190)) { best = cand; break; }
    }
    used.push(best);
    return best;
  });
}

export async function expandTopic(world: World, parent: LearningModule) {
  await delay(900);
  const existing = world.edges.filter((e) => e.source === parent.id).length;
  const isRoot = parent.kind === 'root';
  const names = isRoot
    ? ['Beyond the Basics', 'Real-World Uses', 'Advanced Practice']
    : [`${parent.title}: Deeper Dive`, `${parent.title}: Common Mistakes`, `${parent.title}: Real-World Uses`];
  const color = isRoot ? REGION_COLORS[(world.modules.length + 1) % REGION_COLORS.length] : parent.color;
  const positions = placeNear(parent, existing, names.length, world.modules.map((m) => m.position));
  const modules = names.map((title, i) => makeModule({
    title, kind: isRoot ? 'region' : 'lesson', region: isRoot ? title : parent.region, color: isRoot ? REGION_COLORS[(world.modules.length + i) % REGION_COLORS.length] : color,
    description: `Extend your understanding of ${parent.title} with focused, practical material.`, position: positions[i],
  }));
  const edges = modules.map((m) => ({ id: uid('e'), source: parent.id, target: m.id }));
  return { modules, edges };
}

export async function regenerateModule(module: LearningModule, instruction: string) {
  await delay(800);
  const focus = instruction.trim() || 'the essentials';
  const terms = [...module.terms.slice(0, 3)];
  if (instruction.trim()) terms.push({ term: `Focus: ${focus}`, definition: `The angle this module now takes on ${module.title}` });
  return {
    description: `A fresh take on ${module.title}, focused on ${focus}. Move from the core idea to a hands-on example you can try straight away.`,
    objectives: [...buildObjectives(module.title, terms).slice(0, 3), `Connect ${module.title.toLowerCase()} to: ${focus}`],
    terms,
  };
}
