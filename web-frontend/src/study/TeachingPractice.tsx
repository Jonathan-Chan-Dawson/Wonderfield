import { useEffect, useRef, useState } from 'react';
import './teachingPractice.css';
import { RuleLab } from './RuleLab';

type Practice = {
  subject: string;
  question: string;
  hints: [string, string];
  answer: string;
  followUp: [string, string];
  transfer: string;
  choices: { label: string; feedback: string }[];
};

// Short, local investigations. Each second hint narrows the first without
// naming the answer. The check changes one detail so recall alone won't work.
const practice: Practice[] = [
  {
    subject: 'Algebra',
    question: 'If 3x + 5 = 20, what is x?',
    hints: [
      'Start at x. Which operation happens last, multiplying by 3 or adding 5?',
      'Undo that last addition on both sides. Now you have the value of three equal groups.',
    ],
    answer:
      'Subtract 5 from both sides to get 3x = 15. Divide both sides by 3 to get x = 5. Check it by putting 5 back in. 3 × 5 + 5 = 20.',
    followUp: [
      'Could I divide first?',
      'Yes, if you divide every term. You get x + 5/3 = 20/3. Subtract 5/3 to get x = 15/3, or 5. Subtracting first avoids the fractions.',
    ],
    transfer:
      'What changes if the equation is 3(x + 5) = 21? What would you undo first to keep the numbers whole?',
    choices: [
      {
        label: 'Subtract 5',
        feedback:
          'The 5 is inside the group. Three copies of that group contain three copies of 5. What acts on the whole group?',
      },
      { label: 'Divide by 3', feedback: 'Yes. Each group is worth 7, so x + 5 = 7 and x = 2.' },
    ],
  },
  {
    subject: 'Poetry',
    question: '“I held\nmy breath.”\n\nWhat does the line break make you wait for?',
    hints: [
      'Stop after “held” and notice what you still want to know.',
      'Ask “held what?” Now read the second line and notice how long the answer took.',
    ],
    answer:
      'You have to cross the line to find out what the speaker held. That wait can feel like holding your own breath. A sentence running across a line break is called enjambment.',
    followUp: [
      'Do I have to pause when I read it?',
      'No. Try it both ways. A pause can build suspense. Reading straight through can make the moment feel urgent. The words support both readings.',
    ],
    transfer: 'Now read “I held my breath.\nThe lock clicked.” What changed at the break?',
    choices: [
      {
        label: 'A sentence ends there',
        feedback: 'Yes. The period closes the thought. The next line begins a new event.',
      },
      {
        label: 'The object is still missing',
        feedback: 'Read just the first line and ask “held what?” Can you already answer?',
      },
    ],
  },
  {
    subject: 'Python',
    question: 'What does list(range(2, 7, 2)) return?',
    hints: [
      'The three inputs are the start, the stopping boundary and the step size.',
      'Start at 2 and keep adding 2. Write a number down only while it is less than 7.',
    ],
    answer: 'It returns [2, 4, 6]. The next number would be 8, past the stopping boundary.',
    followUp: [
      'What if a step lands exactly on the stop?',
      'Python leaves the stop out. With range(2, 6, 2) the step lands on 6, so the list is [2, 4].',
    ],
    transfer: 'Which list comes from list(range(7, 1, -2))?',
    choices: [
      {
        label: '[7, 5, 3, 1]',
        feedback:
          'The step now counts down, but the stop is still excluded. Which entry is exactly the stop?',
      },
      { label: '[7, 5, 3]', feedback: 'Yes. Count down by 2 and keep only values greater than 1.' },
    ],
  },
  {
    subject: 'Evidence',
    question:
      'Two papers describe a parade. Both quote the same witness. How many independent eyewitness accounts do you have?',
    hints: [
      'Trace the parade claim back to whoever actually saw it.',
      'Imagine taking away that witness’s statement. Which eyewitness observations would remain?',
    ],
    answer:
      'One. The papers publish the account twice, but both depend on the same person’s observation. They can agree even if the witness made a mistake.',
    followUp: [
      'Does that make the second paper useless?',
      'It might show how the story spread or how an editor changed the wording. Its value depends on the question you are asking.',
    ],
    transfer: 'Which would give you an independent check on the route the parade took?',
    choices: [
      {
        label: 'A spectator’s own video of the parade',
        feedback:
          'Yes. Check its place and date, then compare the visible streets with the witness’s description.',
      },
      {
        label: 'A translation of the first paper',
        feedback:
          'The language changed, but the observation still came from the same person. Look for evidence gathered separately.',
      },
    ],
  },
];

function PracticeQuestion({ item }: { item: Practice }) {
  const [hints, setHints] = useState(0);
  const [revealed, reveal] = useState(false);
  const [choice, choose] = useState<number>();
  const answer = useRef<HTMLParagraphElement>(null);
  const show = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (revealed) answer.current?.focus();
    else if (hints === 2) show.current?.focus();
  }, [hints, revealed]);
  const selected = choice === undefined ? undefined : item.choices[choice];
  return (
    <>
      <h3>{item.question}</h3>
      <div role="status">
        {item.hints.slice(0, hints).map((hint, index) => (
          <p key={hint}>
            <b>Hint {index + 1}</b> {hint}
          </p>
        ))}
      </div>
      {!revealed ? (
        <div className="wf-practice-row">
          {hints < 2 && (
            <button type="button" onClick={() => setHints(hints + 1)}>
              {hints ? 'Another hint' : 'Get a hint'}
            </button>
          )}
          <button ref={show} type="button" onClick={() => reveal(true)}>
            Show answer
          </button>
        </div>
      ) : (
        <>
          <p ref={answer} tabIndex={-1}>
            <b>Answer</b> {item.answer}
          </p>
          <details>
            <summary>{item.followUp[0]}</summary>
            <p>{item.followUp[1]}</p>
          </details>
          <fieldset>
            <legend>
              <b>Try a new case</b>
              {item.transfer}
            </legend>
            <div className="wf-practice-row">
              {item.choices.map((option, index) => (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={choice === index}
                  onClick={() => choose(index)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p role="status">{selected?.feedback}</p>
          </fieldset>
        </>
      )}
    </>
  );
}

/** Authored examples. No provider, storage, scores or map context. */
export function TeachingPractice() {
  const [index, select] = useState(0);
  const [attempt, reset] = useState(0);
  return (
    <section className="wf-teaching-practice" aria-label="Practice with hints">
      <small>Written examples · No AI requests</small>
      <div className="wf-practice-row">
        <label>
          Subject
          <select value={index} onChange={(event) => select(Number(event.target.value))}>
            {practice.map((item, i) => (
              <option key={item.subject} value={i}>
                {item.subject}
              </option>
            ))}
            <optgroup label="Teach Infinity">
              <option value={practice.length}>Blue glass</option>
              <option value={practice.length + 1}>Algebra rules</option>
            </optgroup>
          </select>
        </label>
        <button type="button" onClick={() => reset(attempt + 1)}>
          Start over
        </button>
      </div>
      {index < practice.length ? (
        <PracticeQuestion key={index + '-' + attempt} item={practice[index]} />
      ) : (
        <RuleLab key={index + '-' + attempt} domain={index === practice.length ? 'glass' : 'algebra'} />
      )}
    </section>
  );
}
