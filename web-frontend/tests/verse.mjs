import assert from 'node:assert/strict';
import test from 'node:test';
import fixture from './tides.json' with { type: 'json' };
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
});
test.after(() => server.close());
const { BIOME_KEYS, parseExpedition } = await server.ssrLoadModule('/src/services/expedition.ts');
test('shared wire fixture', () => assert.deepEqual(parseExpedition(fixture), fixture));
test('v1 plans accept all local biomes and default only unknown cosmetic strings', () => {
  const world = structuredClone(fixture);
  const region = world.plan.regions[0];
  assert.equal(new Set(BIOME_KEYS).size, 14);
  for (const biome of BIOME_KEYS) {
    region.biome = biome;
    assert.deepEqual(parseExpedition(world), world);
  }
  region.biome = region.material = world.plan.landmarks[0].assetKey = 'future';
  const { regions, landmarks } = parseExpedition(world).plan;
  assert.equal(regions[0].biome, 'meadow');
  assert.equal(regions[0].material, 'marble');
  assert.equal(landmarks[0].assetKey, 'hall');
  region.biome = { name: 'frost' };
  assert.throws(() => parseExpedition(world));
});
const { chart, key, project, neighbors, frontierGate } = await server.ssrLoadModule(
  '/src/map/generation/chart.ts',
);
const path = {
  ...fixture,
  modules: Array.from({ length: 5 }, (_, i) => ({ ...fixture.modules[0], key: 'm' + i })),
  connections: [1, 2, 3, 4].map((i) => ({
    source: 'm' + (i - 1),
    target: 'm' + i,
    relationship: 'practice',
  })),
};
test('twenty reproducible islands, separated labels, reachable roads and downhill crossings', () => {
  for (let i = 0; i < 20; i++) {
    const m = chart(path, i);
    assert.deepEqual(m, chart(path, i));
    const land = new Map(m.tiles.map((t) => [key(t), t]));
    const reached = new Set([key(m.plots[0])]);
    for (const road of m.roads) {
      assert.ok(reached.has(key(road[0])));
      road.forEach((p, j) => {
        assert.ok(land.has(key(p)));
        if (j) assert.ok(neighbors(p).some((n) => key(n) === key(road[j - 1])));
        reached.add(key(p));
      });
    }
    for (const a of m.plots) {
      assert.ok(reached.has(key(a)) && !land.get(key(a)).river);
      for (const b of m.plots)
        if (a !== b)
          assert.ok(
            Math.abs(project(a).x - project(b).x) >= 225 || Math.abs(project(a).y - project(b).y) >= 210,
          );
    }
    const water = m.tiles.filter((t) => t.river).sort((a, b) => a.r - b.r);
    water.slice(1).forEach((t, j) => assert.ok(t.height < water[j].height));
  }
});
test('plan rejects dangling targets, markup and prerequisite cycles but permits travel loops', () => {
  const bad = structuredClone(fixture);
  bad.plan.landmarks[0].activityId = 'lost';
  assert.throws(() => parseExpedition(bad));
  assert.throws(() => parseExpedition({ ...fixture, description: '<script>x</script>' }));
  const loop = {
    ...path,
    plan: undefined,
    connections: [...path.connections, { source: 'm4', target: 'm0', relationship: 'related' }],
  };
  assert.ok(parseExpedition(loop));
  assert.throws(() =>
    parseExpedition({
      ...loop,
      connections: loop.connections.map((e) => ({ ...e, relationship: 'prerequisite' })),
    }),
  );
});
const { makeWorld, completeStudyModule, editStop } = await server.ssrLoadModule('/src/study/studyWorld.ts');
const { applyPatch, undoPatch } = await server.ssrLoadModule('/src/world/patch.ts');
test('preview is pure, one atomic addition survives reload, undo preserves original progress', () => {
  const initial = makeWorld({ expedition: fixture, origin: 'provider' }, 'moon');
  const w = editStop(completeStudyModule(initial, 'moon'), 'moon', 'Transit', 'My note');
  const branch = structuredClone(fixture);
  branch.modules[0].title = 'Spring tides';
  const p = {
    baseRevision: 1,
    requestId: 'b-test',
    worldId: w.id,
    anchorId: 'moon',
    change: { kind: 'expand', addition: branch, question: 'What about tides?' },
  };
  const added = applyPatch(w, p);
  assert.equal(w.modules.length, 1);
  assert.equal(added.modules.length, 2);
  assert.deepEqual(added.chart.plots[0], w.chart.plots[0]);
  assert.equal(applyPatch(added, p), added);
  assert.equal(applyPatch(added, { ...p, requestId: 'b-stale' }), added);
  const reloaded = JSON.parse(JSON.stringify(added));
  assert.ok(parseExpedition(reloaded.expedition.expedition));
  const restored = undoPatch(reloaded);
  assert.deepEqual(restored.chart, w.chart);
  assert.deepEqual(restored.modules, w.modules);
  assert.equal(applyPatch(restored, p), restored);
});
test('the list offers unscored practice before prerequisites, then preserves even a zero score', async () => {
  const { default: List } = await server.ssrLoadModule('/src/world/ModuleListView.tsx');
  const quiz = {
    type: 'quiz',
    key: 'check',
    title: 'Test the prediction',
    config: {
      questions: [
        {
          prompt: 'Is a lunar day longer or shorter than 24 hours?',
          options: ['Longer', 'Shorter'],
          answer: 0,
          explanation: 'Earth turns a little farther between successive lunar transits.',
        },
      ],
    },
  };
  const route = {
    ...fixture,
    plan: undefined,
    modules: [...fixture.modules, quiz],
    connections: [{ source: 'moon', target: 'check', relationship: 'prerequisite' }],
  };
  const makeList = (world) => renderToStaticMarkup(createElement(List, { world, onSelect() {} }));
  const initial = makeWorld({ expedition: route, origin: 'provider' }, 'moon');
  const list = makeList(initial);
  assert.equal((list.match(/aria-haspopup="dialog"/g) ?? []).length, 2);
  assert.match(list, /Practice now/);
  assert.match(list, /Finish A lunar day to save your score/);
  const ready = completeStudyModule(initial, 'moon');
  assert.doesNotMatch(makeList(ready), /Practice now/);
  assert.match(makeList(completeStudyModule(ready, 'check', 0)), /First pass 0%/);
});

