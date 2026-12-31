import { useState } from 'react';
import { boards, treeTrace } from '../activities/learningCases';
import { compareBranches, type Scores } from '../activities/studySessions';

export function TreeTrace({ scores, step, move }: { scores: Scores; step: number; move: (step: number) => void }) {
  const lines = treeTrace(scores);
  const { left, right } = compareBranches(scores);
  return <details className="learn-tool" onToggle={e => { if (!e.currentTarget.open) move(-1); }}>
    <summary>Step through the Python decision</summary>
    <p>Read-only example. The highlighted line uses the scores above.</p>
    <ol>{lines.map(([code, result], i) => <li key={i} aria-current={step === i ? 'step' : undefined}>
      <code>{code}</code>{step >= i && ' → ' + result}
    </li>)}</ol>
    <p role="status">{step < 0 ? 'Start with the left reply.' : step === 2
      ? 'Compare the guarantees. max(' + left + ', ' + right + ') = ' + lines[2][1] + '.'
      : 'The opponent can force ' + lines[step][1] + ' on the ' + (step ? 'right' : 'left') + '.'}</p>
    <button type="button" disabled={step < 0} onClick={() => move(step - 1)}>Back</button>
    <button type="button" onClick={() => move(step === 2 ? -1 : step + 1)}>{step === 2 ? 'Reset trace' : 'Step'}</button>
  </details>;
}

export function FreshTree({ original }: { original: Scores }) {
  const available = boards.filter(b => b.join() !== original.join());
  const [index, next] = useState(0);
  const [pick, choose] = useState('');
  const [why, explain] = useState('');
  const [first, commit] = useState('');
  const [feedback, show] = useState('');
  const board = available[index];
  const { left, right, winner } = compareBranches(board);
  const high = Math.max(...board);
  return <details className="learn-tool">
    <summary>Try a new tree on your own</summary>
    <p>Left offers {board[0]} or {board[1]}. Right offers {board[2]} or {board[3]}. You want a high score. Your opponent wants a low one.</p>
    <label>Which move guarantees more?
      <select value={pick} onChange={e => { choose(e.target.value); show(''); }}>
        <option value="">Choose</option><option value="left">Left</option><option value="right">Right</option><option value="unsure">I’m unsure</option>
      </select>
    </label>
    <label>What decides whether you get {high}?
      <select value={why} onChange={e => { explain(e.target.value); show(''); }}>
        <option value="">Choose a reason</option><option value="self">I choose both moves.</option>
        <option value="reply">The opponent chooses the reply.</option><option value="chance">Either reply is equally likely.</option>
        <option value="unsure">I’m unsure.</option>
      </select>
    </label>
    <button type="button" disabled={!pick || !why || !!feedback} onClick={() => {
      const result = pick === winner && why === 'reply' ? 'Both fit.' : pick === winner ? 'Right move. Check who replies.' : 'Compare the lower replies.';
      if (!first) commit(result);
      show(result);
    }}>Check move and reason</button>
    <p role="status">{feedback && feedback + ' The opponent can deny ' + high + '. Left guarantees ' + left + ', right guarantees ' + right + '.'}</p>
    {first && <small>First attempt · {first}</small>}
    {feedback && index + 1 < available.length && <button type="button" onClick={() => {
      next(index + 1); choose(''); explain(''); commit(''); show('');
    }}>Try another board</button>}
  </details>;
}
