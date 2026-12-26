import assert from 'node:assert/strict'
import test from 'node:test'
import { orders, schedule } from '../src/counter/model.ts'

test('arrival order keeps simultaneous tickets in order and runs them without interruption', () => {
  assert.deepEqual(schedule(orders, 'fcfs'), {
    slices: [
      { id: 'A', start: 0, end: 6 },
      { id: 'B', start: 6, end: 7 },
      { id: 'C', start: 7, end: 9 },
    ],
    timings: [
      { id: 'A', firstWait: 0, wait: 0, finish: 6 },
      { id: 'B', firstWait: 6, wait: 6, finish: 7 },
      { id: 'C', firstWait: 7, wait: 7, finish: 9 },
    ],
    length: 9,
    totalWait: 13,
  })
})

test('round robin exposes the difference between first wait and total wait', () => {
  assert.deepEqual(schedule(orders, 'round-robin', 2), {
    slices: [
      { id: 'A', start: 0, end: 2 },
      { id: 'B', start: 2, end: 3 },
      { id: 'C', start: 3, end: 5 },
      { id: 'A', start: 5, end: 7 },
      { id: 'A', start: 7, end: 9 },
    ],
    timings: [
      { id: 'A', firstWait: 0, wait: 3, finish: 9 },
      { id: 'B', firstWait: 2, wait: 2, finish: 3 },
      { id: 'C', firstWait: 3, wait: 3, finish: 5 },
    ],
    length: 9,
    totalWait: 8,
  })
})

test('changing turns conserves work and matches arrival order when every job fits', () => {
  const first = schedule(orders, 'fcfs')
  for (const quantum of [1, 2, 3, 4, 6]) {
    const run = schedule(orders, 'round-robin', quantum)
    assert.equal(run.length, first.length)
    for (const { id, work } of orders) {
      assert.equal(run.slices.filter(slice => slice.id === id).reduce((total, slice) => total + slice.end - slice.start, 0), work)
    }
    assert.equal(run.slices.every(slice => slice.end - slice.start <= quantum), true)
  }
  assert.deepEqual(schedule(orders, 'round-robin', 6), first)
})

test('late arrivals at a turn boundary join before the preempted job', () => {
  const late = [
    { id: 'A', arrival: 1, work: 3 },
    { id: 'B', arrival: 3, work: 1 },
    { id: 'C', arrival: 7, work: 1 },
  ]
  const run = schedule(late, 'round-robin', 2)
  assert.deepEqual(run.slices, [
    { id: null, start: 0, end: 1 },
    { id: 'A', start: 1, end: 3 },
    { id: 'B', start: 3, end: 4 },
    { id: 'A', start: 4, end: 5 },
    { id: null, start: 5, end: 7 },
    { id: 'C', start: 7, end: 8 },
  ])
  assert.deepEqual(run.timings, [
    { id: 'A', firstWait: 0, wait: 1, finish: 5 },
    { id: 'B', firstWait: 0, wait: 0, finish: 4 },
    { id: 'C', firstWait: 0, wait: 0, finish: 8 },
  ])
  assert.equal(run.totalWait, 1)
})

test('round robin rejects invalid time slices', () => {
  for (const quantum of [-1, 0, 1.5, Infinity, NaN]) {
    assert.throws(() => schedule(orders, 'round-robin', quantum), RangeError)
  }
})
