import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';

const fixture = JSON.parse(readFileSync(new URL('infinity-guide.json', import.meta.url)));
const server = await createServer({
  configFile: false,
  esbuild: { jsx: 'automatic' },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false },
});
test.after(() => server.close());
const guide = await server.ssrLoadModule('/src/services/guide.ts');
const { example } = await server.ssrLoadModule('/src/common/CustomizeInfinity.tsx');
const { requestStudyModule, teachingSupport } = await server.ssrLoadModule('/src/services/expedition.ts');

test('every axis changes the same authored example independently', () => {
  for (const [key, values] of Object.entries({
    ...guide.axes,
    length: ['brief', 'standard', 'detailed'],
    style: ['coach', 'rival', 'clumsy'],
    humor: [true, false],
  })) {
    const versions = values.map((v) => example({ ...guide.defaults, [key]: v }));
    assert.equal(new Set(versions).size, values.length, key);
  }
});

test('old personalities survive migration and blocked storage retains session edits', async (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  for (const style of ['direct', 'clumsy', 'rival']) {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: () => JSON.stringify({ style, humor: true, tone: 'invalid' }),
      },
    });
    assert.deepEqual(guide.preferences(), {
      ...guide.defaults,
      style,
      humor: true,
      approach: style === 'direct' ? 'direct' : 'adaptive',
    });
  }
  const isolated = await server.ssrLoadModule('/src/services/guide.ts?blocked');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw Error('blocked');
    },
  });
  assert.equal(isolated.saveGuide(fixture), false);
  assert.deepEqual(isolated.preferences(), fixture);
});

test('mixed choices reach a standalone request only after capability confirmation', async (t) => {
  guide.saveGuide(fixture);
  const fields = Object.fromEntries(
    Object.entries(guide.axes).map(([key, values]) => [key, { anyOf: [{ enum: values }] }]),
  );
  fields.length = { enum: ['brief', 'standard', 'detailed'] };
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (_, init) => {
    if (!init.body) return Response.json({ components: { schemas: { Guide: { properties: fields } } } });
    sent.push(JSON.parse(init.body));
    return new Response('', { status: 503 });
  });
  const send = () =>
    assert.rejects(
      requestStudyModule('What is Python?', 'overview', undefined, { guide: fixture }),
      (e) => e.code === 'unavailable',
    );
  await send();
  assert.deepEqual(sent[0].guide, fixture);
  fields.tone = { enum: ['calm'] };
  await teachingSupport(new AbortController().signal);
  await send();
  const expected = { ...fixture };
  delete expected.tone;
  assert.deepEqual(sent[1].guide, expected);
  assert.equal(sent[1].prompt, 'What is Python?');
});
