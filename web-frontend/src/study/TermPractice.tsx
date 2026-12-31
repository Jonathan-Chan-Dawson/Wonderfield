import { useState } from 'react';
import { Trace } from './StudyTools';
import { OrbitLab } from './OrbitLab';
import { LineLab } from './LineLab';

const examples = {
  orbit: {
    contrast: 'A stone dropped straight down feels gravity too. It hits the surface.',
    question: 'What keeps the Moon missing Earth?',
    choices: ['There is no gravity there.', 'It has enough sideways speed.'],
    correct: 1,
    reason: 'Earth pulls the Moon inward while the Moon keeps moving sideways.',
    tool: OrbitLab,
  },
  variable: {
    contrast: 'In score = 5, score is a name. The number 5 is the value.',
    question: 'After score = 5 and bonus = score, which name changes when you set score = 7?',
    choices: ['Only score', 'Both names'],
    correct: 0,
    reason: 'Assigning 7 to score leaves bonus referring to 5.',
    tool: Trace,
  },
  slope: {
    contrast: 'In y = 2x + 5, the 5 is the starting height at x = 0. The slope is 2.',
    question: 'If x goes from 3 to 4, how much does y change?',
    choices: ['It rises by 5.', 'It rises by 2.'],
    correct: 1,
    reason: 'The outputs are 11 and 13. The intercept cancels when you subtract.',
    tool: LineLab,
  },
};

export function TermPractice({ term }: { term: string }) {
  const [answer, choose] = useState<number>();
  if (term !== 'orbit' && term !== 'variable' && term !== 'slope') return null;
  const { contrast, question, choices, correct, reason, tool: Tool } = examples[term];
  return <section className="term-practice">
    <p>{contrast}</p>
    <details>
      <summary>Check your understanding</summary>
      <p>{question}</p>
      {choices.map((label, i) => <button key={label} type="button" aria-pressed={answer === i}
        onClick={() => choose(i)}>{label}</button>)}
      <p role="status">{answer !== undefined && (answer === correct ? 'That fits. ' : 'Try again. ') + reason}</p>
    </details>
    <Tool />
  </section>;
}
