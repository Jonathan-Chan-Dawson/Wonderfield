import fixture from './tides.json' with { type: 'json' };
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const server = await createServer({
  root: fileURLToPath(new URL('..', import.meta.url)),
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
});
const load = (path) => server.ssrLoadModule('/src/' + path + '.ts');
const { branching, defaults, shapes } = await load('world/routes');
const { BIOME_KEYS } = await load('services/expedition');
const { reviewed } = await load('services/reviewed');
const { makeWorld, completeStudyModule } = await load('study/studyWorld');
const { chart, key, neighbors } = await load('map/generation/chart');
const { statusOf } = await load('utils/world');
const { parseExpedition } = await load('services/expedition');
const { applyPatch, undoPatch } = await load('world/patch');
const { areaCount, areaChart, areaOf, address } = await load('map/generation/atlas');
const { riverBanks } = await load('map/generation/shore');
await server.close();

function material(e) {
  return e.modules
    .filter(m => m.key !== 'relay')
    .flatMap((m) => m.config.sections ?? m.config.cards ?? m.config.questions ?? [m.config.scores])
    .map((item) => JSON.stringify(item))
    .sort();
}
for (const prompt of [
  'Discover the secrets of space.',
  'Learn Python',
  'How does the brain work?',
  'Minimax',
]) {
  test('Overview and topic branches preserve teaching content and terrain on ' + prompt, () => {
    const result = reviewed(prompt, 'full'),
      original = JSON.stringify(result);
    const wide = branching(result, prompt);
    const w = makeWorld(wide, prompt);
    assert.equal(JSON.stringify(result), original);
    assert.deepEqual(material(result.expedition), material(parseExpedition(wide.expedition)));
    assert.equal(wide.origin, 'reviewed');
    assert.equal(wide.expedition.plan.regions.length, 3);
    assert.equal(w.modules[0].id, 'relay');
    assert.deepEqual(w.modules.slice(0, 2).map(m => statusOf(w, m)), ['current', 'current']);
    assert.ok(w.modules.length <= 20);
    if (prompt.startsWith('Discover')) assert.equal(w.modules.length, 7);
    const m = w.chart;
    assert.deepEqual(chart(wide.expedition, m.seed), m);
    const done = completeStudyModule(completeStudyModule(w, w.modules[1].id), w.modules[0].id);
    assert.equal(done.modules.filter((m) => m.completed).length, 2);
    assert.deepEqual(done.chart, m);
    const paths = new Set(m.roads.flat().map(key)),
      seen = new Set(),
      queue = [m.plots[0]];
    for (const p of queue) {
      if (seen.has(key(p))) continue;
      seen.add(key(p));
      for (const n of neighbors(p)) if (paths.has(key(n))) queue.push(n);
    }
    for (const p of m.plots) assert.ok(seen.has(key(p)));
    const old = makeWorld(reviewed(prompt, 'quick'), prompt);
    assert.equal(old.modules.length, 3);
  });
}
test('Explicit prerequisites keep their original meaning', () => {
  const r = structuredClone(reviewed('Python', 'full'));
  r.expedition.connections[1].relationship = 'prerequisite';
  const w = makeWorld(branching(r, 'Python'), 'Python');
  const words = w.modules.find(m => m.id === 'words');
  assert.equal(statusOf(w, words), 'locked');
  assert.equal(statusOf(completeStudyModule(w, 'intro'), words), 'current');
});

