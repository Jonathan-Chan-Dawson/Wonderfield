import { useState } from 'react';
import type { Move } from '../common/Thinking';
import type { ExpeditionModule } from '../services/expedition';
import type { LearningModule } from '../types';

type Method = { task: string; check: string; example: string };

// One small authored demonstration per method. The learner's own topic is
// deliberately open-ended. No scoring or hidden inference from private drafts.
export const methods: Record<Move, Method> = {
  like: {
    task: 'Draw two columns. Pair the roles, then predict what changes on both sides.',
    check: 'Name one relationship that breaks the comparison.',
    example: 'A fork splits water between channels. A router can send different packets down different routes. A single packet does not split continuously like water at a fork.',
  },
  through: {
    task: 'Write a familiar action and its result. Repeat the action using only the target vocabulary.',
    check: 'Could someone repeat your reasoning without the familiar setting?',
    example: 'Share 8 counters equally between two trays. Each gets 4. Without trays, find the value of x in 2 × x = 8. Whole counters cannot show every fractional result.',
  },
  reverse: {
    task: 'Begin with an outcome. Reconstruct two plausible histories and plan one observation that separates them.',
    check: 'Which part is still uncertain after seeing the outcome?',
    example: 'A dry channel could mean a closed gate or an empty reservoir. Inspect the water above the gate before choosing a cause.',
  },
  whatif: {
    task: 'Describe the baseline, then write a clearly hypothetical version. Predict one observable difference.',
    check: 'Label which assumptions are imagined and which are established.',
    example: 'In a model with 8 L/s and half diverted, 4 L/s reaches the wheel. If supply halved with the same split, it would get 2 L/s.',
  },
  rule: {
    task: 'Hold the starting values fixed. Change exactly one rule and compare the outcomes.',
    check: 'Could another change explain the difference?',
    example: 'Keep 8 litres and two tanks. Equal shares give 4 and 4. A three-to-one split gives 6 and 2. The total stays 8.',
  },
  extreme: {
    task: 'Try a typical case and a boundary. Sketch what changes at the limit.',
    check: 'Identify the first condition your model can no longer represent.',
    example: 'A full bypass diverts all 8 L/s and leaves zero for the wheel. A 120% diversion would require a second source in this model.',
  },
  mistake: {
    task: 'Make a correction card. Pair a labeled misconception immediately with its correction and a reason.',
    check: 'Add one example that distinguishes the two. Keep the correction visible.',
    example: 'Mistake — doubling a circular orbit radius doubles the period. Correction — around the same star the factor is about 2.83, since the period scales as radius to the power 1.5.',
  },
  backward: {
    task: 'Choose a target and the allowed inputs. Find one solution and replay it forward.',
    check: 'Look for another valid input before calling your answer unique.',
    example: 'To send 4 L/s through the wheel, supply 8 and divert half. Supplying 5 and diverting one fifth also works.',
  },
  pattern: {
    task: 'Lay out three comparable examples. Predict a fourth before checking it.',
    check: 'Write another rule that could fit the first three examples.',
    example: 'For 2, 4, 6, adding two predicts 8. A cycle of three values predicts 2. Observe a fourth value to distinguish those rules.',
  },
  claim: {
    task: 'State the strongest version of a claim, then design a test that could overturn it.',
    check: 'Explain exactly which evidence would change your mind.',
    example: 'Claim under test — more inlet water always increases wheel flow. With a full bypass the wheel gets zero regardless of supply, so the claim needs conditions.',
  },
  connect: {
    task: 'Sketch a connection between two subjects. Carry one action across and describe what fails to transfer.',
    check: 'Give the second subject a new question of its own.',
    example: 'A historian compares copied accounts. A programmer checks where datasets came from. Both can mistake two copies for independent evidence. How would we track edits made by hand?',
  },
};

