import test from 'node:test';
import assert from 'node:assert/strict';
import { chart } from '../src/lowglass/terrain.ts';
import { evaluate } from '../src/lowglass/model.ts';

test('each seeded chart is replayable and offers three distinct outcomes', () => {
  for (let seed = 0; seed < 300; seed++) {
    const places = chart(seed);
    assert.deepEqual(places, chart(seed));
    assert.equal(new Set(places.map(p=>p.theme.place)).size,3);
    assert.deepEqual(places.map(p=>evaluate(p.scores).winner).sort(), ['East','Either','West']);
    assert.ok(places.every(p=>p.scores.every(n=>n>=0 && n<=9)));
  }
});