test('each shape keeps all lesson material with its own recall and quiz, at every supported branch count', () => {
  const source = reviewed('space', 'full');
  for (const shape of Object.keys(shapes)) for (let branches = 1; branches <= 5; branches++) {
    const result = branching(source, 'space', { ...defaults, branches, shape });
    const e = result.expedition;
    assert.equal(e.plan.regions.length, branches + 1);
    assert.deepEqual(material(e), material(source.expedition));
    for (const r of e.plan.regions.slice(1)) {
      const [overview, cards, quiz] = r.conceptIds.map(key => e.modules.find(m => m.key === key));
      assert.equal(overview.type, 'overview');
      assert.ok(quiz.config.questions.every(q => q.options.every(term => cards.config.cards.some(c => c.front === term))));
    }
    const w = makeWorld(result, 'space');
    assert.equal(new Set(w.chart.plots.map(key)).size, e.modules.length);
    const reached = new Set([key(w.chart.plots[0])]);
    const roads = new Set(w.chart.roads.flat().map(key));
    const queue = [w.chart.plots[0]];
    for (const cell of queue) for (const n of neighbors(cell)) if (roads.has(key(n)) && !reached.has(key(n))) {
      reached.add(key(n)); queue.push(n);
    }
    assert.ok(w.chart.plots.every(p => reached.has(key(p))));
  }
});

test('all terrain overrides and sequential unlocks survive a saved non-STEM route', () => {
  assert.equal(BIOME_KEYS.length, 14);
  for (const biome of BIOME_KEYS) {
    const result = branching(reviewed('poetry', 'full'), 'poetry', { ...defaults, biome, sequential: true });
    let w = JSON.parse(JSON.stringify(makeWorld(result, 'poetry')));
    assert.ok(w.expedition.expedition.plan.regions.every(r => r.biome === biome));
    for (const m of w.modules) {
      assert.deepEqual(w.modules.filter(x => statusOf(w,x) === 'current').map(x => x.id), [m.id]);
      w = completeStudyModule(w, m.id);
    }
  }
});

test('Free lantern coordinates survive reload, while regional undo restores the same explored chart', () => {
  const prompt = 'Discover the secrets of space.';
  const source = makeWorld(branching(reviewed(prompt, 'full'), prompt), prompt);
  const w = completeStudyModule(completeStudyModule(source, source.modules[0].id), source.modules[1].id);
  const beacon = { x: -1042.471, y: 742.038 };
  const patch = {
    worldId: w.id,
    baseRevision: 0,
    anchorId: w.modules[w.modules.length-1].id,
    requestId: 'b-regional',
    change: { kind: 'expand', addition: fixture, question: 'Why do tides change?', beacon, practice: true },
  };
  const updated = applyPatch(w, patch);
  assert.equal(updated.modules.length, w.modules.length + 2);
  assert.equal(updated.modules.filter((m) => m.discovery).length, 1);
  assert.deepEqual(updated.modules.at(-2).beacon, beacon);
  assert.equal(updated.modules.at(-1).practiceOf, 'b-regional');
  assert.deepEqual(updated.chart.plots.slice(0, w.chart.plots.length), w.chart.plots);
  assert.deepEqual(updated.chart.roads.slice(0, w.chart.roads.length), w.chart.roads);
  const cells = new Map(updated.chart.tiles.map((t) => [key(t), t]));
  for (const t of w.chart.tiles) assert.deepEqual(cells.get(key(t)), t);
  assert.equal(applyPatch(updated, patch), updated);
  assert.equal(applyPatch(w, { ...patch, change: { ...patch.change, beacon: { x: Infinity, y: 0 } } }), w);
  const reloaded = JSON.parse(JSON.stringify(updated));
  assert.deepEqual(reloaded.modules.at(-2).beacon, beacon);
  assert.equal(parseExpedition(reloaded.expedition.expedition).modules.at(-1).type, 'flashcards');
  const before = undoPatch(reloaded);
  assert.deepEqual(before.chart, w.chart);
  assert.deepEqual(
    before.modules.map((m) => m.id),
    w.modules.map((m) => m.id),
  );
  assert.equal(before.modules.filter((m) => m.completed).length, 2);
  assert.deepEqual(before.history, JSON.parse(JSON.stringify(w.history)));
});

