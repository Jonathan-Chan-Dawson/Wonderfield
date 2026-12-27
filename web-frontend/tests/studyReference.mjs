import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false } });
test.after(() => server.close());
const { default: Reference, studyEntries, findEntries, followUp } =
  await server.ssrLoadModule('/src/world/StudyReference.tsx');
const { reviewed } = await server.ssrLoadModule('/src/services/reviewed.ts');

function saved(result) {
  return {
    expedition: result,
    modules: result.expedition.modules.map((item) => ({
      id: item.key, studyNote: 'PRIVATE', completed: false, mastery: { firstScore: 85 }
    })),
    edges: [], story: { occupied: true }, journal: 'PRIVATE'
  };
}

test('reviewed cards, headings and natural questions resolve locally without exposing private material', () => {
  const original = saved(reviewed('space', 'full'));
  const entries = studyEntries(original);
  assert.ok(entries.length > 0);
  assert.doesNotMatch(JSON.stringify(entries), /PRIVATE|occupied|firstScore|Knowledge Check/);
  const [entry] = findEntries(entries, '   SOLAR    wind ', 'overview-1');
  assert.equal(entry.source, 'Reviewed catalog');
  assert.equal(entry.id, 'flashcards-1');
  assert.match(entry.body, /charged particles/);
  assert.deepEqual(findEntries(entries, 'What does solar wind mean?', 'overview-1', true), [entry]);
  assert.deepEqual(findEntries(entries, followUp(entry.term), 'overview-1', true), [entry]);
  assert.equal(findEntries(entries, 'Solar wi', '', true).length, 0);
  assert.equal(findEntries(entries, 'SOLAR WI', '')[0].term, 'Solar wind');
  assert.equal(findEntries(entries, 'The Sun', '')[0].deck, false);
  assert.equal(findEntries(entries, 'What is an orbit?', '')[0].term, 'Orbit');
  assert.equal(findEntries(entries, 'UNRELATED', '').length, 0);
  assert.equal(studyEntries({}).length, 0);
  original.edges = [{ source: 'overview-1', target: 'flashcards-1', relationship: 'prerequisite' }];
  const menu = renderToStaticMarkup(createElement(Reference, {
    entries: studyEntries(original), active: 'overview-1', open: assert.fail, ask: assert.fail,
  }));
  assert.match(menu, /Our Solar System Flashcards/);
  assert.equal(original.modules[0].completed, false);
});

test('non-science decks retain provenance and the active subject wins a tie', () => {
  const item = (key) => ({ key, type: 'flashcards', title: 'Poetry', config: { cards: [
    { front: 'Caesura', back: 'A pause within a line of verse.' },
    { front: 'Who speaks?', back: 'The speaker.' },
  ] } });
  const world = saved({ expedition: { modules: [item('voice'), item('meter')] }, origin: 'unknown' });
  world.modules[1].discovery = 'PRIVATE';
  const entries = studyEntries(world);
  const [first, second] = findEntries(entries, 'Caesura', 'meter');
  assert.equal(first.id, 'meter');
  assert.equal(first.source, 'AI generated');
  assert.equal(second.source, 'Source unspecified');
  assert.match(followUp('Who speaks?'), /reasoning/);
  assert.equal(findEntries(entries, followUp('Who speaks?'), 'meter', true)[0].term, 'Who speaks?');
  assert.ok(followUp('a'.repeat(600)).length <= 600);
  const html = renderToStaticMarkup(createElement(Reference, {
    entries, active: first.id, ask: assert.fail, open: assert.fail, question: 'Explain caesura.'
  }));
  assert.match(html, /A pause within a line of verse/);
  assert.match(html, /Study deck/);
  assert.doesNotMatch(html, /PRIVATE|Infinity|Zero|Warden|Reviewed catalog/);
});

test('search respects programming symbols and can open only existing study material', () => {
  const entries = ['C++', 'C#', 'C', 'for', 'array'].map((term) => ({ term, id: 'code' }));
  assert.deepEqual(findEntries(entries, 'What is C++?', 'code', true), [entries[0]]);
  assert.deepEqual(findEntries(entries, 'Explain formatting.', 'code', true), []);
  const old = saved(reviewed('python', 'full'));
  old.modules = [];
  assert.deepEqual(studyEntries(old), []);
});
