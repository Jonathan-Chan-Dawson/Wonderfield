import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createServer} from 'vite'
import {FEATURED} from '../src/data/discover.ts'
import {statusOf} from '../src/utils/world.ts'

test('Vite and Expo ship identical reviewed lessons and quick paths', () => {
  const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))
  for (const name of ['minimax','python','topics']) {
    assert.deepEqual(read('../src/data/reviewed/'+name+'.json'),read('../../expo/shared/'+name+'.json'))
  }
})

test('featured prompts open reviewed quick and full paths offline', async t => {
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
  })
  t.after(() => server.close())
  const {reviewed} = await server.ssrLoadModule('/src/services/reviewed.ts')
  t.mock.method(globalThis, 'fetch', () => assert.fail('The reviewed catalog should work without an API'))

  const expected = {
    code: ['Python Fundamentals', 'Learn Python from scratch'],
    brain: ['Human Psychology', 'How does the brain learn?'],
    cpu: ['Machine Learning', 'How does machine learning work?'],
    rocket: ['The Secrets of Space', 'How do planets stay in orbit?'],
    globe: ['How the Internet Works', 'How does the internet work?'],
  }
  for (const {icon, prompt} of FEATURED) {
    const [title, question] = expected[icon]
    for (const [path, size] of [['quick', 3], ['full', 5]]) {
      const result = reviewed(prompt, path)
      assert.equal(result.origin, 'reviewed')
      const {expedition} = result
      assert.equal(expedition.title, title)
      assert.deepEqual(reviewed(question, path), result)
      assert.equal(expedition.modules.length, size)
      assert.equal(new Set(expedition.modules.map(module => module.key)).size, size)

      if (icon === 'code') continue
      const types = path === 'quick'
        ? ['overview', 'flashcards', 'quiz']
        : ['overview', 'flashcards', 'overview', 'flashcards', 'quiz']
      assert.deepEqual(expedition.modules.map(module => module.type), types)
      assert.deepEqual(expedition.connections, expedition.modules.slice(1).map(({key}, index) => ({
        source: expedition.modules[index].key, target: key, relationship: 'practice',
      })))
      const cards = expedition.modules.filter(module => module.type === 'flashcards').flatMap(module => module.config.cards)
      const {questions} = expedition.modules.at(-1).config
      assert.equal(questions.length, size)
      for (const item of questions) {
        const card = cards.find(card => card.front === item.options[item.answer])
        assert.ok(card)
        assert.ok(item.prompt.includes(card.back))
      }
    }
  }

  assert.equal(reviewed('Teach me minimax in Python', 'quick').expedition.title, 'Minimax in Python')
  assert.equal(reviewed('Explain the mini-max algorithm', 'full').expedition.title, 'Minimax in Python')
  for (const prompt of ['Weather patterns', 'Loops in JavaScript', 'Coding in Ruby', 'Game trees in general', 'Learn Pythonista']) {
    assert.equal(reviewed(prompt, 'quick'), undefined, prompt)
  }
})

test('only prerequisites and legacy dependencies lock a module', () => {
  const modules = [{id:'a'}, {id:'b'}]
  for (const relationship of ['practice','related','prerequisite',undefined]) {
    const edges = [{source:'a',target:'b',relationship}]
    assert.equal(statusOf({modules,edges},modules[1]),['related','practice'].includes(relationship)?'current':'locked')
  }
})
