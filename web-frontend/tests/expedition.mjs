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

  const {default: single} = await import('./standalone.json', {with:{type:'json'}})
  const payload = {...wire, modules:[structuredClone(single.module)], connections:[]}
  let source = 'provider'
  fetch.mock.mockImplementation(async (_url, init) => {
    assert.deepEqual(JSON.parse(init.body), {prompt:single.prompt, path:'quick', activity:'flashcards'})
    return Response.json(payload, {headers:{'X-Wonderfield-Source':source}})
  })
  const request = () => service.requestStudyModule(single.prompt, 'flashcards')
  const invalidReply = error => error instanceof service.ExpeditionError && error.code === 'invalid'
  assert.deepEqual(await request(), {module: single.module, origin:'provider'})
  source = 'reviewed'
  await assert.rejects(request(), invalidReply)
  source = 'provider'
  payload.modules[0].config.cards[0].front = 'End-stopped   line'
  await assert.rejects(request(), invalidReply)
  payload.modules = [wire.modules[0]]
  await assert.rejects(request(), invalidReply)
  payload.modules = [single.module,wire.modules[0]]
  await assert.rejects(request(), invalidReply)

  const tides = JSON.parse(readFileSync(new URL('./tides.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''))
  // With no selected stop the one-activity endpoint accepts the question alone.
  // Map position, old stop titles, and even long prompts need no focus metadata.
  const question = 'Why does the Moon return later each day, even though Earth keeps spinning at almost the same speed?'
  const requestCount = fetch.mock.callCount()
  fetch.mock.mockImplementation(async (_url, init) => {
    assert.deepEqual(JSON.parse(init.body), {prompt:question, path:'quick', activity:'overview'})
    return Response.json({...tides, plan:undefined}, {headers:{'X-Wonderfield-Source':'provider'}})
  })
  const preview = await service.requestStudyModule(question, 'overview')
  assert.deepEqual(preview, {module:tides.modules[0], origin:'provider'})
  assert.equal(fetch.mock.callCount(), requestCount + 1)

  const { default: checks } = await import('./teaching.json', {with:{type:'json'}})
  for (const text of [...checks.hintRequests, ...checks.ordinaryRequests]) {
    assert.equal(service.hintOnly(text), checks.hintRequests.includes(text), text)
  }
  const brief = {style:'direct', humor:false, length:'brief'}
  // Rehearse an older server first. The same preference must be forwarded only
  // when all length options are available on the connected API.
  let lengths
  fetch.mock.mockImplementation(async (url, init) => {
    if (url.pathname === '/openapi.json') {
      assert.equal(init.body, undefined)
      return Response.json({components:{schemas:{Guide:{properties:{
        length:lengths && {enum:lengths}
      }}}}})
    }
    assert.deepEqual(JSON.parse(init.body), {
      prompt:question, path:'quick', activity:'overview', guide:{style:'direct',humor:false}
    })
    return Response.json({...tides,plan:undefined}, {headers:{'X-Wonderfield-Source':'provider'}})
  })
  await service.requestStudyAnswer(question, undefined, {guide:brief})
  lengths = ['brief','standard','detailed']
  assert.equal(await service.supportsGuideLength(new AbortController().signal),true)
  for (const [index, [prompt, answer]] of [...checks.blocked, ...checks.allowed].entries()) {
    const module = structuredClone(tides.modules[0])
    module.config.introduction = answer
    fetch.mock.mockImplementation(async (_url, init) => {
      assert.deepEqual(JSON.parse(init.body), {prompt, path:'quick', activity:'overview', guide:brief})
      return Response.json({...tides, plan:undefined, modules:[module]}, {headers:{'X-Wonderfield-Source':'provider'}})
    })
    const ask = () => service.requestStudyAnswer(prompt, undefined, {guide:brief})
    if (index < checks.blocked.length) await assert.rejects(ask(), invalidReply)
    else assert.deepEqual(await ask(), {answer,origin:'provider',
      sections:/one sentence|hint only/i.test(prompt)?[]:module.config.sections})
  }
  const leak = structuredClone(tides.modules[0])
  leak.config.sections[0].example = 'The solution is 42.'
  fetch.mock.mockImplementation(async () => Response.json({...tides,plan:undefined,modules:[leak]},
    {headers:{'X-Wonderfield-Source':'provider'}}))
  await assert.rejects(service.requestStudyAnswer('Just a hint, please.'), invalidReply)
  for (const options of checks.badOptions) {
    const module = structuredClone(wire.modules.find(m=>m.type==='quiz'))
    module.config.questions = module.config.questions.slice(0,2)
    module.config.questions[0] = {prompt:'Choose one',options,answer:0,explanation:'Consider the example.'}
    const response = {...tides, plan:undefined, modules:[module]}
    // Saves keep their original reader. Only fresh provider output gets the extra checks.
    assert.doesNotThrow(()=>service.parseExpedition(JSON.parse(JSON.stringify(response))))
    fetch.mock.mockImplementation(async () => Response.json(response,{headers:{'X-Wonderfield-Source':'provider'}}))
    await assert.rejects(service.requestStudyModule('Review', 'quiz'), invalidReply)
  }

  const focus = { intent:'expand', activity:'overview', anchorId:'overview-1', title:'Our Solar System',
    topic:'The Secrets of Space', revision:0, requestId:'b-lake-01' }
  const expand = () => service.requestExpeditionResult('How do lunar days differ?', 'quick',
    undefined, undefined, { wonderverse:true, focus })
  let reply = tides
  fetch.mock.mockImplementation(async (_url, init) => {
    assert.deepEqual(JSON.parse(init.body).focus, focus)
    return Response.json(reply, { headers:source ? { 'X-Wonderfield-Source':source } : {} })
  })
  assert.deepEqual(await expand(), { expedition:tides, origin:'provider' })
  for (source of ['reviewed', '']) await assert.rejects(expand(), invalidReply)
  source = 'provider'
  focus.activity = 'quiz'
  await assert.rejects(expand(), invalidReply)
  focus.activity = 'overview'
  reply = { ...tides, plan:undefined }
  await assert.rejects(expand(), invalidReply)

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
