import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chart, key, project, bridges, neighbors, nearestPlot } from '../src/map/generation/chart.ts';

// The chart generator only reads module keys and relationships.
function chain(length) {
  return {
    modules: Array.from({ length }, (_, i) => ({ key: 'm' + i })),
    connections: Array.from({ length: length - 1 }, (_, i) => ({ source: 'm' + i, target: 'm' + (i + 1) })),
  };
}

test('expansion preserves painted tiles, plots and roads through JSON reload, including pre-owner saves', () => {
  for (let seed = 0; seed < 20; seed++) {
    const start = chart(chain(5), seed);
    const legacy = JSON.parse(JSON.stringify(start));
    legacy.tiles.forEach((t) => delete t.owner);
    const original = structuredClone(start);
    const grown = chart(chain(6), seed, start, 'm4');
    const migrated = chart(chain(6), seed, legacy, 'm4');
    assert.deepEqual(start, original);
    assert.ok(legacy.tiles.every((t) => !t.owner));
    assert.deepEqual(migrated, grown);
    assert.deepEqual(grown.tiles.slice(0, start.tiles.length), start.tiles);
    assert.deepEqual(grown.plots.slice(0, start.plots.length), start.plots);
    assert.deepEqual(grown.roads.slice(0, start.roads.length), start.roads);
    assert.ok(grown.tiles.some((t) => t.owner === 'm5'));
    assert.ok(start.tiles.every((t) => nearestPlot(t, start.plots).id === t.owner));
    const again = chart(chain(7), seed, JSON.parse(JSON.stringify(grown)), 'm5');
    assert.deepEqual(again.tiles.slice(0, grown.tiles.length), grown.tiles);
  }
});

test('new bridge decks have two opposite banks and stay clear of landmark signs', () => {
  let crossings = 0;
  for (let seed = 0; seed < 20; seed++) {
    const start = chart(chain(5), seed);
    const map = chart(chain(6), seed, start, 'm4');
    const tiles = new Map(map.tiles.map((t) => [key(t), t]));
    const stream = map.tiles.filter((t) => t.river).sort((a, b) => a.r - b.r);
    const outlet = stream.at(-1);
    assert.ok(outlet && !tiles.has(key({ q: outlet.q, r: outlet.r + 1 })));
    stream.slice(1).forEach((t, i) => {
      assert.ok(neighbors(t).some((n) => key(n) === key(stream[i])));
      assert.ok(t.height < stream[i].height);
    });
    for (const road of map.roads) {
      road.forEach((t, i) => {
        if (!tiles.get(key(t)).river) return;
        const a = road[i - 1],
          b = road[i + 1];
        assert.ok(!tiles.get(key(a)).river && !tiles.get(key(b)).river);
        assert.equal(a.q + b.q, 2 * t.q);
        assert.equal(a.r + b.r, 2 * t.r);
        crossings++;
      });
    }
    for (const deck of bridges(map)) {
      const { x, y } = project(deck);
      for (const p of map.plots) {
        const step = project(p);
        assert.ok(Math.abs(x - step.x) >= 134 || y - step.y <= -165 || y - step.y >= 115);
      }
    }
  }
  assert.ok(crossings > 0);
});
