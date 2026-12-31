import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';
const vite = await createServer({
  configFile: false,
  esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false },
});
test.after(() => vite.close());
const load = (p) => vite.ssrLoadModule('/src/' + p);
const { applyPatch, revision, undoPatch, blockedRiftUndo } = await load('world/patch.ts');
const { makeWorld, editStop, completeStudyModule } = await load('study/studyWorld.ts');
const { reviewed } = await load('services/reviewed.ts');
const { savedDiscoveries } = await load('dashboard/DiscoveryJournal.tsx');
const { key, neighbors, chart } = await load('map/generation/chart.ts');
const { landing, lessonLimit } = await load('world/volcanicPatch.ts');
const { volcanoExample } = await load('world/volcano.ts');
function propose(w, lesson, point = { x: 50, y: -30 }) {
  const site = landing(w, point);
  assert.ok(site);
  return {
    worldId: w.id,
    requestId: 'b-shore',
    anchorId: site.anchor.id,
    baseRevision: revision(w),
    change: { kind: 'volcano', lesson, question: volcanoExample, point },
  };
}
const clone = (x) => JSON.parse(JSON.stringify(x));
for (const topic of ['space', 'python'])
  for (const lesson of [true, false]) {
    test(topic + ' isolated shelf, lesson=' + lesson, () => {
      let w = makeWorld(reviewed(topic, 'quick'), topic);
      const first = w.modules[0];
      w = completeStudyModule(editStop(w, first.id, first.title, 'Private local note'), first.id, 71);
      const p = propose(w, lesson);
      const raw = JSON.stringify(w);
      const preview = applyPatch(w, p);
      assert.equal(JSON.stringify(w), raw);
      assert.equal(preview.modules.length, w.modules.length + Number(lesson));
      const next = clone(preview);
      assert.equal(next.chart.rift.id, p.requestId);
      assert.equal(next.chart.rift.lesson, lesson);
      assert.equal(revision(next), 1);
      for (const field of ['tiles', 'plots', 'roads'])
        assert.deepEqual(next.chart[field].slice(0, w.chart[field].length), clone(w.chart[field]));
      assert.equal(applyPatch(next, p), next);
      assert.equal(applyPatch(next, { ...p, requestId: 'b-repeat', baseRevision: 1 }), next);
      assert.equal(applyPatch(w, { ...p, baseRevision: 10 }), w);
      for (const bad of [
        { question: 'do not add a volcano' },
        { point: { x: NaN, y: 0 } },
        { lesson: 'yes' },
        { point: null },
      ])
        assert.equal(applyPatch(w, { ...p, change: { ...p.change, ...bad } }), w);
      const [entry] = savedDiscoveries([next], 'volcanic');
      assert.equal(entry.source, lesson ? 'Authored lesson' : 'Terrain only');
      assert.ok(entry.locate.endsWith('?locate=b-shore'));
      assert.equal(Boolean(entry.to), lesson);
      const extra = editStop(next, first.id, first.title, 'My new note');
      const restored = undoPatch(extra);
      assert.deepEqual(restored.chart, clone(w.chart));
      assert.equal(restored.modules[0].studyNote, 'My new note');
      assert.equal(restored.modules[0].mastery.firstScore, 71);
      assert.deepEqual(restored.history, clone(w.history));
      assert.equal(savedDiscoveries([restored]).length, 0);
      assert.equal(applyPatch(restored, { ...p, baseRevision: revision(restored) }), restored);
      if (lesson) {
        const item = next.modules.at(-1);
        for (const changed of [
          editStop(next, item.id, item.title, 'Keep this'),
          completeStudyModule(next, item.id, 80),
        ]) {
          assert.ok(blockedRiftUndo(changed));
          assert.equal(undoPatch(changed), changed);
        }
      }
    });
  }
test('the volcanic route stays on dry connected cells across different coasts', () => {
  const base = makeWorld(reviewed('space', 'quick'), 'space');
  for (let seed = 0; seed < 40; seed++) {
    const map = chart(base.expedition.expedition, seed);
    const w = { ...base, chart: map };
    const a = landing(w, { x: -1400, y: 80 });
    const b = landing(w, { x: 1400, y: -80 });
    assert.notDeepEqual(a.cell, b.cell);
    const old = new Set(map.tiles.map(key));
    for (const site of [a, b]) {
      assert.ok(site.tiles.length >= 19 && site.tiles.length <= 31);
      assert.equal(new Set(site.tiles.map(key)).size, site.tiles.length);
      assert.ok(site.tiles.every((t) => !old.has(key(t))));
      const dry = new Set([...map.tiles.filter((t) => !t.river), ...site.tiles].map(key));
      site.route.forEach((c, i) => {
        assert.ok(dry.has(key(c)));
        if (i) assert.ok(neighbors(c).some((n) => key(n) === key(site.route[i - 1])));
      });
    }
  }
  assert.ok(lessonLimit({ ...base, modules: Array(20).fill(base.modules[0]) }));
});

test('the signal follows saved terrain, never changes a score and disappears on undo or lore off', async () => {
  const { signalOrigin, socketFor, orbitFrame, receiver } = await load('map/render/SecondSignal.tsx');
  for (const topic of ['space', 'python']) {
    const w = makeWorld(reviewed(topic, 'quick'), topic);
    assert.equal(signalOrigin(w, 0), undefined);
    for (const lesson of [true, false]) {
      const saved = applyPatch(w, propose(w, lesson));
      const origin = signalOrigin(saved, 0);
      assert.ok(origin);
      const socket = socketFor(saved.chart);
      const frame = orbitFrame(saved.chart);
      assert.ok(frame.scale > 0);
      assert.ok(Math.abs((socket.x - frame.x) / receiver.x - frame.scale) < 1e-8);
      assert.ok(Math.abs((socket.y - frame.y) / receiver.y - frame.scale) < 1e-8);
      assert.deepEqual(socketFor(clone(saved.chart)), socket);
      assert.equal(signalOrigin(saved, 1), undefined);
      assert.equal(signalOrigin({ ...saved, story: { off: true } }, 0), undefined);
      assert.equal(signalOrigin(undoPatch(saved), 0), undefined);
      assert.deepEqual(saved.history, w.history);
      if (lesson) {
        const done = completeStudyModule(saved, saved.chart.rift.id, 63);
        assert.equal(done.history[0].xp, 10);
        assert.equal(done.modules.at(-1).mastery.firstScore, 63);
        assert.deepEqual(completeStudyModule(done, saved.chart.rift.id, 100), done);
        assert.deepEqual(undoPatch(done), done);
      }
    }
  }
});