const { computeStats } = await server.ssrLoadModule('/src/utils/stats.ts');
test('daily and perfect quiz goals use first passes only and preserve legacy quiz history', () => {
  const make = (expedition) => makeWorld({ expedition, origin: 'provider' }, 'moon');
  const quiz = structuredClone(fixture);
  quiz.modules[0].type = 'quiz';
  quiz.modules[0].config = {
    questions: [
      { prompt: 'A lunar day is…', options: ['Longer', 'Shorter'], answer: 0, explanation: 'Orbital motion' },
    ],
  };
  const scored = (score) => completeStudyModule(make(quiz), 'moon', score);
  const other = completeStudyModule(make(fixture), 'moon', 100);
  const partial = computeStats([other, scored(70), scored(69), scored(undefined)]);
  assert.equal(partial.todayQuizzes, 1);
  assert.equal(partial.perfectQuiz, false);
  const perfect = completeStudyModule(scored(100), 'moon', 100);
  const stats = computeStats([perfect]);
  assert.equal(stats.perfectQuiz, true);
  assert.equal(stats.todayQuizzes, 1);
  assert.equal(stats.todayCompleted, 1);
  assert.equal(stats.xp, 10);
  perfect.history[0].at = '2020-01-01T00:00:00Z';
  assert.equal(computeStats([perfect]).todayQuizzes, 0);
  assert.equal(computeStats([perfect]).perfectQuiz, true);
  other.history[0].type = 'quiz';
  assert.equal(computeStats([other]).todayQuizzes, 1);
});
test('first completion only, mastery and review survive', () => {
  const w = makeWorld({ expedition: fixture, origin: 'provider' }, 'moon');
  const after = completeStudyModule(w, 'moon', 50);
  assert.equal(completeStudyModule(after, 'moon', 100), after);
  assert.equal(after.history[0].xp, 10);
  assert.equal(after.modules[0].mastery.firstScore, 50);
  assert.ok(Date.parse(after.modules[0].mastery.reviewAt) > Date.parse(after.history[0].at));
});
const { chapter } = await server.ssrLoadModule('/src/world/story.ts');
test('echo, interference and reversible containment are tied to evidence', () => {
  const w = makeWorld({ expedition: fixture, origin: 'provider' }, 'moon');
  assert.equal(chapter(w), 0);
  w.modules[0].completed = true;
  assert.equal(chapter(w), 1);
  w.modules[0].discovery = 'a new question';
  assert.equal(chapter(w), 2);
  assert.equal(chapter({ ...w, story: { occupied: true } }), 3);
  assert.equal(chapter({ ...w, story: { separated: true } }), 4);
});
const { phase, advance } = await server.ssrLoadModule('/src/world/events.ts');
test('meteor requires progress, is dismissible and has no duplicate rewards', () => {
  const w = makeWorld({ expedition: fixture, origin: 'provider' }, 'moon');
  assert.equal(phase(w), 'calm');
  const lit = completeStudyModule(w, 'moon');
  assert.equal(phase(lit), 'warning');
  const impact = advance(lit, 'next');
  assert.equal(phase(impact), 'impact');
  const found = advance(impact, 'next');
  assert.equal(phase(found), 'aftermath');
  assert.equal(phase(advance(found, 'dismiss')), 'cooldown');
  assert.deepEqual(advance(advance(advance(found, 'replay'), 'next'), 'next'), found);
});
const { bridges } = await server.ssrLoadModule('/src/map/generation/chart.ts');
test('all water crossings have one bridge, terrain flood fills from spawn', () => {
  for (let i = 0; i < 20; i++) {
    const map = chart(path, i);
    const water = new Set(map.tiles.filter((t) => t.river).map(key));
    const spans = bridges(map).map(key);
    assert.deepEqual(
      new Set(
        map.roads
          .flat()
          .map(key)
          .filter((id) => water.has(id)),
      ),
      new Set(spans),
    );
    assert.equal(spans.length, new Set(spans).size);
    const land = new Set(map.tiles.map(key)),
      queue = [map.plots[0]];
    land.delete(key(queue[0]));
    for (const c of queue) for (const n of neighbors(c)) if (land.delete(key(n))) queue.push(n);
    assert.equal(land.size, 0);
  }
});
test('lesson edit changes only its introduction, undo restores original', () => {
  const w = makeWorld({ expedition: fixture, origin: 'provider' }, 'moon');
  const newWorld = applyPatch(w, {
    baseRevision: 0,
    requestId: 'b-custom',
    worldId: w.id,
    anchorId: 'moon',
    change: { kind: 'intro', body: 'Compare two days.' },
  });
  assert.equal(newWorld.expedition.expedition.modules[0].config.introduction, 'Compare two days.');
  assert.deepEqual(undoPatch(newWorld).expedition.expedition.modules, w.expedition.expedition.modules);
});

