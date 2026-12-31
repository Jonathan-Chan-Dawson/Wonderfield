import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';
import data from './beaconSuggestions.json' with { type: 'json' };

const vite = await createServer({
  configFile: false, optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false },
});
test.after(() => vite.close());
const { requestBeaconSuggestions: request, beaconLessonFocus } = await vite.ssrLoadModule('/src/services/beaconSuggestions.ts');
const { temporaryPermission } = await vite.ssrLoadModule('/src/services/aiPermission.js');
const { makeWorld, completeStudyModule } = await vite.ssrLoadModule('/src/study/studyWorld.ts');
const { reviewed } = await vite.ssrLoadModule('/src/services/reviewed.ts');

function example() {
  const starter = reviewed('Discover the secrets of space.', 'quick');
  starter.expedition.title = 'Dinosaurs';
  starter.expedition.modules[0].title = 'Dinosaur fossils';
  starter.expedition.modules[1].title = 'The asteroid impact';
  const world = makeWorld(starter, 'private prompt');
  world.modules[0].studyNote = 'private notes';
  world.story = { private: 'private lore' };
  return world;
}
const signal = () => new AbortController().signal;
const response = (value, source = 'provider') => Response.json(value, { headers: { 'X-Wonderfield-Source': source } });

test('only two labels and completion evidence leave the current world, without mutation', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url.pathname, '/api/v1/beacons/suggestions');
    assert.equal(init.method, 'POST');
    assert.equal(init.credentials, 'omit');
    assert.equal(init.redirect, 'error');
    const body = JSON.parse(init.body);
    calls.push(body);
    return response(body.topic === 'Poetry' ? data.poetry : body.completed ? data.impact : data.intro);
  });
  let world = example();
  assert.equal(calls.length, 0);
  const first = await request(world, 'regular', signal());
  assert.equal(first[0].question, data.intro.investigate);
  world = completeStudyModule(world, world.modules[0].id, 90);
  world = completeStudyModule(world, world.modules[1].id, 70);
  world.history[0].detail = 'private raw answer';
  const before = structuredClone(world);
  const focus = beaconLessonFocus(world);
  assert.deepEqual(focus, { topic: 'Dinosaurs', title: 'The asteroid impact' });
  assert.equal(calls.length, 1);
  const next = await request(world, 'abandoned', signal());
  assert.deepEqual(next, Object.entries(data.impact).map(([kind, question]) => ({ kind, question })));
  assert.deepEqual(world, before);
  assert.deepEqual(calls, [
    { kind: 'regular', topic: 'Dinosaurs', title: 'Dinosaur fossils', completed: false },
    { kind: 'abandoned', ...focus, completed: true },
  ]);
  world.modules[1].edited = true;
  assert.equal(beaconLessonFocus(world).title, 'Dinosaur fossils');
  const other = example();
  other.expedition.expedition.title = 'Poetry';
  other.expedition.expedition.modules[0].title = 'The sonnet';
  assert.equal((await request(other, 'regular', signal()))[2].question, data.poetry.challenge);
  assert.equal(calls.length, 3);
});

test('disabled, revoked, pre-cancelled and late responses cannot deliver suggestions', async t => {
  t.after(() => temporaryPermission(undefined));
  const world = example();
  const controller = new AbortController();
  const network = t.mock.method(globalThis, 'fetch', async (_, init) => {
    controller.abort();
    assert.equal(init.signal.aborted, true);
    return response(data.intro);
  });
  temporaryPermission(false);
  await assert.rejects(request(world, 'regular', signal()), { code: 'disabled' });
  temporaryPermission(true);
  await assert.rejects(request(world, 'regular', AbortSignal.abort()), { name: 'AbortError' });
  assert.equal(network.mock.callCount(), 0);
  await assert.rejects(request(world, 'regular', controller.signal), { name: 'AbortError' });
  network.mock.mockImplementation(async () => {
    temporaryPermission(false);
    return response(data.intro);
  });
  await assert.rejects(request(world, 'regular', signal()), { code: 'disabled' });
  assert.equal(network.mock.callCount(), 2);
});

test('reject the entire set for untrusted, unrelated, unsafe, duplicate or malformed suggestions', async t => {
  const world = example();
  const replies = [
    response(data.intro, 'reviewed'), response(data.poetry), response({ ...data.intro, patch: {} }),
    response({ ...data.intro, challenge: data.intro.expand }), response({}), response(null),
    ...data.reject.map(challenge => response({ ...data.intro, challenge })),
  ];
  t.mock.method(globalThis, 'fetch', async () => replies.pop());
  const n = replies.length;
  for (let i = 0; i < n; i++) await assert.rejects(request(world, 'regular', signal()), { code: 'invalid' });
  assert.equal(replies.length, 0);
});
