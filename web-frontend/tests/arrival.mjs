import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

test('entrance matches the starting plot, even when the plan lists another region first', async t => {
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  t.after(() => server.close());
  const { arrivalBiome } = await server.ssrLoadModule('/src/map/render/WorldArrival.tsx');
  assert.equal(arrivalBiome({ id: 'legacy' }), 'meadow');
  const chart = { seed: 4, plots: [{ id: 'home' }] };
  assert.equal(arrivalBiome({ chart }), 'frost');
  const home = { conceptIds: ['home'], biome: 'toString' };
  const regions = [{ conceptIds: ['other'], biome: 'meadow' }, home];
  const world = { chart, expedition: { expedition: { plan: { regions } } } };
  assert.equal(arrivalBiome(world), 'frost');
  for (const biome of [
    'meadow', 'frost', 'basalt', 'ancient', 'volcano', 'desert', 'cosmic',
    'fungal', 'machine', 'sunken', 'arcane', 'sky', 'wilds', 'mirror',
  ]) {
    home.biome = biome;
    assert.equal(arrivalBiome(world), biome);
  }
});
