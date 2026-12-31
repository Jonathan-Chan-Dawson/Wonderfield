import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import fixture from './tides.json' with { type: 'json' };

test('Beacon preview on a reviewed lesson survives Keep and reload with one request and one completion', async t => {
  const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' },
    server: { middlewareMode: true, hmr: false, ws: false } });
  t.after(() => server.close());
  const { reviewed } = await server.ssrLoadModule('/src/services/reviewed.ts');
  const { requestExpeditionResult, parseExpedition } = await server.ssrLoadModule('/src/services/expedition.ts');
  const { makeWorld, completeStudyModule, editStop } = await server.ssrLoadModule('/src/study/studyWorld.ts');
  const { applyPatch, revision } = await server.ssrLoadModule('/src/world/patch.ts');
  const { loadWorlds, saveWorlds } = await server.ssrLoadModule('/src/utils/storage.ts');
  const { default: Study } = await server.ssrLoadModule('/src/study/Study.tsx');
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const memory = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value),
  } });
  t.after(() => {
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
    else delete globalThis.localStorage;
  });

  const starter = makeWorld(reviewed('space', 'quick'), 'Space');
  const anchor = starter.modules[0];
  const world = editStop(completeStudyModule(starter, anchor.id), anchor.id, anchor.title, 'Private observation');
  assert.equal(saveWorlds([world], loadWorlds()).error, null);
  const baseline = loadWorlds();
  const question = 'Why does the Moon return later each day?';
  const focus = { anchorId: anchor.id, topic: world.title, title: anchor.title, intent: 'expand',
    activity: 'overview', revision: revision(world), requestId: 'b-lunar-day' };
  const post = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url.pathname, '/api/v1/worlds/generate');
    assert.equal(init.method, 'POST');
    assert.deepEqual(JSON.parse(init.body), { prompt: question, path: 'quick', wonderverse: true, focus });
    return Response.json(fixture, { headers: { 'X-Wonderfield-Source': 'provider' } });
  });
  const preview = await requestExpeditionResult(question, 'quick', undefined, undefined, { wonderverse: true, focus });
  assert.equal(preview.origin, 'provider');
  const render = module => renderToStaticMarkup(createElement(Study, { module, done: false, onDone: assert.fail }));
  const html = render(preview.expedition.modules[0]);
  assert.match(html, /Test your recall/);
  assert.ok(html.includes(fixture.modules[0].config.sections[0].example));
  assert.equal(loadWorlds().raw, baseline.raw);

  const patch = { requestId: focus.requestId, baseRevision: focus.revision, anchorId: anchor.id, worldId: world.id,
    change: { kind: 'expand', addition: preview.expedition, question } };
  const kept = applyPatch(world, patch);
  assert.equal(applyPatch(kept, patch), kept);
  assert.equal(saveWorlds([kept], baseline).error, null);
  const [saved] = loadWorlds().worlds;
  assert.equal(saved.expedition.origin, 'reviewed');
  assert.deepEqual(saved.modules.slice(0, -1), baseline.worlds[0].modules);
  assert.deepEqual(saved.history, baseline.worlds[0].history);
  const discoveries = saved.modules.filter(m => m.discovery);
  assert.equal(discoveries.length, 1);
  const [entry] = discoveries;
  assert.equal(entry.id, focus.requestId);
  assert.equal(entry.discovery, question);
  assert.equal(entry.studyNote, undefined);
  assert.equal(entry.mastery, undefined);
  assert.equal(entry.completed, false);
  const restored = parseExpedition(saved.expedition.expedition);
  const activity = restored.modules.find(m => m.key === entry.id);
  assert.deepEqual(activity, { ...fixture.modules[0], key: entry.id });
  assert.equal(render(activity), html);
  assert.ok(restored.plan.landmarks.some(l => l.activityId === entry.id));
  const finished = completeStudyModule(saved, entry.id);
  assert.equal(completeStudyModule(finished, entry.id), finished);
  assert.equal(finished.history.filter(event => event.moduleId === entry.id && event.xp === 10).length, 1);
  assert.equal(post.mock.callCount(), 1);
});
