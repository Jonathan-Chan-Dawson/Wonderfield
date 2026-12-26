import minimax from '../shared/minimax.json' with { type: 'json' };
import topics from '../shared/topics.json' with { type: 'json' };
import test from 'node:test';
import assert from 'node:assert/strict';
import sample from '../shared/python.json' with { type: 'json' };
import bonus from '../shared/bonus.json' with { type: 'json' };
import {
  payload,
  planPath,
  evaluateMoves,
  activity,
  create,
  expand,
  rate,
  score,
  blank,
  library,
  request,
} from '../src/worlds/model.ts';

test('prompt, generation, expansion and storage round trip', () => {
  const w = create(
    payload.parse(sample),
    request.parse({ prompt: 'Python' }).prompt,
  );
  const next = expand(w, activity.parse(bonus));
  assert.equal(next.data.modules.length, 6);
  assert.deepEqual(expand(next, activity.parse(bonus)), next);
  next.positions.intro.x = 123;
  next.progress.words = rate(blank(), 0, true, 5);
  next.progress.types = { ...blank(), answers: [1] };
  assert.deepEqual(library.parse(JSON.parse(JSON.stringify([next]))), [next]);
  assert.equal(library.safeParse([{}]).success, false);
});
test('reviewing a known card reverses completion', () => {
  const known = rate(blank(), 0, true, 1);
  assert.ok(known.done);
  assert.equal(rate(known, 0, false, 1).done, false);
});
test('quiz uses a zero-based answer index', () => {
  const quiz = payload.parse(sample).modules[3];
  assert.equal(score(quiz.config, { ...blank(), answers: [1, 0] }), 2);
  assert.equal(score(quiz.config, { ...blank(), answers: [0, 0] }), 1);
});
test('reject invalid references, duplicate keys, unknown types and malformed configurations', () => {
  for (const change of [
    (w) => (w.connections[0].source = 'absent'),
    (w) => (w.modules[0].key = 'words'),
    (w) => (w.modules[0].type = 'script'),
    (w) => (w.modules[3].config.questions[0].answer = 88),
  ]) {
    const copy = structuredClone(sample);
    change(copy);
    assert.equal(payload.safeParse(copy).success, false);
  }
  assert.equal(request.safeParse({ prompt: ' ' }).success, false);
});

test('quick paths contain only connected, supported activities', () => {
  for (const topic of topics) {
    const full = payload.parse({ python: sample, minimax }[topic.id]);
    assert.equal(full.modules.length, 5);
    const short = planPath(full, topic.quick);
    assert.deepEqual(
      short.modules.map((m) => m.key),
      topic.quick,
    );
    assert.equal(short.connections.length, 2);
    const w = create(short, topic.prompt);
    const deck = activity.parse({
      key: 'deck',
      type: 'flashcards',
      title: 'Notes',
      config: { cards: [{ front: 'Test', back: 'Answer' }] },
    });
    const next = expand(w, deck, topic.quick[0]);
    assert.equal(next.data.connections.at(-1).source, topic.quick[0]);
    assert.equal(library.parse([next])[0].data.modules.length, 4);
  }
});

test('minimax computes both guarantees, handles ties and rejects invalid scores', () => {
  assert.deepEqual(evaluateMoves([8, 2, 4, 6]), { left: 2, right: 4, best: 4 });
  assert.deepEqual(evaluateMoves([-2, 3, 4, -2]), {
    left: -2,
    right: -2,
    best: -2,
  });
  for (const scores of [[1], [0, 0, 0, 10], [1.5, 2, 3, 4]]) {
    assert.equal(
      activity.safeParse({ ...minimax.modules[3], config: { scores } }).success,
      false,
    );
  }
});

test('portrait slots leave room for cards, expansion and completed attempts', () => {
  const w = create(payload.parse(minimax), 'minimax');
  w.earned = {root: 123};
  const next = expand(w, activity.parse(bonus));
  const points = Object.values(next.positions);
  for (const [i,a] of points.entries()) {
    for (const b of points.slice(i+1)) {
      assert.ok(Math.abs(a.x-b.x)>=186 || Math.abs(a.y-b.y)>=108);
    }
  }
  assert.equal(library.parse([next])[0].earned.root,123);
});
