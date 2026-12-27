import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup as markup } from 'react-dom/server';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, ws: false } });
test.after(() => server.close());
const { ShoreDetail } = await server.ssrLoadModule('/src/world/living/ShoreDetail.tsx');
// Render SVG fragments in their actual namespace, including paint servers.
const render = node => markup(h('svg', null, node)).slice(5, -6);
const sprite = h('svg', { width: 100, 'data-sprite': 'original' });
const piece = (art, clue) => h(ShoreDetail, { art, width: 100, clue }, sprite);

test('decorations preserve each painted piece and create no controls or motion', () => {
  for (let art = 0; art <= 8; art++) {
    const markup = render(piece(art));
    assert.equal(markup.split(render(sprite)).length, 2);
    assert.doesNotMatch(markup, /<animate|tabindex|<a |<use |<text|<title/i);
    if ([3, 4, 5, 8].includes(art)) assert.equal(markup, render(sprite));
    else assert.match(markup, /pointer-events="none"/);
    if (art !== 4) assert.equal(markup, render(piece(art, true)));
  }
});

test('only the opted-in observatory has stopped hands', () => {
  const marked = render(piece(4, true));
  assert.match(marked, /rotate\(102\)/);
  assert.match(marked, /rotate\(128\.5\)/);
  assert.equal(render(piece(4, false)), render(sprite));
});

test('two settlements share no paint or mask identifiers', () => {
  const markup = render(h('svg', null, ...[1, 7, 1, 7].map(art => piece(art))));
  const ids = [...markup.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  const refs = [...markup.matchAll(/url\(#([^)]+)\)/g)].map(m => m[1]);
  assert.ok(refs.length >= 4);
  for (const ref of refs) assert.ok(ids.includes(ref));
});
