import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { createServer } from 'vite';
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
});
after(() => vite.close());
const { library, terms, normalize, startAt } = await vite.ssrLoadModule('/src/study/library.ts');
test('direct study opens without a save, handles natural questions and starts on the requested card', () => {
  const decks = library([]),
    entries = terms(decks);
  assert.equal(decks.length, 10);
  assert.equal(new Set(decks.map((d) => d.id)).size, decks.length);
  const found = entries.find((e) => e.search === normalize('What is an orbit?'));
  assert.match(found.example, /orbit/i);
  const original = JSON.stringify(found.deck);
  const result = startAt(found.deck, found.index);
  assert.equal(result.module.config.cards[0].front, found.term);
  assert.equal(result.module.config.cards.length, found.deck.module.config.cards.length);
  assert.equal(JSON.stringify(found.deck), original);
  assert.equal(normalize('Define a light-year.'), 'light year');
  assert.ok(entries.every((e) => e.term && e.body));
  console.log(entries.length, 'bundled entries');
});
test('newer or malformed saves leave independent study intact', () => {
  assert.deepEqual(library([{ expedition: { expedition: { modules: [{}] } } }]), library([]));
});
