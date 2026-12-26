/** Portable data only. Keep wire validation paired with backend/contracts.py. */
import { z } from 'zod';
const text = z.string().trim().min(1).max(600),
  title = text.max(80),
  key = z.string().regex(/^[a-z][a-z0-9-]{0,39}$/);
export const overview = z.strictObject({
  introduction: text,
  sections: z
    .array(z.strictObject({ heading: text, body: text, example: text }))
    .min(1)
    .max(12),
});
export const flashcards = z.strictObject({
  cards: z
    .array(
      z.strictObject({ front: text, back: text, explanation: text.nullish() }),
    )
    .min(1)
    .max(30),
});
export const quiz = z.strictObject({
  questions: z
    .array(
      z
        .strictObject({
          prompt: text,
          options: z.array(text).min(2).max(6),
          answer: z.number().int().nonnegative(),
          explanation: text,
        })
        .refine(
          (q) =>
            q.answer < q.options.length &&
            new Set(q.options).size === q.options.length,
        ),
    )
    .min(1)
    .max(20),
});
// A simulator gets numbers only. Its behavior and grading always stay in app code.
export const minimax = z.strictObject({
  scores: z.array(z.int().min(-9).max(9)).length(4),
});
/** Each pair belongs to one MIN node. A tie makes both moves optimal. */
export function evaluateMoves(scores: number[]) {
  const left = Math.min(scores[0], scores[1]),
    right = Math.min(scores[2], scores[3]);
  return { left, right, best: Math.max(left, right) };
}
export const activity = z.discriminatedUnion('type', [
  z.strictObject({ key, title, type: z.literal('minimax'), config: minimax }),
  z.strictObject({ key, title, type: z.literal('overview'), config: overview }),
  z.strictObject({
    key,
    title,
    type: z.literal('flashcards'),
    config: flashcards,
  }),
  z.strictObject({ key, title, type: z.literal('quiz'), config: quiz }),
]);
const edge = z.strictObject({
  source: key,
  target: key,
  relationship: z.enum(['related', 'practice', 'prerequisite']),
});
export const payload = z
  .strictObject({
    title,
    description: text,
    objective: text,
    difficulty: z.literal('beginner'),
    modules: z.array(activity).min(1).max(20),
    connections: z.array(edge).max(60),
  })
  .refine((w) => {
    const keys = new Set(w.modules.map((m) => m.key));
    return (
      keys.size === w.modules.length &&
      w.connections.every(
        (e) =>
          e.source !== e.target && keys.has(e.source) && keys.has(e.target),
      )
    );
  });
export type Activity = z.infer<typeof activity>;
export type Payload = z.infer<typeof payload>;
export const request = z.strictObject({
  prompt: text,
  path: z.enum(['full', 'quick']).default('full'),
});
const point = z.object({ x: z.number(), y: z.number() });
const progress = z.object({
  done: z.boolean(),
  index: z.int().nonnegative(),
  known: z.array(z.int()),
  answers: z.array(z.int()),
});
export type Progress = z.infer<typeof progress>;
export const blank = (): Progress => ({
  done: false,
  index: 0,
  known: [],
  answers: [],
});
export const saved = z
  .object({
    id: z.string().regex(/^w[a-z0-9]+$/),
    prompt: text,
    data: payload,
    created: z.number(),
    updated: z.number(),
    positions: z.record(key, point),
    progress: z.record(key, progress),
    // Client-only completion dates survive quiz retries. Older saves omit this field.
    earned: z.record(key, z.number()).optional(),
    camera: point.extend({ zoom: z.number().positive() }).optional(),
  })
  .refine((w) =>
    w.data.modules.every((m) => {
      const p = w.progress[m.key];
      if (!p || !w.positions[m.key]) return false;
      if (m.type === 'flashcards')
        return (
          p.index < m.config.cards.length &&
          p.known.every((i) => i >= 0 && i < m.config.cards.length)
        );
      if (m.type === 'quiz')
        return (
          p.index < m.config.questions.length &&
          p.answers.every(
            (a, i) =>
              a >= 0 && a < (m.config.questions[i]?.options.length ?? 0),
          ) &&
          [p.index, p.index + 1].includes(p.answers.length)
        );
      return true;
    }),
  );
export type World = z.infer<typeof saved>;
export const library = z.array(saved).max(200);
/** Reconnect the short path in catalog order. Never keep edges to hidden nodes. */
export function planPath(data: Payload, keys: string[]): Payload {
  return payload.parse({
    ...data,
    modules: keys.map((k) => data.modules.find((m) => m.key === k)),
    connections: keys.slice(1).map((target, i) => ({
      source: keys[i],
      target,
      relationship: 'practice',
    })),
  });
}
export function create(data: Payload, prompt: string): World {
  const now = Date.now();
  // Keys are namespaced by the world ID. Layout is independent of provider content.
  return saved.parse({
    id: 'w' + now.toString(36) + Math.random().toString(36).slice(2, 8),
    created: now,
    updated: now,
    prompt,
    data,
    positions: Object.fromEntries(
      data.modules.map(({ key }, i) => {
        const pair = data.modules.length > 3 && (i === 1 || i === 2);
        const x = pair ? (i === 1 ? -103 : 103) : 0;
        const y = (data.modules.length > 3 && i >= 2 ? i - 1 : i) * 154;
        return [key, { x, y }];
      }),
    ),
    progress: Object.fromEntries(data.modules.map((m) => [m.key, blank()])),
  });
}
export function rate(
  p: Progress,
  index: number,
  known: boolean,
  count: number,
) {
  const next = p.known.filter((i) => i !== index);
  if (known) next.push(index);
  return {
    ...p,
    known: next,
    done: next.length === count,
    index: (index + 1) % count,
  };
}
export function score(config: z.infer<typeof quiz>, p: Progress) {
  return p.answers.filter((a, i) => config.questions[i].answer === a).length;
}
/** Expansion preserves the original graph and all existing progress. */
export function expand(
  w: World,
  bonus: Activity,
  source = w.data.modules[w.data.modules.length - 1].key,
): World {
  if (w.data.modules.some((m) => m.key === bonus.key)) return w;
  // Sweep down until a full card fits, including space around the topic.
  const x = 0;
  let y = Math.max(...Object.values(w.positions).map((p) => p.y)) + 154;
  while (
    Object.values(w.positions).some(
      (p) => Math.abs(p.x - x) < 202 && Math.abs(p.y - y) < 105,
    )
  )
    y += 160;
  // Refit the expanded map. Omit the optional key so JSON reloads are identical.
  const expanded = { ...w };
  delete expanded.camera;
  return saved.parse({
    ...expanded,
    data: {
      ...w.data,
      modules: [...w.data.modules, bonus],
      connections: [
        ...w.data.connections,
        { source, target: bonus.key, relationship: 'related' },
      ],
    },
    positions: { ...w.positions, [bonus.key]: { x, y } },
    progress: { ...w.progress, [bonus.key]: blank() },
  });
}
