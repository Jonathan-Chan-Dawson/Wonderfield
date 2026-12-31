import assert from 'node:assert/strict';
import test from 'node:test';
import { chart, contour, key } from './chart.ts';
import { families, familyOf, landmarkFor } from './regions.ts';

test('each subject has a recognizable family and uses the shared lesson roles', () => {
  const examples = {
    lexicon: 'Poetry', plane: 'Geometry', wilds: 'Biology', frontier: 'Planets in orbit',
    machine: 'Python loops', ancient: 'Ancient history', republic: 'Economics', dreams: 'Music',
  };
  assert.equal(Object.keys(families).length, 8);
  for (const [family, title] of Object.entries(examples)) {
    assert.equal(familyOf('meadow', { title }), family);
    assert.equal(landmarkFor('overview', family, true), 'relay');
    assert.equal(landmarkFor('overview', family, false), families[family].landmark);
    assert.equal(landmarkFor('quiz', family, false), 'trial');
    assert.equal(landmarkFor('minimax', family, false), 'workshop');
  }
});

test('the rounded coast closes the first corner, including disjoint patches', () => {
  const path = contour([{ q: 0, r: 0 }, { q: 4, r: 3 }]);
  assert.equal(path.match(/Q/g).length, 12);
  assert.equal(path.match(/Z/g).length, 2);
  assert.equal(contour([]), '');
});

test('twenty clustered landmarks remain connected and existing locations survive growth', () => {
  const network = (count) => {
    const modules = Array.from({ length: count }, (_, i) => ({ key: 'activity-' + i }));
    return {
      modules,
      connections: modules.slice(1).map(({key}, i) => ({source: modules[i].key, target: key})),
      plan: {regions: ['machine','wilds','sky','ancient'].map((biome, i) => ({
        id: biome, biome, conceptIds: modules.slice(i * 5, i * 5 + 5).map(m => m.key),
      }))},
    };
  };
  for (const seed of [17, 831, 1406]) {
    const prior = chart(network(19), seed);
    const copy = JSON.parse(JSON.stringify(prior));
    const grown = chart(network(20), seed, copy, 'activity-18');
    assert.deepEqual(copy, prior);
    assert.deepEqual(grown.plots.slice(0,19), prior.plots);
    assert.deepEqual(grown.roads.slice(0,prior.roads.length), prior.roads);
    assert.equal(new Set(grown.plots.map(key)).size,20);
    const reachable = new Set([key(grown.plots[0])]);
    for (const road of grown.roads) {
      assert.ok(road.some(p => reachable.has(key(p))));
      road.forEach(p => reachable.add(key(p)));
    }
    assert.ok(grown.plots.every(p => reachable.has(key(p))));
  }
});
