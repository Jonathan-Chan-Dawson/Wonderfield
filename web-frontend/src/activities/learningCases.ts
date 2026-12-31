import { compareBranches, type Scores } from './studySessions';

function bounded(n: number, min: number, max: number) {
  if (!Number.isInteger(n) || n < min || n > max) throw new RangeError('Outside the prepared example');
  return n;
}

// Each frame represents the state after the highlighted line, including loop tests.
export function countingFrames(start: number, step: number, repeats: number) {
  bounded(start, 0, 5);
  bounded(step, 1, 3);
  bounded(repeats, 1, 6);
  const frames = [{ line: 1, total: start, note: 'Set the initial total.' }];
  for (let i = 0; i < repeats; i++) {
    const total = start + i * step;
    frames.push({ line: 2, total, note: 'Start iteration ' + (i + 1) + '.' });
    frames.push({ line: 3, total: total + step, note: total + ' + ' + step + ' = ' + (total + step) });
  }
  const total = start + step * repeats;
  return [...frames, { line: 2, total, note: 'No iterations remain.' }, { line: 4, total, note: 'Print ' + total + '.' }];
}

export function track(speed: number, time: number) {
  return bounded(speed, 1, 10) * bounded(time, 1, 10);
}

export function probe(speed: number, time: number) {
  const fixed = bounded(speed, 3, 4) * bounded(time, 0, 2);
  return { fixed, ship: fixed - 3 * time };
}

export function treeTrace(scores: Scores) {
  const { left, right, best } = compareBranches(scores);
  return [
    ['left = min(' + scores.slice(0, 2).join(', ') + ')', left],
    ['right = min(' + scores.slice(2).join(', ') + ')', right],
    ['best = max(left, right)', best],
  ] as const;
}

export const boards: Scores[] = [[7, 3, 9, 2], [6, 1, 5, 3]];
