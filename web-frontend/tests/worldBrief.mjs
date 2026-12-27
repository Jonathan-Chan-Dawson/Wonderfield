import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({ configFile: false, esbuild: { jsx: 'automatic' }, optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false } });
test.after(() => vite.close());
const { WorldBrief } = await vite.ssrLoadModule('/src/dashboard/WorldBrief.tsx');
const { reviewed } = await vite.ssrLoadModule('/src/services/reviewed.ts');
const show = props => renderToStaticMarkup(createElement(WorldBrief, {
  question: 'Why do planets orbit?', source: 'ai', live: 'xKiro', size: 'standard',
  submit: assert.fail, edit: assert.fail, ...props,
}));

test('a local brief shows the question and offers only backed sizes', () => {
  const draft = show({ buildWorld: assert.fail });
  assert.match(draft, /Why do planets orbit\?/);
  assert.match(draft, /5 starting activities · 1 area/);
  assert.doesNotMatch(draft, /Large|Massive/);
  const extended = show({ areaCounts: { large: 4, massive: 36 }, size: 'massive' });
  assert.match(extended, /5 starting activities · 36 connected areas/);
  assert.match(extended, /Large.*Massive/);
  assert.match(show({ size: 'small' }), /3 starting activities · 1 area/);
});
test('the reviewed brief describes real catalog activities and handles unavailable sources', () => {
  const match = reviewed('Python', 'full').expedition;
  const local = show({ source: 'catalog', question: 'Python', match });
  assert.ok(local.includes(match.objective));
  assert.ok(local.includes(match.modules[0].title));
  assert.match(local, /Open reviewed preview/);
  assert.doesNotMatch(local, /Generate with AI/);
  assert.match(show({ source: 'catalog', off: true }), /No reviewed match/);
  assert.match(show({ live: false }), /Check again/);
});
