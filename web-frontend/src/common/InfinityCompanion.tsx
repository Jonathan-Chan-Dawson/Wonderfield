import { useRef, useState } from 'react';
import type { World } from '../types';
import InfinityBot from './InfinityBot';
import { checkQuizAnswer, startQuiz, type Scores } from '../activities/studySessions';
import {
  type Companion, type Trial, defaultCompanion, journalRows, practiceFor, routeTrial, storeCompanion,
} from './companionModel';
import './companion.css';
import { useZero } from '../map/ui/Missions';

function PracticeCopy({ sample, scores, story }: { sample: Trial; scores?: Scores; story: boolean }) {
  const [helper, switchRule] = useState(false);
  const trial = scores ? routeTrial(scores, helper) : sample;
  const [choice, choose] = useState<number>();
  const [hint, showHint] = useState(false);
  const [playing, play] = useState(false);
  const [left, leave] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const result = choice === undefined ? undefined :
    checkQuizAnswer({ ...startQuiz(1), choice }, trial.answer).correct;
  const name = story ? 'Zero’s trial' : 'Practice';
  return <section className="wf-mini-trial">
    <button type="button" ref={button} aria-expanded={playing} onClick={() => {
      choose(undefined);
      showHint(false);
      leave(playing);
      play(!playing);
    }}>
      {playing ? 'Leave practice' : name + ' · ' + trial.title}
    </button>
    {playing && <>
      <div className="wf-companion-line">
        {story && <InfinityBot zero size={36} />}
        <span>{story ? 'Zero · Optional challenge' : 'Practice copy'} · No score</span>
      </div>
      <p>{trial.problem}</p>
      <div className="wf-companion-actions" role="group" aria-label="Practice choices">
        {trial.choices.map((value, index) =>
          <button type="button" key={value} aria-pressed={choice === index}
            onClick={() => choose(index)}>{value}</button>)}
      </div>
      {choice === undefined && (hint ? <p role="status">{trial.cue}</p> :
        <button type="button" onClick={() => showHint(true)}>One hint</button>)}
      {choice !== undefined && <p role="status">
        <strong>{result ? 'That fits. ' : 'Check the reasoning. '}</strong>{trial.reason}
      </p>}
      {scores && choice !== undefined && <button type="button" onClick={() => {
        choose(undefined);
        showHint(false);
        switchRule(!helper);
        button.current?.focus();
      }}>{helper ? 'Try with a rival' : 'Change one rule · try with a partner'}</button>}
      <button type="button" onClick={() => {
        leave(true);
        play(false);
        button.current?.focus();
      }}>Leave and see why</button>
    </>}
    {left && <p role="status"><b>Explanation</b> · {trial.reason}</p>}
  </section>;
}

function Journal({ world, open }: { world: World; open: (id: string) => void }) {
  const [search, setSearch] = useState('');
  const rows = journalRows(world).filter(row =>
    [row.question, row.title].some(value => value?.toLowerCase().includes(search.trim().toLowerCase())));
  return <details>
    <summary>Journal · {world.title}</summary>
    <label>Search saved questions and activities
      <input type="search" value={search} onChange={e => setSearch(e.target.value)} />
    </label>
    {!rows.length && <p>{search ? 'No matching entries.' : 'Your saved questions and completed activities will appear here.'}</p>}
    {rows.map(row => <div key={row.id}>
      <button type="button" onClick={() => open(row.id)}>{row.title}</button>
      {row.question && <p>{row.question}</p>}
      <small>{row.source} · {row.completed ? 'Completed' : 'Saved'}
        {row.first !== undefined && ' · First attempt ' + row.first + '%'}</small>
    </div>)}
  </details>;
}

type Props = {
  world: World;
  subject: string;
  scores?: Scores;
  settings: Companion;
  change: (next: Companion) => void;
  open: (id: string) => void;
  quiet: boolean;
  cue?: string;
};

export default function InfinityCompanion({ world, subject, scores, settings, change, open, quiet, cue }: Props) {
  const { intensity } = useZero(world);
  const [notice, report] = useState('');
  const [expanded, expand] = useState(false);
  const silent = quiet || settings.style === 'quiet';
  function edit(patch: Partial<Companion>) {
    report('Using this choice until you close Wonderseed.');
    change({ ...settings, ...patch });
  }
  return <details className="wf-companion" onToggle={event => expand(event.currentTarget.open)}>
    <summary>
      <span className="wf-companion-line">
        {!silent && <InfinityBot mood={expanded ? 'happy' : 'curious'} size={36} />}
        Infinity · {settings.style === 'coach' ? 'Coach' : settings.style === 'direct' ? 'Direct' : 'Quiet'}
      </span>
    </summary>
    {expanded && <>
      <details>
        <summary>Teaching preferences</summary>
        <p>For prepared answers on this device</p>
        <label>Response style
          <select value={settings.style} onChange={e => edit({ style: e.target.value as Companion['style'] })}>
            <option value="direct">Direct · answer first</option>
            <option value="coach">Coach · hint first</option>
            <option value="quiet">Quiet · help on request</option>
          </select>
        </label>
        {settings.style === 'coach' && cue && <p>Sample hint · {cue}</p>}
        <label><input type="checkbox" checked={settings.examples}
          onChange={e => edit({ examples: e.target.checked })} /> Show examples with answers</label>
        <label><input type="checkbox" checked={settings.followups}
          onChange={e => edit({ followups: e.target.checked })} /> Suggest related questions</label>
        <div className="wf-companion-actions">
          <button type="button" onClick={() => report(storeCompanion(settings)
            ? 'Preferences saved on this device.' : 'Storage unavailable. Using these settings for this session.')}>
            Remember preferences
          </button>
          <button type="button" onClick={() => {
            change({ ...defaultCompanion });
            report(storeCompanion() ? 'Preferences forgotten.' : 'Could not clear saved preferences. Check browser storage.');
          }}>Forget preferences</button>
        </div>
        <p role="status">{notice}</p>
      </details>
      <Journal world={world} open={open} />
      <PracticeCopy sample={practiceFor(subject)} scores={scores} story={!silent && (intensity === 'Standard' || intensity === 'Chaos')} />
    </>}
  </details>;
}
