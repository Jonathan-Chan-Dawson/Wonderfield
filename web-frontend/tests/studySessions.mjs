import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceRecall,
  checkQuizAnswer,
  compareBranches,
  tieInputs,
  nextQuizQuestion,
  startQuiz,
  startRecall,
} from '../src/activities/studySessions.ts';

test('flashcard misses go to the back and stay in the deck until remembered', () => {
  const initial = startRecall(3);
  assert.strictEqual(advanceRecall(initial, 'remembered'), initial);

  const firstMiss = advanceRecall(advanceRecall(initial, 'reveal'), 'again');
  assert.deepEqual(
    firstMiss.pending.map((card) => card.index),
    [1, 2, 0],
  );
  assert.equal(firstMiss.revealed, false);
  assert.equal(firstMiss.pending[2].returning, true);

  const secondMiss = advanceRecall(advanceRecall(firstMiss, 'reveal'), 'again');
  const thirdRemembered = advanceRecall(advanceRecall(secondMiss, 'reveal'), 'remembered');
  assert.deepEqual(
    thirdRemembered.pending.map((card) => card.index),
    [0, 1],
  );

  const firstMissAgain = advanceRecall(advanceRecall(thirdRemembered, 'reveal'), 'again');
  assert.deepEqual(
    firstMissAgain.pending.map((card) => card.index),
    [1, 0],
  );
  const secondRemembered = advanceRecall(advanceRecall(firstMissAgain, 'reveal'), 'remembered');
  const complete = advanceRecall(advanceRecall(secondRemembered, 'reveal'), 'remembered');
  assert.deepEqual(complete.pending, []);
  assert.strictEqual(advanceRecall(complete, 'reveal'), complete);
});

test('a missed single flashcard is shown face down again', () => {
  const session = advanceRecall(advanceRecall(startRecall(1), 'reveal'), 'again');
  assert.deepEqual(session, { pending: [{ index: 0, returning: true }], revealed: false });
});

test('quiz reviews only misses and preserves the first-pass score after retries', () => {
  const quiz = startQuiz(3);
  assert.strictEqual(checkQuizAnswer(quiz, 1), quiz);
  assert.strictEqual(nextQuizQuestion(quiz), quiz);

  const first = checkQuizAnswer({ ...quiz, choice: 1 }, 1);
  assert.equal(first.firstPassCorrect, 1);
  assert.strictEqual(checkQuizAnswer(first, 1), first);

  const second = nextQuizQuestion(first);
  assert.equal(second.position, 1);
  assert.equal(second.choice, null);
  const third = nextQuizQuestion(checkQuizAnswer({ ...second, choice: 1 }, 0));
  const review = nextQuizQuestion(checkQuizAnswer({ ...third, choice: 0 }, 1));
  assert.equal(review.round, 1);
  assert.deepEqual(review.questions, [1, 2]);
  assert.equal(review.firstPassCorrect, 1);

  const reviewSecond = nextQuizQuestion(checkQuizAnswer({ ...review, choice: 0 }, 0));
  const retry = nextQuizQuestion(checkQuizAnswer({ ...reviewSecond, choice: 0 }, 1));
  assert.equal(retry.round, 2);
  assert.deepEqual(retry.questions, [2]);

  const complete = nextQuizQuestion(checkQuizAnswer({ ...retry, choice: 1 }, 1));
  assert.equal(complete.firstPassCorrect, 1);
  assert.deepEqual(complete.questions, []);
  assert.strictEqual(nextQuizQuestion(complete), complete);
});

test('a perfect quiz shows results without questions to review', () => {
  const answered = checkQuizAnswer({ ...startQuiz(1), choice: 0 }, 0);
  const complete = nextQuizQuestion(answered);
  assert.equal(complete.firstPassCorrect, 1);
  assert.deepEqual(complete.questions, []);
});

test('minimax derives the best guarantee, including ties and changes to a branch', () => {
  assert.deepEqual(compareBranches([8, 2, 4, 6]), { left: 2, right: 4, best: 4, winner: 'right' });
  assert.deepEqual(compareBranches([8, 4, 4, 6]), { left: 4, right: 4, best: 4, winner: 'either' });
  assert.deepEqual(compareBranches([8, 5, 4, 6]), { left: 5, right: 4, best: 5, winner: 'left' });
  assert.deepEqual(compareBranches([-9, -2, -4, -6]), { left: -9, right: -6, best: -6, winner: 'right' });
});

test('work backward accepts every tie input and detects impossible targets', () => {
  for (const fixed of [-9, -3, 0, 4, 9]) {
    for (let target = -9; target <= 9; target++) {
      const answers = tieInputs([fixed, 0, target, 9]);
      for (let x = -9; x <= 9; x++) {
        assert.equal(answers.includes(x), compareBranches([fixed, x, target, 9]).winner === 'either');
      }
    }
  }
});

test('changing the reply rule keeps the original scores and lets the best branch change', () => {
  const scores = Object.freeze([8, 2, 4, 6]);
  assert.deepEqual(compareBranches(scores, true), { left: 8, right: 6, best: 8, winner: 'left' });
  assert.equal(compareBranches(scores).winner, 'right');
});
