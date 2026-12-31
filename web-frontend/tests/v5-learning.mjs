import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false } });
after(() => server.close());
const { orbitPath } = await server.ssrLoadModule('/src/activities/orbit.ts');
const { reviewed } = await server.ssrLoadModule('/src/services/reviewed.ts');
const { default: Study } = await server.ssrLoadModule('/src/study/Study.tsx');
const { terms, library } = await server.ssrLoadModule('/src/study/library.ts');

test('fixed launch paths meet the surface, return or escape at the specified energy', () => {
  for (const [key, outcome, far] of [
    ['low','impact',1], ['circle','circle',1], ['fast','ellipse',18/7],
    ['escape','escape',2.75], ['weak','escape',2.75], ['check','ellipse',121/79], ['retry','escape',2.75],
  ]) {
    const { points, outcome: result, speed, gravity } = orbitPath(key);
    assert.equal(result, outcome);
    const radii = points.map(p => Math.hypot(p.x, p.y));
    assert.ok(Math.abs(radii[0]-1) < 1e-8 && points[1].y < 0);
    assert.ok(Math.min(...radii) >= .25-1e-8);
    assert.ok(Math.abs(Math.max(...radii)-far) < 1e-8);
    assert.equal(speed ** 2 >= 2*gravity, outcome === 'escape');
    assert.ok(Math.abs(radii.at(-1) - (key === 'low' ? .25 : outcome === 'escape' ? 2.75 : 1)) < 1e-8);
  }
});

test('reviewed lessons bind by catalog contents, quiet study keeps the reasoning', () => {
  const view = (module, loreEnabled = false) => renderToStaticMarkup(createElement(Study,
    { module, done: false, onDone: assert.fail, loreEnabled }));
  for (const mode of ['quick','full']) {
    const m = reviewed('Space', mode).expedition.modules[0];
    assert.match(view(m), /Orbit lab/);
    assert.match(view(m), /Test a claim/);
    assert.doesNotMatch(view(m), /Zero’s trial/);
    assert.match(view(m,true), /Zero’s trial/);
    assert.doesNotMatch(view({ ...m, key: 'other' }), /Orbit lab/);
    m.config.sections[0].body = 'Different content';
    assert.doesNotMatch(view(m), /Orbit lab/);
  }
  assert.match(view(reviewed('Machine learning','full').expedition.modules[2]), /Graph a straight line/);
  const entries = terms(library([]));
  for (const term of ['orbit','slope','variable']) assert.ok(entries.some(e => e.search === term));
});
