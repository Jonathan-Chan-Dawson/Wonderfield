import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

test('AI Off blocks every generation path and health checks, including a stale open panel', async (t) => {
  const vite = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  t.after(() => vite.close());
  const { requestExpeditionResult, providerAvailable } = await vite.ssrLoadModule(
    '/src/services/expedition.ts',
  );
  const { setPreferences, liveAIEnabled } = await vite.ssrLoadModule('/src/hooks/usePreferences.ts');
  assert.equal(liveAIEnabled(), true);
  const network = t.mock.method(globalThis, 'fetch', async () => {
    throw Error('Unexpected request');
  });
  setPreferences({ liveAI: false });
  assert.equal(liveAIEnabled(), false);
  assert.equal(await providerAvailable(new AbortController().signal), false);
  for (const options of [undefined, { wonderverse: true }, { wonderverse: true, focus: { intent: 'ask' } }]) {
    await assert.rejects(
      requestExpeditionResult('How does light travel?', 'full', undefined, undefined, options),
      /off in Settings/,
    );
  }
  assert.equal(network.mock.callCount(), 0);
});

test('an older preference save defaults to on request and a second tab can turn it off', async (t) => {
  const { liveAIEnabled } = await import('../src/services/aiPermission.js');
  let data = '{"quiet":true}';
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => data } });
  t.after(() => {
    if (old) Object.defineProperty(globalThis, 'localStorage', old);
    else delete globalThis.localStorage;
  });
  assert.equal(liveAIEnabled(), true);
  data = '{"liveAI":false}';
  assert.equal(liveAIEnabled(), false);
});

test('length controls require all three server options and only read the public schema', async (t) => {
  const vite = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  t.after(() => vite.close());
  const { supportsGuideLength } = await vite.ssrLoadModule('/src/services/expedition.ts');
  const values = ['brief', 'standard'];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.pathname, '/openapi.json');
    assert.equal(options.body, undefined);
    return Response.json({
      components: {
        schemas: {
          Guide: {
            properties: {
              length: { anyOf: [{ enum: values }, { type: 'null' }] },
            },
          },
        },
      },
    });
  });
  const signal = new AbortController().signal;
  assert.equal(await supportsGuideLength(signal), false);
  values.push('detailed');
  assert.equal(await supportsGuideLength(signal), true);
});

test('shared tutoring cases enforce the FastAPI boundary before a request', async (t) => {
  const vite = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  t.after(() => vite.close());
  const service = await vite.ssrLoadModule('/src/services/expedition.ts');
  const { default: cases } = await import('./tutoring.json', { with: { type: 'json' } });
  const posts = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.pathname === '/openapi.json') {
      const fields = Object.fromEntries(
        ['approach', 'tone', 'creativity', 'challenge', 'length'].map((key) => [
          key,
          { enum: cases.valid.map((v) => v.guide?.[key]) },
        ]),
      );
      return Response.json({
        components: {
          schemas: {
            Guide: { properties: fields },
            Request: {
              properties: { activity: {}, context: {}, strategy: { enum: ['example', 'step', 'contrast'] } },
            },
          },
        },
      });
    }
    posts.push(JSON.parse(init.body));
    return new Response('', { status: 503 });
  });
  const send = ({ prompt, path, guide, ...options }) =>
    service.requestExpeditionResult(prompt, path, undefined, guide, options);
  for (const entry of cases.invalid) await assert.rejects(send(entry));
  assert.equal(posts.length, 0);
  for (const entry of [...cases.legacy, ...cases.valid]) {
    await assert.rejects(send(entry), (e) => e.code === 'unavailable');
    assert.deepEqual(posts.at(-1), entry);
  }
});

// The simulated server changes its public schema between requests. A preference
// saved by a newer client must not invalidate a legacy world request.
test('partial teaching support is per field, and an unsupported retry never becomes a plain POST', async (t) => {
  const vite = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  t.after(() => vite.close());
  const service = await vite.ssrLoadModule('/src/services/expedition.ts');
  const guide = {
    style: 'direct',
    humor: false,
    approach: 'guided',
    tone: 'warm',
    challenge: 'gentle',
    creativity: 'grounded',
    length: 'brief',
  };
  const request = { activity: {}, context: {}, strategy: { anyOf: [{ enum: ['contrast'] }] } };
  const fields = {
    approach: { enum: ['guided', 'direct', 'adaptive'] },
    tone: { enum: ['calm'] },
    challenge: { enum: ['gentle'] },
  };
  const posts = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.pathname === '/openapi.json')
      return Response.json({
        components: {
          schemas: {
            Request: { properties: request },
            Guide: { properties: fields },
          },
        },
      });
    posts.push(JSON.parse(options.body));
    return new Response('', { status: 503 });
  });
  const schema = () => service.teachingSupport(new AbortController().signal);
  assert.deepEqual((await schema()).strategies, ['contrast']);
  const ask = (strategy, context = 'A visible excerpt') =>
    service.requestStudyAnswer('Just a hint', undefined, { guide, context, strategy });
  await assert.rejects(ask('example'));

  assert.equal(posts.length, 0);
  await assert.rejects(ask('contrast'), (e) => e.code === 'unavailable');
  assert.deepEqual(posts[0].guide, {
    style: 'direct',
    humor: false,
    approach: 'guided',
    challenge: 'gentle',
  });
  assert.equal(posts[0].strategy, 'contrast');
  await assert.rejects(ask('contrast', ''), (e) => e.code === 'unavailable');
  assert.ok(!('context' in posts.pop()));
  for (const key of Object.keys(request)) delete request[key];
  for (const key of Object.keys(fields)) delete fields[key];
  const old = await schema();
  assert.equal(old.standalone, false);
  assert.deepEqual(old.strategies, []);
  await assert.rejects(ask('contrast'));
  assert.equal(posts.length, 1);
  await assert.rejects(
    service.requestExpeditionResult('Learn color', 'quick', undefined, guide, { wonderverse: true }),
  );
  assert.deepEqual(posts[1].guide, { style: 'direct', humor: false });
  assert.equal(posts.length, 2);
});
