import assert from 'node:assert/strict'
import test from 'node:test'
import {
  CHALLENGES, chooseRoute, defaultPair, glitchRoutes, keeperGate, keeperReply, lockPolicy, runExperiment, transferBoard,
} from '../src/lowglass/challengesModel.ts'
import { evaluate } from '../src/lowglass/model.ts'

test('practice offers distinct persistent IDs', () => {
  assert.deepEqual(CHALLENGES.map(({ id }) => id), ['keeper', 'transfer', 'disagree', 'glitch'])
})

test('the Keeper moves after the companion and can reply with either equal score', () => {
  assert.deepEqual(keeperGate(0), { name: 'East', pair: [4, 6] })
  assert.deepEqual(keeperReply(keeperGate(0).pair, 0), { given: 4, lowest: 4, correct: true, tie: false })
  assert.deepEqual(keeperReply(keeperGate(0).pair, 1), { given: 6, lowest: 4, correct: false, tie: false })
  assert.deepEqual(keeperGate(1), { name: 'West', pair: [8, 2] })
  assert.equal(keeperReply(keeperGate(1).pair, 1).correct, true)
  for (const outlet of [0, 1]) {
    assert.deepEqual(keeperReply(keeperGate(2).pair, outlet), { given: 4, lowest: 4, correct: true, tie: true })
  }
  assert.equal(keeperGate(3), keeperGate(0))
})

test('the transfer prefers [3,7] over [9,1] and accepts both trails on tie replay', () => {
  const board = transferBoard(0)
  assert.deepEqual(board, { ridge: [3, 7], valley: [9, 1] })
  assert.deepEqual(chooseRoute(board, 'ridge'), { guarantees: { ridge: 3, valley: 1 }, best: 3, correct: true, tie: false })
  assert.equal(chooseRoute(board, 'valley').correct, false)
  for (const route of ['ridge', 'valley']) {
    assert.deepEqual(chooseRoute(transferBoard(1), route), { guarantees: { ridge: 3, valley: 3 }, best: 3, correct: true, tie: true })
  }
  assert.equal(transferBoard(2), board)
})

test('Glitch uses the ordinary crossing rule to correct the faulty claim', () => {
  const result = chooseRoute(glitchRoutes, 'valley')
  assert.deepEqual(result, { guarantees: { ridge: 2, valley: 5 }, best: 5, correct: true, tie: false })
  assert.equal(chooseRoute(glitchRoutes, 'ridge').correct, false)
  assert.deepEqual(evaluate([...glitchRoutes.ridge, ...glitchRoutes.valley]), { West: 2, East: 5, best: 5, winner: 'East' })
})

test('both locked hidden policies distinguish only when their forecasts diverge', () => {
  assert.equal(lockPolicy(0), 'lower')
  assert.equal(lockPolicy(1), 'second')
  assert.equal(lockPolicy(2), lockPolicy(0))
  for (const [round, expected] of [[0, 2], [1, 8]]) {
    const policy = lockPolicy(round)
    assert.deepEqual(runExperiment(defaultPair, policy), { lower: 2, second: 2, observed: 2, distinguishes: false })
    assert.deepEqual(runExperiment([4, 4], policy), { lower: 4, second: 4, observed: 4, distinguishes: false })
    assert.deepEqual(runExperiment([2, 8], policy), { lower: 2, second: 8, observed: expected, distinguishes: true })
    assert.deepEqual(runExperiment([0, 9], policy), { lower: 0, second: 9, observed: round ? 9 : 0, distinguishes: true })
    assert.equal(lockPolicy(round), policy)
  }
})
