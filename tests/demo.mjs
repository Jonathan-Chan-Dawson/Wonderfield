import test from 'node:test';
import assert from 'node:assert/strict';
import sample from '../shared/python.json' with { type: 'json' };
import bonus from '../shared/bonus.json' with { type: 'json' };
import {
  payload,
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