export function suggestions(anchor: LearningModule, activity: ExpeditionModule | undefined, peers: LearningModule[]) {
  const previous = peers.find((p) => p.id !== anchor.id && p.completed);
  const subject = activity?.type === 'overview' ? activity.config.sections[0].heading
    : activity?.type === 'flashcards' ? activity.config.cards[0].front : anchor.title;
  const topic = subject.slice(0, 110);
  const nearby: [string, Move, string] = anchor.completed
    ? ['Test the idea', 'claim', 'What evidence would change a conclusion about “' + topic + '”?']
    : ['Trace a result', 'reverse', 'Start with an outcome of “' + topic + '”. What are two possible explanations?'];
  const second: [string, Move, string] = previous
    ? ['Connect two ideas', 'connect', 'How does “' + topic + '” connect with “' + previous.title + '”? Where does the comparison fail?']
    : ['Try a variation', 'rule', 'Change one rule in an example of “' + topic + '”. What stays the same?'];
  return [nearby, second];
}

function Split({ mode }: { mode: Move }) {
  const [supply, change] = useState(8);
  const [guess, predict] = useState('');
  const [checked, check] = useState(false);
  const inverse = mode === 'backward';
  const fraction = mode === 'extreme' ? 1 : mode === 'rule' ? .25 : .5;
  const answer = inverse ? 8 : supply * (1 - fraction);
  return <div className="lw-split">
    <p>Local model · A lossless gate diverts {fraction * 100}% of the inlet.
      {inverse ? ' The wheel gets 4 L/s. Reconstruct the inlet.'
        : mode === 'extreme' ? ' Try changing the supply. Can water reach the wheel?'
        : mode === 'rule' ? ' At the original 50% setting, 4 of 8 L/s reached the wheel. Keep the supply fixed.'
        : ' Change supply and predict the flow through the wheel.'}</p>
    {!inverse && mode !== 'rule' && <label>Supply · {supply} L/s
      <input type="range" min="1" max="10" value={supply} onChange={(e) => {
        change(e.target.valueAsNumber); predict(''); check(false);
      }} /></label>}
    <label>{inverse ? 'Inlet' : 'Wheel flow'} in L/s
      <input type="number" min="0" max="10" step=".5" value={guess} onChange={(e) => { predict(e.target.value); check(false); }} />
    </label>
    <button type="button" className="verse-action" disabled={!guess} onClick={() => check(true)}>Check model</button>
    <p role="status">{checked && ((Number(guess) === answer ? 'It balances. ' : 'Compare the split. ') +
      supply + ' × ' + (1 - fraction) + ' = ' + supply * (1 - fraction) + ' L/s through the wheel.')}</p>
  </div>;
}

// Keep worked examples within their subject. Open-ended prompts work everywhere.
const waterFlow = /\b(water flow|flow rate|divert|waterwheel|hydraulics)\b/i;
const exampleContexts: Record<Move, RegExp> = {
  like: /\b(router|packet switching|network routing)\b/i,
  through: /\b(division|fractions?|linear equations?)\b/i,
  reverse: /\b(reservoir|irrigation|water supply)\b/i,
  whatif: waterFlow,
  rule: waterFlow,
  extreme: waterFlow,
  backward: waterFlow,
  mistake: /\b(kepler|orbital period|orbits?)\b/i,
  pattern: /\b(number patterns?|sequences?|arithmetic)\b/i,
  claim: waterFlow,
  connect: /\b(source criticism|data provenance|independent sources)\b/i,
};

export function Practice({ move, topic, question = '' }: { move: Move; topic: string; question?: string }) {
  const [draft, write] = useState('');
  const method = methods[move];
  const relevant = exampleContexts[move].test(question || topic);
  return <details className="lw-practice">
    <summary>Try this method offline</summary>
    <p><strong>{topic}</strong> · {method.task}</p>
    {relevant && ['backward', 'whatif', 'rule', 'extreme'].includes(move) && <Split mode={move} />}
    <label>My working draft
      <textarea value={draft} onChange={(e) => write(e.target.value)} rows={3} maxLength={900} />
    </label>
    <small>Private and ungraded. Clears when you leave this exercise.</small>
    {relevant && <details><summary>Show a worked example</summary><p>{method.example}</p></details>}
    <p>Self-review · {method.check}</p>
  </details>;
}
