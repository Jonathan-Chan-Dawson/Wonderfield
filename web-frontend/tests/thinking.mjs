import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false } });
test.after(() => server.close());
const { methods, Practice, suggestions } = await server.ssrLoadModule('/src/world/Reasoning.tsx');
const { moves, detectMove, phrase } = await server.ssrLoadModule('/src/common/Thinking.tsx');

test('each thinking method has a distinct local activity, demonstration and review question', () => {
  assert.deepEqual(Object.keys(methods).sort(), moves.map((m) => m.id).sort());
  assert.equal(new Set(Object.values(methods).map((m) => m.task)).size, 11);
  for (const { id } of moves) {
    const html = renderToStaticMarkup(createElement(Practice, { move: id, topic: 'Two narrators' }));
    assert.ok(html.includes(methods[id].task));
    assert.ok(html.includes('My working draft'));
    assert.ok(html.includes('Self-review'));
    assert.equal(html.includes('Check model'), ['backward', 'rule', 'extreme', 'whatif'].includes(id));
  }
  assert.match(methods.mistake.example, /Mistake.*Correction/);
  assert.match(methods.like.example, /does not split/);
});

test('context uses the selected concept and previous stop, excluding private writing', () => {
  const anchor = { id: 'a', title: 'Voice', completed: false, studyNote: 'PRIVATE' };
  const peer = { id: 'b', title: 'Memory', completed: true, studyNote: 'PRIVATE' };
  const activity = { type: 'overview', config: { sections: [{ heading: 'The unreliable narrator' }] } };
  const options = suggestions(anchor, activity, [anchor, peer]);
  assert.deepEqual(options.map(([, operation]) => operation), ['reverse', 'connect']);
  assert.match(options[1][2], /unreliable narrator.*Memory/);
  assert.doesNotMatch(JSON.stringify(options), /PRIVATE/);
  assert.deepEqual(suggestions({ ...anchor, completed: true }, undefined, []).map(([, id]) => id), ['claim', 'rule']);
});

test('natural language and an explicit comparison keep the original target subject', () => {
  assert.equal(phrase('routing', 'through', 'water'), 'Learn routing through water');
  assert.equal(detectMove('What if the setting changes?'), 'whatif');
  assert.equal(detectMove('Challenge my claim about tides'), 'claim');
  assert.equal(detectMove('Explain gravity like a game'), 'like');
  assert.equal(detectMove('Work backward from a disagreement'), 'backward');
});
