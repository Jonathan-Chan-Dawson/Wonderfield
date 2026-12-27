import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bypassWheel, evidence, observe, parseVillageState, questionFor, restore,
  saveDesign, saveJournal, sighting, waterBudget,
} from '../src/world/living/state.ts';

const clean = { version: 1, wheel: 'idle', observations: [] };

test('old and malformed settlement records default safely and independently', () => {
  for (const raw of [null, 2, [], undefined, {}, { ...clean, version: 2, wheel: 'flowing' }])
    assert.deepEqual(parseVillageState(raw), clean);
  const state = parseVillageState({
    ...clean, wheel: true, observations: ['house', null, 'house', 'constructor', '__proto__', 'ring'],
    workshop: { journal: 'x'.repeat(1201), wheel: { flow: 2.1, bypass: -1 } },
    html: 'never copy', xp: 90,
  });
  assert.deepEqual(state, { ...clean, observations: ['house', 'ring'] });
  assert.deepEqual(evidence(state, false), ['house']);
  assert.deepEqual(evidence(state, true), ['house', 'ring']);
  assert.equal(observe(state, 'house'), state);
  assert.equal(parseVillageState({ ...clean, workshop: { journal: 'x'.repeat(1200) } }).workshop.journal.length, 1200);
});

test('all 110 settings conserve water and only feasible settings restore the wheel', () => {
  for (let flow = 1; flow <= 10; flow++) {
    for (let bypass = 0; bypass <= 10; bypass++) {
      const design = { flow, bypass };
      const { channel, reeds, problem } = waterBudget(design);
      assert.equal(channel + reeds, flow);
      assert.equal(!problem, channel >= 3 && channel <= 6 && reeds >= 2);
      const next = restore(clean, design);
      if (problem) assert.equal(next, clean);
      else assert.deepEqual(next, { version: 1, wheel: 'flowing', observations: ['wheel'], workshop: { wheel: design } });
    }
  }
  for (const flow of [0, 11, NaN, 8.5, '8']) assert.equal(restore(clean, { flow, bypass: 5 }), clean);
  assert.equal(restore(clean, { flow: 8, bypass: 4.5 }), clean);
});

test('a saved draft is independent of restoration, learner writing and the reversible bypass', () => {
  const draft = Object.freeze({ flow: 8, bypass: 5 });
  const book = saveJournal(observe(clean, 'shelf'), '<i>private</i>');
  const live = restore(book, draft);
  const change = saveDesign(live, { flow: 1, bypass: 10 });
  assert.equal(change.wheel, 'flowing');
  assert.equal(change.workshop.journal, '<i>private</i>');
  assert.deepEqual(parseVillageState(JSON.parse(JSON.stringify(change))), change);
  assert.deepEqual(bypassWheel(change), { ...change, wheel: 'idle' });
  assert.deepEqual(saveJournal(change, '  ').workshop, { wheel: { flow: 1, bypass: 10 } });
  assert.equal(book.wheel, 'idle');
  assert.equal(clean.observations.length, 0);
});

test('questions and wildlife respond to the site without including private text', () => {
  const journal = saveJournal(clean, 'private observation');
  for (let seed = 0; seed < 20; seed++) {
    assert.equal(sighting(seed, true), sighting(seed, true));
    assert.notEqual(sighting(seed, true), sighting(seed, false));
  }
  assert.notEqual(questionFor('dock', journal), questionFor('dock', observe(journal, 'shelf')));
  for (const kind of ['house', 'dock', 'wildlife', 'station', 'observatory', 'wheel', 'ring']) {
    assert.doesNotMatch(questionFor(kind, journal), /private/);
    assert.match(questionFor(kind, journal), /\?$/);
  }
});
