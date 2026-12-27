import { useEffect, useRef, useState } from 'react';
import { OpticalBench, screenUnder } from './BlueGlass';

type Domain = 'glass' | 'algebra';
type Rule = 'first' | 'second' | 'third';
const rules: Rule[] = ['first', 'second', 'third'];
const unknown = 'Not enough information';

// Model inputs are fixed by the activity. Learner choices never become executable text.
function glassCase(lamp?: 'Red' | 'Red + blue') {
  const bands = lamp === 'Red' ? ['red'] : lamp ? ['red', 'blue'] : [];
  return {
    question: lamp
      ? 'The lamp now supplies ' + lamp.toLowerCase() + ' light. What reaches the screen?'
      : 'You cannot see which lamp is on. What reaches the screen?',
    result: lamp ? screenUnder(lamp) : unknown,
    predict: (rule: Rule) => {
      if (!lamp) return unknown;
      const transmitted =
        rule === 'first'
          ? bands.map(() => 'blue')
          : rule === 'second'
            ? bands.filter((color) => color === 'blue')
            : bands.filter((color) => color !== 'red' && color !== 'green');
      return transmitted.length ? 'Blue spot' : 'Dark';
    },
    options: ['Blue spot', 'Dark', unknown],
    why:
      lamp === 'Red'
        ? 'The red lamp supplies no blue. The filter cannot make blue light.'
        : lamp
          ? 'The lamp already supplies blue. The blue passes through and the red is blocked.'
          : 'We need to know whether the lamp supplies blue. The color of the glass alone cannot tell us.',
  };
}

function equation(a: number, b: number, c?: number) {
  return {
    question: 'What is x in ' + a + 'x ' + (b < 0 ? '− ' : '+ ') + Math.abs(b) + ' = ' + (c ?? '□') + '?',
    result: c === undefined ? unknown : String((c - b) / a),
    predict: (rule: Rule) =>
      c === undefined
        ? unknown
        : String(rule === 'first' ? c / a : rule === 'second' ? (c - b) / a : c / a - b / a),
    options: ['5', '7', unknown],
    why:
      c === undefined
        ? 'The right side is missing. Different totals give different values of x.'
        : b < 0
          ? 'Add 4 to both sides to get 2x = 14. Check by substitution. 2 × 7 − 4 = 10.'
          : 'Substitute each guess. 3 × 6 + 6 = 24, while 3 × 4 + 6 = 18.',
  };
}

const lessons = {
  glass: {
    start: 'Why does white light make a blue spot?',
    scope: 'Ideal filter · White light contains red, green and blue. Real glass may leak other colors.',
    rules: {
      first: 'The glass turns every color into blue.',
      second: 'Only blue light already in the lamp passes.',
      third: 'Remove red and green. Whatever remains passes.',
    },
    distinguish:
      'All three rules predict blue under white light. A pure red lamp separates the first rule from the others.',
    help: 'Imagine three tickets marked R, G and B. A gate admits only B. If you start with R alone, is there a B ticket to admit?',
    hint: 'First list the colors the lamp supplies. Leave the filter out of that step.',
    answer:
      'This filter passes blue light already present in the source. It blocks red and green. A red lamp alone leaves the screen dark.',
    test: glassCase('Red'),
    missing: glassCase(),
    fresh: glassCase('Red + blue'),
  },
  algebra: {
    start: 'For 3x = 12, x is 4. How would you solve ax + b = c?',
    scope: 'The number a is never zero. A square means a value is missing.',
    rules: {
      first: 'Divide c by a. Ignore b.',
      second: 'Subtract b from c, then divide by a.',
      third: 'Divide every term by a, then subtract b/a.',
    },
    distinguish: 'Each rule gives 4 when b is zero. Let’s see what changes with a nonzero b.',
    help: 'Picture three identical boxes and six loose counters, 18 counters in all. Set aside the loose ones. How many counters are inside all three boxes together?',
    hint: 'Check whether each step acts on the entire left side.',
    answer:
      'Subtracting b first and dividing every term first both work. Keep both sides equal. Ignoring b works only when b is zero.',
    test: equation(3, 6, 18),
    missing: equation(4, 2),
    fresh: equation(2, -4, 10),
  },
};

type Stage = 'predict' | 'choose' | 'review' | 'compare' | 'missing' | 'fresh';

