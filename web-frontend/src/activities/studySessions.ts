export type RecallSession = {
  pending: { index: number; returning: boolean }[];
  revealed: boolean;
};

export function startRecall(size: number): RecallSession {
  return {
    pending: Array.from({ length: size }, (_, index) => ({ index, returning: false })),
    revealed: false,
  };
}

export function advanceRecall(
  session: RecallSession,
  action: 'reveal' | 'remembered' | 'again',
): RecallSession {
  const [card, ...remaining] = session.pending;
  if (!card) return session;
  if (action === 'reveal') return { ...session, revealed: true };
  if (!session.revealed) return session;

  // Every unremembered card stays in the queue exactly once.
  return {
    pending: action === 'again' ? [...remaining, { ...card, returning: true }] : remaining,
    revealed: false,
  };
}

export type QuizSession = {
  questions: number[];
  position: number;
  round: number;
  missed: number[];
  firstPassCorrect: number;
  choice: number | null;
  correct: boolean | null;
};

export function startQuiz(size: number): QuizSession {
  return {
    questions: Array.from({ length: size }, (_, index) => index),
    position: 0,
    round: 0,
    missed: [],
    firstPassCorrect: 0,
    choice: null,
    correct: null,
  };
}

export function checkQuizAnswer(session: QuizSession, answer: number): QuizSession {
  const question = session.questions[session.position];
  if (question === undefined || session.choice === null || session.correct !== null) return session;

  const correct = session.choice === answer;
  return {
    ...session,
    correct,
    firstPassCorrect: session.firstPassCorrect + (session.round === 0 && correct ? 1 : 0),
    missed: correct ? session.missed : [...session.missed, question],
  };
}

export function nextQuizQuestion(session: QuizSession): QuizSession {
  if (session.correct === null) return session;

  const answered = { ...session, choice: null, correct: null };
  if (session.position + 1 < session.questions.length) {
    return { ...answered, position: session.position + 1 };
  }

  // Every question still missed is the entire next round. An empty round means completion.
  return {
    ...answered,
    questions: session.missed,
    position: 0,
    round: session.round + 1,
    missed: [],
  };
}

export type Scores = [number, number, number, number];
export type Branch = 'left' | 'right';

export function compareBranches(scores: Scores, helper = false) {
  const reply = helper ? Math.max : Math.min;
  const left = reply(scores[0], scores[1]);
  const right = reply(scores[2], scores[3]);
  const best = Math.max(left, right);
  const winner: Branch | 'either' = left === right ? 'either' : left > right ? 'left' : 'right';
  return { left, right, best, winner };
}

/** Solve backward in the same finite score domain as the slider, including impossibility. */
export function tieInputs([fixed, , a, b]: Scores) {
  const target = Math.min(a, b);
  if (fixed < target) return [];
  // At equality the fixed score caps the reply. Every higher input ties as well.
  if (fixed === target) return Array.from({ length: 10 - target }, (_, i) => target + i);
  return [target];
}
