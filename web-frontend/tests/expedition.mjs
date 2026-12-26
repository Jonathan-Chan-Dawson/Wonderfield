import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { ExpeditionError, parseExpedition, requestExpedition } from '../src/services/expedition.ts'

const sample = file => JSON.parse(readFileSync(new URL('../../expo/shared/' + file + '.json', import.meta.url), 'utf8'))
const invalid = error => error instanceof ExpeditionError && error.code === 'invalid'

test('the reviewed catalog survives round trips for every supported module and relationship', () => {
  for (const topic of ['minimax', 'python']) {
    const wire = sample(topic)
    assert.deepEqual(parseExpedition(wire), wire)
  }
  const wire = sample('minimax')
  const cards = wire.modules.find(module => module.type === 'flashcards').config.cards
  cards[0].explanation = 'Tries to maximize the guaranteed score.'
  assert.deepEqual(parseExpedition(wire).modules.find(module => module.type === 'flashcards').config.cards, cards)
})

test('rejects duplicate keys, missing endpoints, wrong answers, unknown types and malformed scores', () => {
  const mutations = [
    wire => { wire.modules[0].key = wire.modules[1].key },
    wire => { wire.connections[0].target = 'missing' },
    wire => { wire.connections[0].target = wire.connections[0].source },
    wire => { wire.connections[0].relationship = 'reward' },
    wire => { wire.modules[4].config.questions[0].answer = 3 },
    wire => { wire.modules[4].config.questions[0].options = ['same', ' same '] },
    wire => { wire.modules[4].config.questions[0].answer = '0' },
    wire => { wire.modules[2].type = 'script' },
    wire => { wire.modules[3].config.scores = [8, 2, '4', 6] },
    wire => { wire.modules[3].config.scores = [8, 2, 4, 10] },
    wire => { wire.modules[3].config.answer = 6 },
  ]
  for (const mutate of mutations) {
    const wire = sample('minimax')
    mutate(wire)
    assert.throws(() => parseExpedition(wire), invalid)
  }
  assert.throws(() => parseExpedition(null), invalid)
})

test('a missing production endpoint and invalid input fail without a request', async () => {
  await assert.rejects(requestExpedition('Python', 'quick'), error => error.code === 'unconfigured')
  await assert.rejects(requestExpedition(' ', 'quick'), error => error.code === 'input')
  const cancellation = AbortSignal.abort(new DOMException('Cancelled', 'AbortError'))
  await assert.rejects(requestExpedition('Python', 'quick', cancellation), { name: 'AbortError' })
})

test('Vite development requests use the v1 body, report provenance and keep service errors safe', async t => {
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    define: { 'import.meta.env.VITE_API_URL': JSON.stringify('') },
    server: { middlewareMode: true, hmr: false, ws: false },
  })
  t.after(() => server.close())
  const service = await server.ssrLoadModule('/src/services/expedition.ts')
  const wire = sample('minimax')
  const fetch = t.mock.method(globalThis, 'fetch', async (endpoint, options) => {
    assert.equal(endpoint.href, 'http://localhost:8000/api/v1/worlds/generate')
    assert.equal(options.method, 'POST')
    assert.deepEqual(JSON.parse(options.body), { prompt: 'minimax', path: 'full' })
    return Response.json(wire, { headers: { 'X-Wonderfield-Source': 'reviewed' } })
  })
  assert.deepEqual(await service.requestExpeditionResult(' minimax ', 'full'), { expedition: wire, origin: 'reviewed' })
  const guide = { style: 'clumsy', humor: false }
  fetch.mock.mockImplementation(async (_url, init) => {
    assert.deepEqual(JSON.parse(init.body), { prompt: 'space', path: 'quick', guide })
    return Response.json(wire, { headers: { 'X-Wonderfield-Source': 'provider' } })
  })
  assert.equal((await service.requestExpeditionResult('space','quick',undefined,guide)).origin,'provider')
  fetch.mock.mockImplementation(async () => Response.json(wire))
  assert.equal((await service.requestExpeditionResult('minimax', 'full')).origin, 'unknown')

  for (const [status, code] of [[422, 'unsupported'], [504, 'timeout'], [503, 'unavailable']]) {
    fetch.mock.mockImplementation(async () => new Response('upstream private details', { status }))
    await assert.rejects(service.requestExpedition('minimax', 'quick'), error =>
      error.code === code && !error.message.includes('private details'),
    )
  }
  for (const code of ['quota','busy','invalid','setup','incomplete']) {
    fetch.mock.mockImplementation(async () => new Response('private details',{status:502,headers:{'X-Wonderfield-Error':code}}))
    await assert.rejects(service.requestExpedition('topic','full'), e=>e.code===code&&!e.message.includes('private details'))
  }
  fetch.mock.mockImplementation(async () => new Response('not json'))
  await assert.rejects(service.requestExpedition('minimax', 'quick'), error => error.code === 'invalid')
  fetch.mock.mockImplementation(async () => { throw new TypeError('Network failure') })
  await assert.rejects(service.requestExpedition('minimax', 'quick'), error => error.code === 'unavailable')

  fetch.mock.mockImplementation((_url, { signal }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  }))
  const controller = new AbortController()
  const pending = service.requestExpedition('minimax', 'quick', controller.signal)
  controller.abort(new DOMException('Cancelled', 'AbortError'))
  await assert.rejects(pending, { name: 'AbortError' })

  t.mock.timers.enable({ apis: ['setTimeout'] })
  try {
    const slow = service.requestExpedition('minimax', 'quick')
    t.mock.timers.tick(45_000)
    await assert.rejects(slow, error => error.code === 'timeout')
  } finally {
    t.mock.timers.reset()
  }
})
