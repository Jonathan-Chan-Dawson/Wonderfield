import { useState } from 'react';
import { examples, type Case } from '../data/reviewed/learningExamples';
import type { Plan } from '../services/expedition';
import { CountLab, MotionLab } from './SmallLabs';

export function CasePlayer({ cases }: { cases: Case[] }) {
  const [index, go] = useState(0);
  const [answer, choose] = useState('');
  const [first, record] = useState('');
  const [draft, write] = useState('');
  const [question, correct, other, reason] = cases[index];
  const choices = (question.length + index) % 2 ? [other,correct] : [correct,other];
  return <section>
    <p>{question}</p>
    {[...choices, 'I’m unsure'].map(choice => <button key={choice} type="button" aria-pressed={answer === choice}
      onClick={() => { if (!first) record(choice); choose(choice); }}>{choice}</button>)}
    <p role="status">{answer && (answer === correct ? 'That fits. ' : 'Check the evidence. ') + reason}</p>
    {answer && <>
      {first !== answer && <small>First response · {first}</small>}
      <details><summary>Defend or revise your answer</summary>
        <label>State a claim and point to one specific detail that supports it.
          <textarea maxLength={500} value={draft} onChange={e => write(e.target.value)}/></label>
        <small>Compare your claim and evidence with the explanation. Private, ungraded and temporary.</small>
      </details>
      {index+1 < cases.length && <button type="button" onClick={() => {
        go(index+1); choose(''); record(''); write('');
      }}>Try a different case</button>}
    </>}
  </section>;
}

export function subjectFor(plan: Plan | undefined, key: string) {
  if (!plan || !/^w-(archipelago|hub|journey|tree)-/.test(plan.id)) return;
  const region = plan.regions.find(r => /^topic-\d+$/.test(r.id) && r.conceptIds[0] === key);
  if (!region) return;
  const name = region.title.trim().toLowerCase();
  if (['physics', 'constant speed'].includes(name)) return 'Physics';
  if (['computer science', 'python', 'python loops'].includes(name)) return 'Counting loop';
  return Object.keys(examples).find(n => n.toLowerCase() === name);
}

export function SubjectPractice({plan, moduleKey}: {plan?: Plan; moduleKey: string}) {
  const subject = subjectFor(plan, moduleKey);
  if (!subject) return null;
  return <details className="learn-tool">
    <summary>Try a local example · {subject}</summary>
    {subject === 'Physics' ? <MotionLab/> : subject === 'Counting loop' ? <CountLab/> :
      <CasePlayer key={subject} cases={examples[subject]}/>}
  </details>;
}
