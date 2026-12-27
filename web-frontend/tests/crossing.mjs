import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false } });
test.after(() => server.close());
const load = (name) => server.ssrLoadModule('/src/world/living/' + name);
const { default: Panel } = await load('VillagePanel.tsx');
const { observe, restore, saveJournal, parseVillageState, bypassWheel } = await load('state.ts');
const { villageScene, chooseCrossing, replay, survey, loadBalance, apertures } = await load('story.ts');
const clean = parseVillageState(null);
const path = ['bearing', 'reply', 'watch', 'pilgrim', 'warden'];
const powered = restore(clean, { flow: 8, bypass: 3 });
const live = observe(observe(powered, 'survey'), 'bell');
const home = path.reduce(observe, live);

function view(kind, state = clean, loreEnabled = true) {
  return renderToStaticMarkup(createElement(Panel, {
    site: { id: 'test', settlementId: 'shore', kind, label: 'Site' }, state,
    seed: 15, onChange: assert.fail, onClose: assert.fail, loreEnabled,
  }));
}

test('first visit and muted late-game HTML contain no future revelations or hidden accessible clues', () => {
  for (const kind of ['house', 'dock', 'wildlife', 'station', 'observatory', 'wheel', 'ring']) {
    assert.doesNotMatch(view(kind), /Zero|Pilgrim|Warden|Atlas|negative|fifth route|passenger book/i);
    assert.doesNotMatch(view(kind, home, false), /Zero|Pilgrim|Warden|Atlas|passenger book|counter|bell|fifth|fiction|Infinity ·/i);
  }
  assert.match(view('dock', home), /passenger book|witness/);
  assert.match(view('wheel', home, false), /Bypass wheel/);
  assert.match(view('dock', live), /observatory/);
});

test('discover out of order, bypass and rejoin, switch decisions, replay without losing work', () => {
  assert.equal(villageScene(observe(clean, 'warden'), true), 'quiet');
  assert.equal(villageScene(observe(clean, 'bell'), true), 'echo');
  assert.equal(villageScene(live, true), 'edge');
  let state = saveJournal(bypassWheel(live), 'notes');
  const expected = ['passage', 'watch', 'pilgrim', 'warden', 'home'];
  for (const [index, id] of path.entries()) {
    state = parseVillageState(JSON.parse(JSON.stringify(observe(state, id))));
    assert.equal(villageScene(state, false), 'quiet');
    assert.equal(villageScene(state, true), expected[index]);
    assert.equal(observe(state, id), state);
  }
  assert.equal(chooseCrossing(clean, 'open'), clean);
  for (const choice of ['open', 'guard', 'archive']) {
    state = chooseCrossing(state, choice);
    assert.equal(villageScene(state, true), choice);
  }
  assert.deepEqual(replay(state), saveJournal(bypassWheel(powered), 'notes'));
});

test('all seeds allow a fifth arrival, one balance and one clear heading in the control range', () => {
  for (let seed = -50; seed < 200; seed++) {
    const { start, last, spans, times, arrival } = survey(seed);
    assert.equal(last + start, arrival);
    assert.deepEqual(times.map((t) => t - start), spans);
    assert.ok(arrival >= 8 && arrival <= 16 && arrival > times.at(-1));
  }
  const tanks = [0, 1, 2, 3, 4, 5, 6];
  for (const t of tanks) {
    const { left, right } = loadBalance(t);
    assert.equal(left + right, 12);
  }
  assert.deepEqual(tanks.filter((n) => loadBalance(n).level), [4]);
  const turns = [0, 1, 2, 3];
  const pairs = turns.flatMap((a) => turns.map((b) => [a, b]));
  assert.deepEqual(pairs.filter(([a, b]) => apertures(a, b).clear), [[3, 2]]);
});
