// Run from web-frontend with node --test src/world/volcano.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { suggestIntent, volcanoExample, volcanoLesson } from './volcano.ts';

test('Wonder Beacon suggests just the requested scope, including after a refinement', () => {
  for (const prompt of [
    volcanoExample, 'Please add a volcanic shelf with a short lesson.',
    'Could you extend this coast with lava and add a branch about volcanoes?',
    'Grow volcanic land here and teach me how lava builds land.',
    '  CREATE a small volcanic extension,   plus a learning branch! ',
  ]) assert.deepEqual(suggestIntent(prompt), { status: 'ready', scope: 'both' }, prompt);

  for (const prompt of [
    'Grow a volcanic extension here.', 'Add a small volcano at the Wonder Beacon.',
    'Extend my coast with volcanic rock, no lesson.', 'Create a volcanic ridge without a branch.',
  ]) assert.deepEqual(suggestIntent(prompt), { status: 'ready', scope: 'terrain' }, prompt);
});

test('a topic, a direct question or a partly supported request never suggests changing the map', () => {
  for (const prompt of ['', '  ', null, 'Volcano?', 'Lava', 'Volcanic terrain']) {
    const result = suggestIntent(prompt);
    assert.equal(result.status, 'clarify', prompt);
    assert.ok(result.reason && !('scope' in result));
  }
  for (const prompt of [
    'How does lava build new land?', 'Create a volcano lesson.', 'Add a volcano activity about eruptions.',
    'Do not build a volcanic ridge.', 'What if we add a volcano?', 'Remove my volcano.',
    'Add two volcanoes.', 'Add a volcano and erase this world.', 'Grow a volcanic shelf with a quiz.',
    'Grow a volcanic extension and add a lesson on Python.', 'Grow a volcanic ridge and add two lessons.',
    'Add a volcano with a lesson about volcanoes and change the coast.', 'Add a volcano' + ' '.repeat(600) + 'here',
  ]) {
    const result = suggestIntent(prompt);
    assert.equal(result.status, 'unsupported', prompt);
    assert.ok(result.reason && !('scope' in result));
  }
});

test('authored overview validates, renders and reopens under a saved stop ID on unrelated V4 paths', async t => {
  const server = await createServer({ root: fileURLToPath(new URL('../../', import.meta.url)), configFile: false, esbuild: { jsx: 'automatic' },
    server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true } });
  t.after(() => server.close());
  const load = path => server.ssrLoadModule('/src/' + path);
  const { parseExpedition } = await load('services/expedition.ts');
  const { reviewed } = await load('services/reviewed.ts');
  const { makeWorld, completeStudyModule, editStop } = await load('study/studyWorld.ts');
  const { planFor, revision, applyPatch, undoPatch } = await load('world/patch.ts');
  const { savedDiscoveries } = await load('dashboard/DiscoveryJournal.tsx');
  const { default: Study } = await load('study/Study.tsx');
  const { matchesActivity, surveyPreview } = await load('world/SurveyPreview.tsx');
  const { frontierGate } = await load('map/generation/chart.ts');
  t.mock.method(globalThis, 'fetch', () => assert.fail('The authored route must work offline'));

  const lesson = volcanoLesson();
  const render = module => renderToStaticMarkup(createElement(Study, { module, done: false, onDone: assert.fail }));
  const html = render(lesson);
  assert.match(html, /Test your recall/);
  assert.ok(html.includes(lesson.config.sections[0].example));
  const edited = volcanoLesson();
  edited.config.sections[0].example = 'A learner edit';
  assert.deepEqual(volcanoLesson(), lesson);

  for (const topic of ['space', 'python']) {
    const start = makeWorld(reviewed(topic, 'quick'), topic);
    const anchor = start.modules.find(m => frontierGate(start.chart, m.id));
    assert.ok(anchor, topic);
    const world = editStop(completeStudyModule(start, anchor.id), anchor.id, anchor.title, 'Private note');
    const before = JSON.stringify(world);
    // Use V4's plan builder and patch validator, with no parallel map or save store.
    const original = planFor(world);
    const addition = parseExpedition({
      title: lesson.title, objective: lesson.config.introduction, description: lesson.title,
      difficulty: 'beginner', modules: [lesson], connections: [],
      plan: { ...original, timeBudget: 3, links: [],
        regions: [{ ...original.regions[0], biome: 'volcano', conceptIds: [lesson.key] }],
        landmarks: [{ ...original.landmarks[0], id: lesson.key, activityId: lesson.key, conceptId: lesson.key,
          regionId: original.regions[0].id, title: lesson.title, minutes: 3 }] },
    });
    assert.ok(matchesActivity(addition, 'overview'));
    const requestId = 'b-test-' + topic;
    const patch = { requestId, worldId: world.id, anchorId: anchor.id, baseRevision: revision(world),
      change: { kind: 'expand', question: volcanoExample, addition } };
    const preview = surveyPreview(world, patch, true);
    assert.ok(preview);
    assert.equal(JSON.stringify(world), before);
    const saved = JSON.parse(JSON.stringify(applyPatch(world, patch)));
    assert.deepEqual(saved, JSON.parse(JSON.stringify(preview)));
    assert.equal(applyPatch(saved, patch), saved);
    const entry = savedDiscoveries([saved], 'volcanic');
    assert.equal(entry.length, 1);
    assert.ok(entry[0].to.endsWith('?stop=' + requestId));
    const reopened = parseExpedition(saved.expedition.expedition).modules.find(m => m.key === requestId);
    assert.equal(render(reopened), html);
    assert.equal(saved.modules.at(-1).studyNote, undefined);
    const restored = undoPatch(saved);
    assert.deepEqual(restored.chart, world.chart);
    assert.deepEqual(restored.history, JSON.parse(before).history);
    assert.deepEqual(savedDiscoveries([restored]), []);
    assert.equal(restored.modules.find(m => m.id === anchor.id).studyNote, 'Private note');
  }
});
