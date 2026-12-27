import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  esbuild: { jsx: 'automatic' },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false },
});
test.after(() => vite.close());
const { default: MapOverlay, MapLabel } = await vite.ssrLoadModule('/src/map/ui/MapOverlay.tsx');
const idle = () => {};
const actions = Object.fromEntries([
  'Back', 'Details', 'Journal', 'Satchel', 'Settings', 'Explore', 'Place', 'Discover',
  'Guide', 'Places', 'Recenter', 'ZoomIn', 'ZoomOut',
].map(name => ['on' + name, idle]));
const render = props => renderToStaticMarkup(createElement(MapOverlay, { ...actions, title: 'Lake & sky', ...props }));
const stop = { id: 'lake', title: 'Summer', type: 'Lesson', number: 4, onOpen: idle, onClose: idle };

test('map controls have one active action and no persistent stop or progress panel', () => {
  for (const mode of ['explore', 'place', 'discover']) {
    const html = render({ mode });
    assert.equal(html.match(/aria-pressed="true"/g)?.length, 1);
    assert.equal(html.match(/aria-pressed="true"[^>]*>.*?<\/svg>(\w+)<\/button>/)?.[1].toLowerCase(), mode);
    assert.match(html, /Lake &amp; sky · World details/);
    assert.match(html, /Zoom in/);
    assert.doesNotMatch(html, /role="dialog"|XP/);
  }
});

test('Field Kit and Place share a Beacon hint without changing their short names', () => {
  const html = render({});
  const id = html.match(/id="([^"]+)" class="sr-only">Place the Wonder Beacon anywhere on the map\./)?.[1];
  assert.ok(id);
  const names = [...html.matchAll(/aria-describedby="([^"]+)"[^>]*>.*?<\/svg>([\w ]+)<\/button>/g)]
    .filter(([, ref]) => ref === id).map(([, , name]) => name);
  assert.deepEqual(names, ['Field Kit', 'Place']);
});

test('a selected discovery replaces the dock and exposes only actions available for the stop', () => {
  const html = render({ selected: { ...stop, saved: true, onPlace: idle } });
  assert.match(html, /Lesson · Stop 4/);
  assert.match(html, /Saved in your Discovery Journal/);
  assert.match(html, /Open lesson/);
  assert.match(html, /Place here/);
  assert.doesNotMatch(html, /Map actions|>Infinity</);
  const cards = render({ selected: { ...stop, type: 'Flashcards' } });
  assert.match(cards, /Open flashcards/);
  assert.doesNotMatch(cards, /Saved in|Place here|Open lesson/);
});

test('map labels leave activation to the marker and escape learner content', () => {
  const html = renderToStaticMarkup(createElement(MapLabel, { kind: 'beacon' }, '<Lake>'));
  assert.match(html, /&lt;Lake&gt;/);
  assert.doesNotMatch(html, /button|tabindex|<Lake>/);
});

const { DiscoverHere, FieldKit, atlasFrame } = await vite.ssrLoadModule('/src/map/ui/FieldTools.tsx');
test('the kit and question composer support either entry order without automatic generation', () => {
  const kit = renderToStaticMarkup(createElement(FieldKit, { onClose: idle, onPlace: idle }, 'My notes'));
  assert.match(kit, /Wonder Beacon.*Place on map.*My notes/);
  const compose = props => renderToStaticMarkup(createElement(DiscoverHere, {
    question: 'Why is the sky blue?', onQuestion: idle, onCancel: idle, onMove: idle,
    onConfirm: assert.fail, ...props,
  }));
  assert.match(compose({ placed: false }), /Choose location/);
  assert.match(compose({ placed: true, provider: false, onCheck: idle }), /Live AI unavailable.*Check again.*disabled=""[^>]*>Preview lesson/);
  assert.match(compose({ placed: true, provider: 'xKiro' }), /Live AI · xKiro.*Cancel.*Move.*Preview lesson/);
});

test('the atlas fits a custom point beyond land and ignores invalid coordinates', () => {
  const [x, y, width, height] = atlasFrame({ x: -10, y: -5, width: 20, height: 10 },
    [undefined, { x: NaN, y: 0 }, { x: -301.75, y: 201.5 }]);
  assert.ok(x < -301.75 && y < -5 && x + width > 10 && y + height > 201.5);
});
