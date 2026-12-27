import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false } });
const { ventOffset } = await server.ssrLoadModule('/src/map/art/ventOffset.ts');
const { neighbors, project } = await server.ssrLoadModule('/src/map/generation/chart.ts');
await server.close();

test('a single vent clears every approach and stays fixed across reload and later roads', () => {
  for (const site of [{q: 4, r: -8}, {q: -5, r: 6}]) {
    const origin = project(site);
    for (const from of neighbors(site)) {
      const route = [3, 2, 1, 0].map(i => ({
        q: site.q + i * (from.q - site.q), r: site.r + i * (from.r - site.r),
      }));
      const offset = ventOffset([route], site);
      assert.deepEqual(ventOffset([structuredClone(route), [site, from]], site), offset);
      assert.ok(Math.abs(offset.x) > 75 && offset.y + 40 <= 8);
      // Include road shadow and the renderer's small vertical curve.
      for (let i = 0; i <= 90; i++) {
        const x = (project(from).x - origin.x) * i / 30;
        const y = (project(from).y - origin.y) * i / 30;
        assert.ok(Math.abs(x - offset.x) > 58 || Math.abs(y - offset.y) > 52);
      }
    }
  }
});
