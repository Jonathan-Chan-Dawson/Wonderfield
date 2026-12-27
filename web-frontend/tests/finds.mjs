import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false } });
test.after(() => server.close());
const { findsFor, hasFind, setFind } = await server.ssrLoadModule('/src/world/living/finds.ts');
const source = (seed, count = 4) => {
  const modules = Array.from({ length: count }, (_, i) => ({ id: 'm' + i, completed: false }));
  return { id: 'home', chart: { seed, plots: modules.map(m => ({ id: m.id })) },
    modules, history: [], story: { sealed: true } };
};

test('finds follow original stops, survive Beacon changes and require no grade', () => {
  const seen = new Set();
  for (let seed = 0; seed < 8; seed++) {
    const world = source(seed);
    const sites = findsFor(world);
    assert.deepEqual(sites.map(s => s.anchorId), ['m0', 'm1', 'm3']);
    assert.equal(new Set(sites.map(s => s.id)).size, 3);
    assert.deepEqual(findsFor(source(seed, 1)), sites.slice(0, 1));
    const extra = { id: 'branch', discovery: 'How?' };
    world.modules.splice(1, 0, extra);
    world.chart.plots.splice(1, 0, extra);
    assert.deepEqual(findsFor(world), sites);
    for (const site of sites) {
      seen.add(site.id);
      const changed = setFind(world, site, true);
      assert.equal(changed.history, world.history);
      assert.equal(changed.modules, world.modules);
      assert.equal(changed.chart, world.chart);
      assert.equal(changed.story.sealed, true);
      assert.equal(setFind(changed, site, true), changed);
      assert.ok(hasFind(JSON.parse(JSON.stringify(changed)), site.id));
      assert.ok(!hasFind(world, site.id));
      assert.ok(!hasFind(setFind(changed, site, false), site.id));
    }
  }
  assert.equal(seen.size, 6);
});

test('hidden, malformed and stale finds cannot trigger an update', () => {
  const world = source(0);
  const [site] = findsFor(world);
  const changed = setFind(world, site, true);
  const muted = { ...changed, story: { ...changed.story, off: true } };
  assert.deepEqual(findsFor(muted), []);
  assert.deepEqual(findsFor({ ...world, chart: undefined }), []);
  assert.equal(hasFind(muted, site.id), false);
  assert.equal(setFind(muted, site, false), muted);
  assert.equal(setFind(world, { ...site, anchorId: 'm3' }, true), world);
  assert.equal(hasFind({ ...world, story: { finds: 'yard' } }, 'yard'), false);
  const dirty = { ...world, story: { finds: ['refuge', 'refuge', 'bogus', 77] } };
  assert.deepEqual(setFind(dirty, site, true).story.finds, ['yard', 'refuge']);
});

test('every inspectable illustration changes in place and includes two original observations', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { accounts } = await server.ssrLoadModule('/src/world/living/accounts.ts');
  const { FindArt } = await server.ssrLoadModule('/src/world/living/FindArt.tsx');
  const { RiverWalk } = await server.ssrLoadModule('/src/world/living/RiverWalk.tsx');
  const art = new Set();
  for (const [id, account] of Object.entries(accounts)) {
    const draw = changed => renderToStaticMarkup(createElement(FindArt, { id, changed }));
    const initial = draw(false);
    const returned = draw(true);
    assert.notEqual(initial, returned);
    assert.notEqual(account.result, account.returnVisit);
    assert.equal(account.details.length, 2);
    for (const svg of [initial, returned]) {
      assert.match(svg, /viewBox="0 0 240 144"/);
      assert.doesNotMatch(svg, /<animate|<script|<image|<title|<foreignObject|tabindex/i);
      art.add(svg);
    }
  }
  assert.equal(art.size, 12);
  const earlier = renderToStaticMarkup(createElement(RiverWalk, { changed: false }));
  const later = renderToStaticMarkup(createElement(RiverWalk, { changed: true }));
  assert.match(earlier, /white line/);
  assert.match(later, /Compare the earlier view/);
  assert.match(later, /fresh cut/);
});