const { encounters, activeEffect, beginEncounter, finishEncounter } =
  await server.ssrLoadModule('/src/world/events.ts');
test('encounters start after the meteor, respect lore and never alter study progress', () => {
  const w = makeWorld({ expedition: fixture, origin: 'reviewed' }, 'tides');
  const lit = completeStudyModule(w, 'moon');
  assert.equal(beginEncounter(w, 'thaw'), w);
  assert.deepEqual(encounters(lit), []);
  const quiet = advance(lit, 'dismiss');
  assert.deepEqual(encounters(quiet), ['thaw']);
  assert.equal(beginEncounter(quiet, 'signal'), quiet);
  const thaw = beginEncounter(quiet, 'thaw');
  const off = { ...thaw, story: { off: true } };
  assert.equal(phase(off), 'calm');
  assert.equal(activeEffect(off), undefined);
  assert.equal(finishEncounter(off), off);
  assert.equal(activeEffect({ ...off, story: { off: false } }), 'thaw');
  const reviewed = finishEncounter(thaw);
  assert.equal(advance(reviewed, 'dismiss').event.effect, undefined);
  assert.equal(reviewed.history, lit.history);
  assert.equal(reviewed.modules, lit.modules);
  assert.deepEqual(finishEncounter(beginEncounter(reviewed, 'thaw')).event.seen, ['thaw']);
  const replay = advance(reviewed, 'replay');
  assert.equal(phase(replay), 'warning');
  assert.equal(activeEffect(replay), undefined);
});
test('eclipse and signal storm survive reload and safely deactivate when a branch is undone', () => {
  const w = completeStudyModule(makeWorld({ expedition: fixture, origin: 'reviewed' }, 'tides'), 'moon');
  const quiet = advance(advance(advance(w, 'next'), 'next'), 'next');
  const addition = structuredClone(fixture);
  addition.modules[0].title = 'Comparing tide heights';
  const branch = applyPatch(quiet, {
    baseRevision: fixture.plan.revision,
    requestId: 'b-compare',
    worldId: quiet.id,
    anchorId: 'moon',
    change: { kind: 'expand', addition, question: 'What changes at spring tides?' },
  });
  assert.deepEqual(encounters(branch), ['thaw', 'eclipse']);
  const eclipse = beginEncounter(branch, 'eclipse');
  assert.equal(activeEffect(undoPatch(eclipse)), undefined);
  const two = completeStudyModule(advance(finishEncounter(eclipse), 'dismiss'), 'b-compare');
  assert.deepEqual(encounters(two), ['thaw', 'eclipse', 'signal']);
  const storm = JSON.parse(JSON.stringify(beginEncounter(two, 'signal')));
  assert.equal(activeEffect(storm), 'signal');
  assert.equal(finishEncounter(storm, '  '), storm);
  assert.equal(finishEncounter(storm, 'x'.repeat(401)), storm);
  const linked = finishEncounter(storm, ' Compare gravity and water level. ');
  assert.deepEqual(linked.event.connection, {
    from: 'moon',
    to: 'b-compare',
    note: 'Compare gravity and water level.',
  });
  assert.equal(finishEncounter(linked, 'duplicate'), linked);
  assert.equal(linked.event.recovered, true);
  assert.deepEqual(linked.event.seen, ['eclipse', 'signal']);
  assert.equal(linked.history, storm.history);
  assert.equal(activeEffect(undoPatch(linked)), undefined);
  assert.equal(phase(advance(advance(linked, 'dismiss'), 'replay')), 'warning');
});
test('the unfinished gate is the actual destination regardless of request ID', () => {
  let tested = 0;
  for (let seed = 0; seed < 20; seed++) {
    const prior = chart(path, seed);
    const anchor = prior.plots.at(-1).id;
    const gate = frontierGate(prior, anchor);
    if (!gate) continue;
    tested++;
    for (const id of ['fresh', 'other']) {
      const addition = {
        ...path,
        modules: [...path.modules, { ...path.modules[0], key: id }],
        connections: [...path.connections, { source: anchor, target: id, relationship: 'related' }],
      };
      const next = chart(addition, seed, prior, anchor);
      assert.equal(key(next.plots.at(-1)), key(gate));
      assert.deepEqual(next.plots.slice(0, -1), prior.plots);
    }
  }
  assert.ok(tested > 10);
});
