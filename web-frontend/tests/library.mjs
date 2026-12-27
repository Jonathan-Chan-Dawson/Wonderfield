import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';

const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false } });
test.after(() => vite.close());
const { recentWorlds, resumeWorld, searchWorlds } = await vite.ssrLoadModule('/src/dashboard/library.ts');

const { savedDiscoveries } = await vite.ssrLoadModule('/src/dashboard/DiscoveryJournal.tsx');

function world(title, lastOpenedAt, completed = false) {
  return { title, lastOpenedAt, prompt: 'My question', edges: [], modules: [
    { title: 'Home', kind: 'root' },
    { title: 'Orbital motion', kind: 'lesson', completed },
  ] };
}
const active = world('Astronomy', '2026-03-02');
const newer = world('Physics', '2026-03-03', true);
const older = world('Chemistry', '2026-03-01');

test('resume prioritizes the newest playable world, then the last visited map', () => {
  assert.equal(resumeWorld([]), undefined);
  assert.equal(resumeWorld([newer]), newer);
  assert.equal(resumeWorld(recentWorlds([older, newer, active])), active);
});

test('search covers stop titles and prompts and preserves recency after changing sort', () => {
  const original = [older, newer, active];
  const recent = recentWorlds(original);
  assert.deepEqual(searchWorlds(recent, ' MOTION ', 'recent'), [newer, active, older]);
  assert.deepEqual(searchWorlds(recent, 'question', 'title'), [active, older, newer]);
  assert.deepEqual(searchWorlds(recent, '', 'progress'), [newer, active, older]);
  assert.deepEqual(searchWorlds(recent, 'unmatched', 'recent'), []);
  assert.deepEqual(recent, [newer, active, older]);
  assert.deepEqual(original, [older, newer, active]);
});


test('My worlds reopens saved questions by stable module ID, including after reload and undo', async () => {
  const { readFileSync } = await import('node:fs');
  const { makeWorld } = await vite.ssrLoadModule('/src/study/studyWorld.ts');
  const { reviewed } = await vite.ssrLoadModule('/src/services/reviewed.ts');
  const { applyPatch, undoPatch } = await vite.ssrLoadModule('/src/world/patch.ts');
  const base = makeWorld(reviewed('space', 'quick'), 'space');
  const addition = JSON.parse(readFileSync(new URL('tides.json', import.meta.url), 'utf8'));
  const question = 'Why does moonrise shift each day?';
  const updated = applyPatch(base, {
    baseRevision: 0, worldId: base.id, requestId: 'b-tides', anchorId: base.modules[0].id,
    change: { kind: 'expand', addition, question },
  });
  const saved = JSON.parse(JSON.stringify(updated));
  assert.equal(saved.expedition.origin, 'reviewed');
  assert.deepEqual(searchWorlds([saved], ' MOONRISE ', 'recent'), [saved]);
  assert.deepEqual(savedDiscoveries([saved], 'moonrise'), [{
    title: 'A lunar day', question, worldTitle: saved.title, to: '/world/' + saved.id + '?stop=b-tides',
    locate: '/world/' + saved.id + '?locate=b-tides',
  }]);
  assert.deepEqual(savedDiscoveries([saved], 'unrelated'), []);
  assert.deepEqual(savedDiscoveries([undoPatch(saved)]), []);
  assert.deepEqual(savedDiscoveries([{...saved, expedition: base.expedition}]), []);
});
