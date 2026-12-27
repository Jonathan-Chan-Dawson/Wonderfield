import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { createServer } from 'vite';
import fixture from './tides.json' with { type: 'json' };
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
});
after(() => server.close());
const load = (path) => server.ssrLoadModule('/src/' + path + '.ts');
const { chart, neighbors, key, project, inVillage } = await load('map/generation/chart');
const { lake, safeBasin, surveyPoint } = await load('map/generation/village');
const { saveVillage } = await load('world/settlement');
const { applyPatch, undoPatch, revision } = await load('world/patch');
const { makeWorld, completeStudyModule } = await load('study/studyWorld');
const { readOrders, projectOrders, suggestedOrders, canCommand } = await load('map/generation/front');
const { villageScene } = await load('world/living/story');

test('the village stays connected across seeds, while dry worlds skip it', () => {
  const shorelines = new Set();
  for (let seed = 0; seed < 32; seed++) {
    const map = chart({ ...fixture, plan: undefined }, seed);
    const v = safeBasin(map);
    assert.ok(v);
    const { sites, shape } = lake(v);
    shorelines.add(shape);
    assert.equal(new Set(sites.map((s) => s.id)).size, 7);
    const land = new Set(map.tiles.filter((t) => !t.river).map(key));
    const queue = [map.plots[0]],
      seen = new Set(queue.map(key));
    for (const p of queue)
      for (const n of neighbors(p))
        if (land.has(key(n)) && !seen.has(key(n))) {
          seen.add(key(n));
          queue.push(n);
        }
    assert.ok(seen.has(key(v)), 'dry route to bank for seed ' + seed);
    assert.deepEqual(chart({ ...fixture, plan: undefined }, seed).village, v);
  }
  assert.ok(shorelines.size > 24);
  for (const biome of ['volcano', 'desert']) {
    const exp = structuredClone(fixture);
    exp.plan.regions[0].biome = biome;
    assert.equal(chart(exp, 12).village, undefined);
  }
});

test('the survey instrument follows each lesson on stable, dry ground', () => {
  const modules = ['north', 'west', 'east'].map((id) => ({ ...fixture.modules[0], key: id }));
  for (let seed = 0; seed < 32; seed++) {
    const map = chart({ ...fixture, modules, plan: undefined, connections: [] }, seed);
    const roads = new Set(map.roads.flat().map(key));
    const points = new Set();
    for (const plot of map.plots) {
      const point = surveyPoint(map, plot.id);
      assert.ok(point, 'missing survey point on seed ' + seed);
      const tile = map.tiles.find((t) => project(t).x === point.x && project(t).y === point.y);
      assert.ok(tile && !tile.river && !roads.has(key(tile)) && !inVillage(tile, map.village));
      const distance = (p) => Math.hypot(project(p).x - point.x, project(p).y - point.y);
      assert.ok(distance(plot) <= 260 && map.plots.every((p) => distance(p) >= 138));
      assert.deepEqual(surveyPoint(JSON.parse(JSON.stringify(map)), plot.id), point);
      points.add(key(tile));
    }
    assert.ok(points.size > 1);
    assert.equal(surveyPoint(map, 'unknown'), undefined);
    assert.equal(surveyPoint({ ...map, plots: Array(20).fill(map.plots[0]) }, 'north'), undefined);
  }
});

test('save, reload, expand and undo keep village identity and independent progress', () => {
  for (const [seed, title] of [
    [42, 'Epic verse'],
    [53, 'Tidal astronomy'],
  ]) {
    const exp = structuredClone(fixture);
    exp.title = title;
    exp.plan.seed = seed;
    exp.plan.regions[0].biome = 'meadow';
    const w = completeStudyModule(makeWorld({ expedition: exp, origin: 'provider' }, title), 'moon');
    const v = w.chart.village;
    const state = {
      version: 1,
      wheel: 'flowing',
      observations: ['bell', 'wheel', 'survey'],
      workshop: { journal: 'Local only' },
      front: suggestedOrders(v.seed),
    };
    const initial = saveVillage(w, v.id, revision(w), state);
    assert.deepEqual(initial.villages[v.id], state);
    const oldPanel = saveVillage(initial, v.id, revision(initial), { ...state, front: undefined });
    assert.deepEqual(oldPanel.villages[v.id].front, state.front);
    const addition = structuredClone(fixture);
    addition.modules[0].title = 'A new direction';
    const branch = applyPatch(initial, {
      baseRevision: revision(w),
      requestId: 'b-site-' + seed,
      anchorId: 'moon',
      worldId: w.id,
      change: { kind: 'expand', addition, question: 'Try another example' },
    });
    assert.equal(branch.modules.length, 2);
    assert.deepEqual(lake(branch.chart.village), lake(v));
    assert.equal(saveVillage(branch, v.id, revision(w), state), branch);
    const saved = JSON.parse(JSON.stringify(branch));
    const restored = undoPatch(saved);
    assert.deepEqual(restored.chart, w.chart);
    assert.deepEqual(restored.modules, w.modules);
    assert.deepEqual(restored.villages, initial.villages);
    assert.equal(villageScene(restored.villages[v.id], true), 'edge');
    assert.equal(villageScene(restored.villages[v.id], false), 'quiet');
  }
});

test('route orders are bounded, replayable and independent of story visibility', () => {
  const a = suggestedOrders(10);
  assert.deepEqual(readOrders({ ...a, journal: 'private' }), a);
  for (const bad of [
    undefined,
    [],
    { ...a, guard: 71 },
    { ...a, wing: -1 },
    { ...a, beacons: Array(7).fill({ x: 2, y: 2 }) },
    { ...a, priority: 'boats' },
    { ...a, beacons: [{ x: 15.5, y: 8 }] },
    { ...a, beacons: [null] },
  ])
    assert.equal(readOrders(bad), undefined);
  for (const phase of ['quiet', 'echo', 'edge', 'passage', 'watch', 'pilgrim'])
    assert.equal(canCommand(phase), false);
  for (const phase of ['warden', 'home', 'open', 'archive', 'guard']) assert.ok(canCommand(phase));
  for (let seed = 0; seed < 40; seed++) {
    const quay = { x: 38 + (seed % 17), y: 25 };
    const shore = projectOrders(seed, { beacons: [quay, quay], guard: 75, wing: 10, priority: 'homes' });
    const escort = projectOrders(seed, { beacons: [], guard: 10, wing: 90, priority: 'passage' });
    assert.equal(shore.landings[0].lit, true);
    assert.ok(escort.landings.every((p) => !p.lit));
    assert.ok(shore.covered > escort.covered && shore.crossings < escort.crossings);
    assert.ok(shore.shields > escort.shields);
    assert.deepEqual(escort.route, [
      { x: 26, y: 58 },
      { x: 77, y: 35 },
    ]);
    for (const guard of [0, 100]) {
      const q = {
        ...a,
        guard,
        wing: 0,
        beacons: [
          { x: 26, y: 58 },
          { x: 77, y: 35 },
        ],
      };
      const out = projectOrders(seed, q);
      assert.deepEqual(out, projectOrders(seed, JSON.parse(JSON.stringify(q))));
      assert.equal(
        out.groups.reduce((s, g) => s + g.count, 0),
        10000,
      );
      assert.ok(out.groups.every((g) => Number.isFinite(g.x + g.y + g.angle)));
    }
  }
});
