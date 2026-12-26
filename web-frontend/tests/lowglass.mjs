import assert from 'node:assert/strict'
import test from 'node:test'
import { choose, evaluate, initialSurvey, isSurvey, tune } from '../src/lowglass/model.ts'

test('maximize the guaranteed score on the original and unfamiliar trees', () => {
  assert.deepEqual(evaluate(initialSurvey(22).scores), { West: 2, East: 4, best: 4, winner: 'East' })
  assert.deepEqual(evaluate([3, 5, 12, 1]), { West: 3, East: 1, best: 3, winner: 'West' })
  assert.deepEqual(evaluate([-3, -7, -4, -5]), { West: -7, East: -5, best: -5, winner: 'East' })
  assert.deepEqual(evaluate([3, -2, -2, 5]), { West: -2, East: -2, best: -2, winner: 'Either' })
})

test('tuning previews the last pick without awarding discoveries', () => {
  const start = initialSurvey(11)
  const wrong = choose(start, 'West')
  assert.deepEqual(wrong, { ...start, pick: 'West', attempts: 1 })
  const preview = tune(wrong, 7)
  assert.deepEqual(preview, { ...wrong, scores: [8, 7, 4, 6] })
  assert.equal(choose(preview, 'East').reversed, false)
  const reversed = choose(preview, 'West')
  assert.equal(reversed.reversed, true)
  const tie = tune(reversed, 4)
  assert.equal(tie.tied, false)
  for (const side of ['East', 'West']) {
    const picked = choose(tie, side)
    assert.equal(picked.tied, true)
    assert.equal(picked.solved, false)
    const solved = choose(tune(picked, 2), 'East')
    assert.deepEqual(solved, { ...start, pick: 'East', attempts: 4, solved: true, reversed: true, tied: true })
    assert.ok(isSurvey(JSON.parse(JSON.stringify(solved))))
  }
  assert.deepEqual(start, initialSurvey(11))
})

test('the adjustable score is bounded and only the original case earns solved', () => {
  const s = initialSurvey(1)
  assert.equal(choose(tune(s, 1), 'East').solved, false)
  assert.equal(choose(tune(s, 4), 'West').reversed, false)
  for (const [input, expected] of [[-1, 0], [3.7, 4], [10, 9], [NaN, 2], [Infinity, 2]]) {
    assert.deepEqual(tune(s, input), { ...s, scores: [8, expected, 4, 6] })
  }
})

test('saves require exact fields, legal scores, preferences and plausible history', () => {
  const s = initialSurvey(0)
  assert.ok(isSurvey(s))
  assert.ok(isSurvey({ ...s, nickname: 'Ada', lens: true, quiet: true, reducedMotion: true }))
  for (const invalid of [null, [], 'bad', {}, { ...s, extra: true }, { ...s, pick: 'East' },
    { ...s, attempts: 1 }, { ...s, attempts: 1, pick: 'South' }, { ...s, solved: true },
    { ...s, attempts: 1, pick: 'East', solved: true, reversed: true },
    { ...s, seed: -1 }, { ...s, seed: Infinity }, { ...s, attempts: 0.5, pick: 'East' },
    { ...s, nickname: ' ' }, { ...s, nickname: 'a'.repeat(33) }, { ...s, nickname: 'A\nB' },
    { ...s, lens: 1 }, { ...s, quiet: 'false' }, { ...s, reducedMotion: null }]) {
    assert.equal(isSurvey(invalid), false)
  }
  for (const scores of [[8, 2, 4], [8, 2, 4, 6, 0], [9, 2, 4, 6], [8, 2, 6, 4],
    [8, -1, 4, 6], [8, 10, 4, 6], [8, 2.5, 4, 6], [8, '2', 4, 6], [8, NaN, 4, 6]]) {
    assert.equal(isSurvey({ ...s, scores }), false)
  }
})
