import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

test('Infinity and Zero work locally with only visible evidence', async t => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false },
    esbuild: { jsx: 'automatic' }, optimizeDeps: { noDiscovery: true } });
  t.after(() => server.close());
  const load = path => server.ssrLoadModule('/src/' + path);
  const { practiceFor, routeTrial, readCompanion, storeCompanion, defaultCompanion, journalRows } =
    await load('common/companionModel.ts');
  const { preparedFollowup, preparedSeed } = await load('services/wonderseed.ts');
  const { investigations } = await load('data/investigations.ts');
  const { default: Bot } = await load('common/InfinityBot.tsx');
  t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected provider request'));

  await t.test('follow-ups depend on the selected parent and reject extra constraints', () => {
    const gravity = 'What if gravity were weaker?';
    const rival = 'Why can the highest score lose?';
    assert.equal(preparedSeed('Does it start slower?'), undefined);
    assert.equal(preparedFollowup(gravity, 'Does it start slower?')?.title, 'The first instant');
    assert.equal(preparedFollowup(gravity, 'Why does it curve?')?.title, 'Why a satellite turns');
    assert.equal(preparedFollowup(rival, 'What if they make a mistake?')?.title, 'A lucky result');
    assert.equal(preparedFollowup(rival, 'Why does it curve?'), undefined);
    assert.equal(preparedFollowup(gravity, 'Does it start slower if I change the speed?'), undefined);
  });

  await t.test('changing the decision rule reverses the better route and preserves ties', () => {
    const values = Object.freeze([8, 2, 4, 6]);
    assert.equal(routeTrial(values).answer, 1);
    assert.equal(routeTrial(values, true).answer, 0);
    assert.equal(routeTrial([7, 3, 9, 2]).answer, 0);
    assert.equal(routeTrial([8, 4, 4, 6]).answer, 2);
    assert.equal(routeTrial([-4, -6, -4, -7], true).answer, 2);
  });

  await t.test('practice has a solution, cue and explanation across subjects', () => {
    for (const [topic, expected] of [['Orbit', 'Only the second'], ['Python', '"44"'], ['routing', 'B'],
      ['unknown', 'Need more information']]) {
      const trial = practiceFor(topic);
      assert.equal(trial.choices[trial.answer], expected);
    }
    for (const lesson of investigations) {
      const trial = practiceFor(lesson.title);
      assert.notEqual(trial.title, 'The empty classroom', lesson.title);
      assert.ok(trial.choices[trial.answer] && trial.reason && trial.cue);
      assert.notEqual(trial.reason, trial.cue);
    }
  });

  await t.test('journal excludes private drafts, respects zero and distinguishes origins', () => {
    const rows = journalRows({ modules: [
      { id: 'a', discovery: 'Why?', discoveryOrigin: 'authored', mastery: { firstScore: 0 }, note: 'private' },
      { id: 'b', discovery: 'How?', discoveryOrigin: 'provider' },
      { id: 'c', title: 'Untouched', note: 'private' },
    ] });
    assert.deepEqual(rows.map(row => row.source), ['Authored lesson', 'AI lesson']);
    assert.equal(rows[0].first, 0);
    assert.doesNotMatch(JSON.stringify(rows), /private/);
    assert.deepEqual(journalRows({ modules: [] }), []);
  });

  await t.test('remember and forget only explicit choices, tolerate inaccessible storage', () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    t.after(() => {
      if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
      else delete globalThis.localStorage;
    });
    let saved;
    Object.defineProperty(globalThis, 'localStorage', { configurable: true,
      value: { getItem: () => saved, setItem: (_, value) => { saved = value; }, removeItem: () => { saved = undefined; } } });
    assert.deepEqual(readCompanion(), defaultCompanion);
    assert.equal(saved, undefined);
    const settings = { style: 'coach', examples: false, followups: true };
    assert.ok(storeCompanion({ ...settings, excerpt: 'private' }));
    assert.deepEqual(JSON.parse(saved), settings);
    assert.deepEqual(readCompanion(), settings);
    assert.ok(storeCompanion());
    assert.equal(saved, undefined);
    saved = '{"style":"bogus","examples":true,"followups":true}';
    assert.deepEqual(readCompanion(), defaultCompanion);
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw Error('blocked'); } });
    assert.equal(storeCompanion(settings), false);
    assert.deepEqual(readCompanion(), defaultCompanion);
  });

  await t.test('each expression renders and Zero is distinct', () => {
    const face = props => renderToStaticMarkup(createElement(Bot, props));
    const moods = ['happy', 'curious', 'thinking', 'proud', 'surprised', 'determined', 'playful'];
    const faces = moods.map(mood => face({ mood }));
    assert.equal(new Set(faces).size, moods.length);
    assert.ok(faces.every(svg => svg.includes('<svg')));
    assert.notEqual(face({ zero: true }), face({}));
  });
});