test('Atlas addresses load independently and keep remote discoveries out of the home chart', () => {
  const prompt = 'Discover the secrets of space.';
  const base = makeWorld(branching(reviewed(prompt, 'full'), prompt), prompt);
  assert.equal(areaCount(base), 1);
  for (const [size, total] of Object.entries({ small: 1, standard: 1, large: 4, massive: 36 })) {
    const w = { ...base, atlas: { size, version: 1 } };
    assert.equal(areaCount(w), total);
    assert.equal(areaChart(w, 0), w.chart);
    assert.equal(areaOf(w, total), 0);
    assert.equal(areaOf(w, -1), 0);
    assert.equal(areaOf(w, 1.3), 0);
  }
  const w = { ...base, atlas: { version: 1, size: 'massive' } };
  const times = [],
    coordinates = new Set();
  for (let i = 1; i < 36; i++) {
    const start = performance.now();
    const area = areaChart(w, i);
    times.push(performance.now() - start);
    assert.ok(area.tiles.length < 1000);
    coordinates.add(address(w, i).code);
  }
  assert.equal(coordinates.size, 35);
  console.log(
    '35 remote charts (ms), mean',
    (times.reduce((a, b) => a + b) / 35).toFixed(2),
    'max',
    Math.max(...times).toFixed(2),
  );
  const patch = {
    worldId: w.id,
    baseRevision: 0,
    anchorId: w.modules[0].id,
    requestId: 'b-distant',
    change: {
      kind: 'expand',
      addition: fixture,
      question: 'When do tides rise?',
      beacon: { x: 671, y: 308 },
      area: 35,
    },
  };
  const kept = applyPatch(w, patch);
  assert.equal(kept.chart, w.chart);
  assert.equal(kept.modules.at(-1).area, 35);
  assert.deepEqual(areaChart(JSON.parse(JSON.stringify(kept)), 35), areaChart(w, 35));
  assert.equal(applyPatch(w, { ...patch, change: { ...patch.change, area: 36 } }), w);
  assert.deepEqual(undoPatch(kept).chart, w.chart);
  const next = applyPatch(kept, {
    ...patch,
    requestId: 'b-home',
    baseRevision: 1,
    change: {
      ...patch.change,
      area: 0,
      addition: { ...fixture, modules: [{ ...fixture.modules[0], title: 'Second check' }] },
    },
  });
  assert.equal(next.chart.plots.length, base.chart.plots.length + 1);
  assert.ok(!next.chart.plots.some((p) => p.id === 'b-distant'));
});
test('Both waterline footprints stay clear of roads and survive a round trip', () => {
  const prompt = 'Discover the secrets of space.';
  const w = makeWorld(branching(reviewed(prompt, 'full'), prompt), prompt);
  const banks = riverBanks(w.chart);
  assert.ok(banks);
  assert.deepEqual(riverBanks(JSON.parse(JSON.stringify(w.chart))), banks);
  for (const p of [banks.stone, banks.reed])
    for (const t of w.chart.roads.flat()) {
      assert.ok(Math.abs((t.q + t.r / 2) * 68 - p.x) >= 78 || Math.abs(t.r * 52 - p.y) >= 68);
    }
});
test('No region can overflow a full v1 save', () => {
  const prompt = 'Discover the secrets of space.';
  let w = makeWorld(branching(reviewed(prompt, 'full'), prompt, { ...defaults, branches: 5 }), prompt);
  const start = w.modules.length;
  for (let i = 0; i <= 20 - start; i++) {
    const patch = {
      worldId: w.id,
      baseRevision: i,
      anchorId: w.modules[0].id,
      requestId: 'b-limit-' + i,
      change: {
        kind: 'expand',
        addition: { ...fixture, modules: [{ ...fixture.modules[0], title: 'Unique ' + i }] },
        question: 'How does it work?',
      },
    };
    if (i === 19 - start) assert.equal(applyPatch(w, { ...patch, change: { ...patch.change, practice: true } }), w);
    w = applyPatch(w, patch);
    assert.equal(w.modules.length, Math.min(20, start + i + 1));
  }
});
