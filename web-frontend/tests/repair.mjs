import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false },
});
test.after(() => server.close());
const { DiscoveryFollowup, nextRepair } = await server.ssrLoadModule('/src/world/DiscoveryFollowup.tsx');

test('retry changes approach before a prerequisite, with no score or history input', () => {
  assert.equal(nextRepair().strategy, 'example');
  assert.equal(nextRepair('example', 1).strategy, 'step');
  assert.equal(nextRepair('contrast', 1).strategy, 'step');
  assert.equal(nextRepair('step', 1).strategy, 'contrast');
  assert.match(nextRepair('step', 2).note, /simpler/);
});

test('unsupported hosts offer no AI controls, supported controls remain optional', () => {
  const props = { question: 'Why?', answer: 'Initial', hint: true, onRequest: assert.fail };
  const render = (strategies) =>
    renderToStaticMarkup(createElement(DiscoveryFollowup, { ...props, strategies }));
  assert.equal(render(undefined), '');
  assert.equal(render([]), '');
  assert.match(render(['step']), /Check my thinking/);
  assert.doesNotMatch(render(['step']), /textarea|Request AI explanation/);
});
