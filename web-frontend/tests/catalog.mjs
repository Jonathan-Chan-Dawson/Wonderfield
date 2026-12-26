import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {statusOf} from '../src/utils/world.ts'

test('Vite and Expo ship identical reviewed lessons and quick paths', () => {
  const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))
  for (const name of ['minimax','python','topics']) {
    assert.deepEqual(read('../src/data/reviewed/'+name+'.json'),read('../../expo/shared/'+name+'.json'))
  }
})

test('only prerequisites and legacy dependencies lock a module', () => {
  const modules = [{id:'a'}, {id:'b'}]
  for (const relationship of ['practice','related','prerequisite',undefined]) {
    const edges = [{source:'a',target:'b',relationship}]
    assert.equal(statusOf({modules,edges},modules[1]),['related','practice'].includes(relationship)?'current':'locked')
  }
})