/** A learner selects a fixed rule and can revise it. No grades, profile or saved answers. */
export function RuleLab({ domain }: { domain: Domain }) {
  const lesson = lessons[domain];
  const [stage, go] = useState<Stage>(domain === 'glass' ? 'predict' : 'choose');
  const [initial, predict] = useState('');
  const [rule, setRule] = useState<Rule>();
  const [guess, setGuess] = useState('');
  const [help, setHelp] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const active = useRef(false);
  useEffect(() => {
    if (active.current) heading.current?.focus();
  }, [stage]);
  function advance(next: Stage) {
    active.current = true;
    setGuess('');
    setHelp(false);
    go(next);
  }
  const check = stage === 'fresh' ? lesson.fresh : lesson.missing;
  const predicted = rule && lesson.test.predict(rule);
  const selecting = stage === 'choose';
  return (
    <>
      <h3 ref={heading} tabIndex={-1}>
        {stage === 'predict'
          ? 'White light shines through blue glass. What do you expect on the screen?'
          : selecting
            ? lesson.start
            : stage === 'review'
              ? 'What Infinity understood'
              : stage === 'compare'
                ? lesson.test.question
                : check.question}
      </h3>
      {stage === 'predict' && (
        <div className="wf-practice-row">
          {['Blue spot', 'White spot', 'Dark', 'Not sure'].map((value) => (
            <button
              type="button"
              key={value}
              onClick={() => {
                predict(value);
                advance('choose');
              }}
            >
              {value}
            </button>
          ))}
        </div>
      )}
      {selecting && (
        <>
          {initial && <p>First prediction · {initial}</p>}
          {domain === 'glass' && <OpticalBench lamp="White" />}
          <small>{lesson.scope}</small>
          <p>Teach Infinity by choosing a rule to test. These are written choices.</p>
          <div className="wf-rule-list">
            {rules.map((id) => (
              <button
                type="button"
                key={id}
                onClick={() => {
                  setRule(id);
                  advance('review');
                }}
              >
                {lesson.rules[id]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setRule(undefined);
                advance('review');
              }}
            >
              Another idea or unsure
            </button>
          </div>
        </>
      )}
      {stage === 'review' && (
        <>
          <p>{rule ? lesson.rules[rule] : 'No rule selected. Compare the possibilities before deciding.'}</p>
          <p>{lesson.distinguish}</p>
          <button type="button" onClick={() => advance('compare')}>
            {domain === 'glass' ? 'Test the red lamp' : 'Test 3x + 6 = 18'}
          </button>
        </>
      )}
      {stage === 'compare' && (
        <>
          {domain === 'glass' && <OpticalBench lamp="Red" />}
          <div className="wf-rule-result">
            <p>
              {rule ? (
                <>
                  <b>Your rule predicts</b> {predicted}
                </>
              ) : (
                <>
                  The first rule predicts {lesson.test.predict('first')}. The other two predict{' '}
                  {lesson.test.predict('second')}.
                </>
              )}
            </p>
            <p>
              <b>{domain === 'glass' ? 'Model result' : 'Checked value'}</b> {lesson.test.result}
            </p>
            {rule && domain === 'glass' && (
              <p>
                {
                  {
                    first:
                      'Turning red into blue would make a spot even with the red lamp. The screen stayed dark.',
                    second: 'You checked what the lamp supplied before deciding what could pass.',
                    third: 'Your rule removes red. With only red coming in, nothing remains.',
                  }[rule]
                }
              </p>
            )}
            <p>{lesson.test.why}</p>
          </div>
          {predicted === lesson.test.result ? (
            <button type="button" onClick={() => advance('missing')}>
              Try without the rule
            </button>
          ) : (
            <button type="button" onClick={() => advance('choose')}>
              {rule ? 'Revise my rule' : 'Choose a rule'}
            </button>
          )}
          <details>
            <summary>Explain another way</summary>
            <p>{lesson.help}</p>
          </details>
        </>
      )}
      {(stage === 'missing' || stage === 'fresh') && (
        <>
          <div className="wf-practice-row">
            {check.options.map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={guess === value}
                onClick={() => setGuess(value)}
              >
                {value}
              </button>
            ))}
          </div>
          <p role="status">
            {guess &&
              (guess === check.result
                ? 'Yes. ' + check.why
                : stage === 'missing'
                  ? 'Could two different inputs fit what you know?'
                  : 'Try checking your prediction against the new input.')}
          </p>
          {guess === check.result ? (
            stage === 'missing' ? (
              <button type="button" onClick={() => advance('fresh')}>
                Try a fresh case
              </button>
            ) : (
              <button type="button" onClick={() => advance('choose')}>
                Test another rule
              </button>
            )
          ) : help ? (
            <p>{lesson.hint}</p>
          ) : (
            <button type="button" onClick={() => setHelp(true)}>
              Get a hint
            </button>
          )}
        </>
      )}
      {(stage === 'review' || (stage === 'compare' && predicted === lesson.test.result)) && (
        <button type="button" onClick={() => advance('choose')}>
          Change rule
        </button>
      )}
      <details key={stage}>
        <summary>Show explanation</summary>
        <p>{lesson.answer}</p>
      </details>
    </>
  );
}
