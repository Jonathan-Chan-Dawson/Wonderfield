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
    assert.doesNotMatch(html, /Check model|wheel|orbit|bypass|gate|Infinity|Zero/);
    const water = renderToStaticMarkup(createElement(Practice, { move: id, topic: 'Water flow' }));
    assert.equal(water.includes('Check model'), ['backward', 'rule', 'extreme', 'whatif'].includes(id));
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

test('teaching requests take priority over single words, explicit choices win', () => {
  for (const literal of ['Why does light pass through blue glass?', 'Walk me through this equation.',
    'Explain light transmission through glass', 'Please explain light transmission through glass.',
    'Explain the route through town.', 'Teach me how light travels through glass.',
    'Explain how light travels through a lens', 'What does it feel like to walk through fog?',
    'What does a router connect to?', 'Why does a car slow to a limit?']) {
    assert.equal(detectMove(literal), undefined, literal);
  }
  assert.equal(detectMove('Explain computer networks through water pipes.'), 'through');
  assert.equal(detectMove('Could you please explain computer networks through water pipes?'), 'through');
  assert.equal(detectMove('Teach routing through water pipes'), 'through');
  assert.equal(detectMove('Could you please teach me routing through water pipes?'), 'through');
  assert.equal(detectMove('What if light passes through blue glass?'), 'whatif');
  assert.equal(detectMove('What if I connect the lamp to a timer?'), 'whatif');
  for (const move of moves) assert.equal(detectMove('What if light passes through blue glass?', move.id), move.id);
});

test('editable questions follow the visible subject without quoting hidden answers or notes', async () => {
  const { questionIdeas } = await server.ssrLoadModule('/src/world/questionIdeas.ts');
  const cards = { type: 'flashcards', title: 'Writing', config: { cards: [
    { front: 'Enjambment', back: 'SECRET', explanation: 'PRIVATE' },
  ] } };
  const ideas = questionIdeas('', cards);
  assert.equal(ideas.length, 2);
  assert.match(ideas[0], /line break/);
  assert.doesNotMatch(ideas.join(' '), /SECRET|PRIVATE/);
  assert.match(questionIdeas('light through glass', cards)[0], /red lamp/);
  const moon = questionIdeas('Why does the Moon cross the same meridian later each day?', cards);
  assert.match(moon[0], /Moon crossings/);
  assert.doesNotMatch(moon.join(' '), /50 minutes|Earth|Sun/);
  assert.equal(questionIdeas(moon[0], cards).includes(moon[0]), false);
  assert.match(questionIdeas('How does the Moon affect high tides?', cards)[0], /high tide/);
  assert.match(questionIdeas('When is the next meridian transit of the Moon?', cards)[0], /crossings/);
  assert.deepEqual(questionIdeas('How do I knead bread?', cards), []);
  assert.deepEqual(questionIdeas('', { type: 'quiz', title: 'Recall', config: { answer: 'Python' } }),
    questionIdeas(''));
});
