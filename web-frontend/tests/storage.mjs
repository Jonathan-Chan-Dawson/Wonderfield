import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWorlds, saveWorlds } from '../src/utils/storage.ts';

const key = 'wonderfield.worlds.v1';
const at = '2026-12-25T00:00:00Z';
const world = {
  id: 'w', title: 'Trees', prompt: 'Trees', createdAt: at, lastOpenedAt: at,
  modules: [{
    id: 'm', title: 'Roots', description: '', kind: 'root', region: '', color: '#6C4DF6',
    minutes: 1, completed: true, position: { x: 3, y: 4 }, objectives: [], terms: [],
  }],
  edges: [],
  history: [{ id: 'h', moduleId: 'm', moduleTitle: 'Roots', type: 'created', detail: '', at }],
};

function browser(t, raw) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = {
    raw, writes: 0,
    getItem(k) { assert.equal(k, key); return this.raw; },
    setItem(k, value) { assert.equal(k, key); this.writes++; this.raw = value; },
  };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  return storage;
}

test('missing and empty libraries mount without writes and accept edits', (t) => {
  const storage = browser(t, null);
  for (const raw of [null, '[]']) {
    storage.raw = raw;
    const loaded = loadWorlds();
    assert.deepEqual(loaded, { worlds: [], raw, error: null });
    assert.equal(saveWorlds(loaded.worlds, loaded), loaded);
    assert.equal(storage.raw, raw);
  }
  assert.equal(storage.writes, 0);
  const saved = saveWorlds([world], loadWorlds());
  assert.deepEqual(JSON.parse(storage.raw), [world]);
  assert.equal(saveWorlds([], saved).error, null);
  assert.equal(storage.raw, '[]');
});

test('legacy palette migrates in memory without rewriting history or the original bytes', (t) => {
  const storage = browser(t, JSON.stringify([world], null, 2));
  const loaded = loadWorlds();
  assert.equal(loaded.worlds[0].modules[0].color, '#C7F36B');
  assert.deepEqual(loaded.worlds[0].history, world.history);
  saveWorlds(loaded.worlds, loaded);
  assert.equal(storage.writes, 0);
  assert.equal(saveWorlds([...loaded.worlds], loaded).error, null);
  assert.deepEqual(JSON.parse(storage.raw), loaded.worlds);
});

test('malformed or partially unreadable collections remain intact after edits', (t) => {
  const storage = browser(t, null);
  for (const raw of ['', '{', 'null', '{}', '[null]', '[{"modules":[]}]',
    JSON.stringify([world, { ...world, modules: [null] }]),
    JSON.stringify([{ ...world, history: [{ ...world.history[0], type: 'unknown' }] }])]) {
    storage.raw = raw;
    const loaded = loadWorlds();
    assert.equal(loaded.error, 'load');
    assert.equal(saveWorlds([world], loaded).error, 'load');
    assert.equal(storage.raw, raw);
  }
  assert.equal(storage.writes, 0);
});

test('denied reads never become permission to overwrite', (t) => {
  const storage = browser(t, null);
  const read = storage.getItem;
  storage.getItem = () => { throw new Error('blocked'); };
  const loaded = loadWorlds();
  storage.getItem = read;
  assert.equal(saveWorlds([world], loaded).error, 'load');
  assert.equal(storage.writes, 0);
});

test('quota failure keeps the old baseline for retry on the next edit', (t) => {
  const storage = browser(t, '[]');
  const write = storage.setItem;
  storage.setItem = () => { throw new Error('quota'); };
  const failed = saveWorlds([world], loadWorlds());
  assert.equal(failed.error, 'save');
  assert.equal(storage.raw, '[]');
  storage.setItem = write;
  assert.equal(saveWorlds([...failed.worlds], failed).error, null);
  assert.deepEqual(JSON.parse(storage.raw), [world]);
});

test('stale tabs cannot overwrite another tab’s save or deletion', (t) => {
  const storage = browser(t, null);
  const empty = loadWorlds();
  const saved = saveWorlds([world], empty);
  const conflict = saveWorlds([], empty);
  assert.equal(conflict.error, 'conflict');
  assert.deepEqual(JSON.parse(storage.raw), [world]);
  storage.raw = null;
  assert.equal(saveWorlds([], saved).error, 'conflict');
  assert.equal(saveWorlds([world], conflict).error, 'conflict');
  assert.equal(storage.writes, 1);
});
