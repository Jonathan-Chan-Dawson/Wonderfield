import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

test('Wonderseed answers and expands offline, preserves original work and protects later work', async t => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false },
    esbuild: { jsx: 'automatic' }, optimizeDeps: { noDiscovery: true } });
  t.after(() => server.close());
  const load = path => server.ssrLoadModule('/src/' + path);
  const { seeds, preparedSeed, seedLesson, seedAddition } = await load('services/wonderseed.ts');
  const { questionIdeas } = await load('world/questionIdeas.ts');
  const { reviewed } = await load('services/reviewed.ts');
  const { makeWorld, completeStudyModule, editStop } = await load('study/studyWorld.ts');
  const { revision, applyPatch, undoDiscovery } = await load('world/patch.ts');
  const { savedDiscoveries } = await load('dashboard/DiscoveryJournal.tsx');
  t.mock.method(globalThis, 'fetch', () => assert.fail('Unexpected request'));
  assert.equal(preparedSeed('Why is gravity weaker on the Moon?'), undefined);
  assert.equal(preparedSeed('What if gravity were weaker and I doubled the speed?'), undefined);
  for (const item of seeds) {
    assert.equal(preparedSeed(item.question), item);
    assert.notEqual(item.hint, item.answer);
    assert.deepEqual(seedAddition(item, 5, 'cosmic').modules[0], seedLesson(item));
  }
  for (const topic of ['space', 'python', 'minimax', 'internet', 'brain']) {
    const initial = makeWorld(reviewed(topic, 'quick'), topic);
    const a = initial.modules[0];
    const w = editStop(completeStudyModule(initial, a.id, 51), a.id, a.title, 'Keep this');
    const questions = questionIdeas('', w.expedition.expedition.modules[0], w.title);
    const item = preparedSeed(questions[0]);
    assert.ok(item, questions[0]);
    if (topic === 'space') assert.equal(item.title, 'Weaker gravity');
    const original = JSON.stringify(w);
    const addition = seedAddition(item, w.chart.seed, 'meadow');
    const patch = { requestId: 'b-local', baseRevision: revision(w), worldId: w.id, anchorId: a.id,
      change: { kind: 'expand', question: item.question, addition, authored: true } };
    const next = applyPatch(w, patch);
    assert.equal(JSON.stringify(w), original);
    assert.equal(next.modules.length, w.modules.length + 1, topic);
    assert.equal(applyPatch(next, patch), next);
    assert.equal(next.modules.at(-1).studyNote, undefined);
    const saved = JSON.parse(JSON.stringify(next));
    assert.equal(savedDiscoveries([saved])[0].source, 'Authored lesson');
    assert.deepEqual(saved.history, JSON.parse(original).history);
    assert.equal(saved.modules[0].mastery.firstScore, 51);
    assert.equal(saved.modules[0].studyNote, 'Keep this');
    assert.deepEqual(undoDiscovery(saved).chart, JSON.parse(original).chart);
    const annotated = editStop(saved, patch.requestId, item.title, 'New observation');
    assert.equal(undoDiscovery(annotated), annotated);
    const done = completeStudyModule(saved, patch.requestId);
    assert.equal(undoDiscovery(done), done);
    const withDeck = applyPatch(w, { ...patch, change: { ...patch.change, practice: true } });
    const deck = withDeck.expedition.expedition.modules.at(-1);
    assert.equal(deck.config.cards[0].back, item.answer);
    const withNote = editStop(withDeck, deck.key, deck.title, 'Remember this');
    assert.equal(undoDiscovery(withNote), withNote);
    addition.modules[0].config.introduction = 'Untrusted assertion';
    assert.equal(applyPatch(w, patch), w);
  }
});
