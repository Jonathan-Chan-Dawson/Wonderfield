import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  GitFork,
  Lightbulb,
  PencilLine,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react';
import {
  advanceRecall,
  checkQuizAnswer,
  compareBranches,
  nextQuizQuestion,
  startQuiz,
  startRecall,
  tieInputs,
  type Branch,
  type Scores,
} from '../activities/studySessions';
import { Engraving, instrument } from './Instrument';
import { Investigation, Lookup } from './StudyTools';
import { OrbitLab } from './OrbitLab';
import { FreshTree, TreeTrace } from './TreePractice';
import { ReviewBookmark, Revision } from './ReviewTools';
import { SubjectPractice } from './SubjectPractice';
import './learningTools.css';
import { LineLab } from './LineLab';
import { CountLab, MotionLab } from './SmallLabs';
import { reviewed } from '../services/reviewed';
import type { ExpeditionModule, Plan } from '../services/expedition';
import './study.css';
import './folio.css';

type Config<T extends ExpeditionModule['type']> = Extract<ExpeditionModule, { type: T }>['config'];
type ActivityProps<T extends ExpeditionModule['type']> = {
  config: Config<T>;
  complete: () => void;
  record?: (score: number, independent?: boolean) => void;
  done: boolean;
};

function StudyProgress({
  icon: Icon,
  label,
  text,
  value,
  total,
}: {
  icon: LucideIcon;
  label: string;
  text: string;
  value: number;
  total: number;
}) {
  return (
    <div className="lg-study-progress">
      <span>
        <Icon size={17} aria-hidden="true" />
        {label}
      </span>
      <span>{text}</span>
      <progress aria-label={label + ' progress'} value={value} max={total} />
    </div>
  );
}

// Overview keys repeat across subjects. Match the reviewed content as well as its key.
const labs = [
  { source: reviewed('space', 'quick')?.expedition.modules[0], player: OrbitLab },
  { source: reviewed('machine learning', 'full')?.expedition.modules[2], player: LineLab },
];

function Lesson({ config, complete, done, title, story, moduleKey }: ActivityProps<'overview'> & { title: string; story?: boolean; moduleKey: string }) {
  const Lab = config.lab ? { orbit: OrbitLab, line: LineLab, loop: CountLab, motion: MotionLab, none: undefined }[config.lab] :
    labs.find(({ source }) => source?.key === moduleKey &&
    JSON.stringify(source.config) === JSON.stringify(config))?.player;
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const { introduction, sections } = config;
  const section = sections[index];
  const last = index === sections.length - 1;
  const [recall, setRecall] = useState(false);
  // These are private scratch answers, independent of saved notes and grading.
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [edits, revise] = useState<Record<number, string | undefined>>({});
  const scratch = useRef<HTMLTextAreaElement>(null);
  function go(next: number) {
    setRecall(false);
    setIndex(next);
    requestAnimationFrame(() => heading.current?.focus());
  }

  return (
    <>
      <StudyProgress
        icon={BookOpen}
        label="Lesson"
        text={'Idea ' + (index + 1) + ' of ' + sections.length}
        value={index + 1}
        total={sections.length}
      />
      {!recall && index === 0 && <p className="lg-study-intro">{introduction}</p>}
      <section className="lg-study-lesson">
        <h3 tabIndex={-1} ref={heading} key={index}>
          {section.heading}
        </h3>
        {recall ? (
          <label className="lg-scratch">
            How would you explain this idea to a friend?
            <textarea
              ref={scratch}
              value={drafts[index] ?? ''}
              placeholder="Write from memory, then compare…"
              maxLength={600}
              rows={3}
              onChange={(e) => setDrafts({ ...drafts, [index]: e.target.value })}
            />
            <small>This draft clears when you close the lesson.</small>
          </label>
        ) : (
          <>
            {edits[index] && <small>Personal version · Original available below</small>}
            <p>{edits[index] ?? section.body}</p>
            <div className="lg-study-example">
              <h4>
                <Lightbulb size={17} aria-hidden="true" />
                Example
              </h4>
              {section.example.includes('\n') ? <pre>{section.example}</pre> : <p>{section.example}</p>}
            </div>
            {Lab && (Lab === OrbitLab || index === 0) && <Lab story={story} />}
            <Investigation key={index} title={title} section={section} />
            <Revision key={'revision-' + index} original={section.body} value={edits[index]}
              apply={text => revise(current => ({ ...current, [index]: text }))} />
            {drafts[index]?.trim() && (
              <div className="lg-study-reflection">
                <h4>Your explanation</h4>
                <p>{drafts[index]}</p>
              </div>
            )}
          </>
        )}
      </section>
      <div className="lg-study-actions">
        {!recall && index > 0 && (
          <button type="button" onClick={() => go(index - 1)}>
            <ArrowLeft size={17} aria-hidden="true" />
            Previous idea
          </button>
        )}
        <button
          type="button"
          className="lg-study-link"
          onClick={() => {
            if (recall) go(index);
            else {
              setRecall(true);
              requestAnimationFrame(() => scratch.current?.focus());
            }
          }}
        >
          <PencilLine size={17} aria-hidden="true" />
          {recall ? 'Compare with lesson' : 'Test your recall'}
        </button>
        {!recall &&
          (last ? (
            done ? (
              <p className="lg-study-saved">
                <Check size={18} aria-hidden="true" />
                Lesson complete
              </p>
            ) : (
              <button type="button" className="lg-study-primary" onClick={complete}>
                Finish lesson <Check size={18} aria-hidden="true" />
              </button>
            )
          ) : (
            <button type="button" className="lg-study-primary" onClick={() => go(index + 1)}>
              Next idea <ArrowRight size={17} aria-hidden="true" />
            </button>
          ))}
      </div>
    </>
  );
}
function Cards({ config, complete, done }: ActivityProps<'flashcards'>) {
  const { cards } = config;
  const [subset, review] = useState(0);
  const total = subset || cards.length;
  const [session, setSession] = useState(() => startRecall(cards.length));
  const prompt = useRef<HTMLHeadingElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const answerHeading = useId();
  const answerBody = useId();
  const next = session.pending[0];
  const [guess, setGuess] = useState('');

  function recall(action: Parameters<typeof advanceRecall>[1]) {
    if (action !== 'reveal') setGuess('');
    setSession((current) => advanceRecall(current, action));
    requestAnimationFrame(() => (action === 'reveal' ? answer : prompt).current?.focus());
  }

  if (!next)
    return (
      <>
        <div className="lg-study-summary">
          <CheckCircle2 aria-hidden="true" size={34} />
          <h3 tabIndex={-1} ref={prompt}>
            Review complete
          </h3>
          <p>
            <strong>
              {total} of {total}
            </strong>{' '}
            remembered. Try again tomorrow to see what sticks.
          </p>
        </div>
        <div className="lg-study-actions">
          {subset ? <p>Bookmark practice complete. Your world score is unchanged.</p> : done ? (
            <p className="lg-study-saved">
              <Check size={18} aria-hidden="true" /> Stop complete
            </p>
          ) : (
            <button type="button" className="lg-study-primary" onClick={complete}>
              Finish flashcards <Check size={18} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSession(startRecall(cards.length));
              review(0);
              requestAnimationFrame(() => prompt.current?.focus());
            }}
          >
            <RotateCcw size={16} aria-hidden="true" /> Practice again
          </button>
        </div>
      </>
    );

  const card = cards[next.index];
  const remembered = total - session.pending.length;

  return (
    <>
      <StudyProgress
        icon={Copy}
        label="Flashcards"
        text={remembered + ' of ' + total + ' remembered'}
        value={remembered}
        total={total}
      />
      <section className="lg-study-card">
        <p className="lg-study-card-side">{next.returning ? 'Try this one again' : 'Recall the answer'}</p>
        <h3 tabIndex={-1} ref={prompt} key={next.index}>
          {card.front}
        </h3>
        {!session.revealed && <details key={next.index + '-hint'} className="learn-tool">
          <summary>Recall hint</summary>
          <p>Think of an example of “{card.front}”. What makes it different from a similar idea?</p>
        </details>}
        {!session.revealed ? (
          <textarea
            className="lg-card-draft"
            aria-label="Your answer"
            placeholder="Think it through or type your answer…"
            value={guess}
            maxLength={600}
            rows={2}
            onChange={(e) => setGuess(e.target.value)}
          />
        ) : (
          guess.trim() && (
            <p className="lg-card-guess">
              <b>Your answer</b> · {guess}
            </p>
          )
        )}
        {session.revealed && (
          <div
            className="lg-study-card-answer"
            role="group"
            tabIndex={-1}
            ref={answer}
            aria-labelledby={answerHeading}
            aria-describedby={answerBody}
          >
            <h4 id={answerHeading}>Answer</h4>
            <p id={answerBody}>{card.back}</p>
            {card.explanation && <p className="lg-study-reason">{card.explanation}</p>}
          </div>
        )}
      </section>
      <div className="lg-study-actions">
        {session.revealed ? (
          <>
            <button type="button" onClick={() => recall('again')}>
              <RotateCcw size={16} aria-hidden="true" /> Practice this card again
            </button>
            <button type="button" className="lg-study-primary" onClick={() => recall('remembered')}>
              <Check size={18} aria-hidden="true" /> I remembered
            </button>
          </>
        ) : (
          <button type="button" className="lg-study-primary" onClick={() => recall('reveal')}>
            <Eye size={18} aria-hidden="true" /> Reveal answer
          </button>
        )}
      </div>
      <ReviewBookmark cards={cards} session={session} practice={saved => {
        setGuess(''); review(saved.pending.length); setSession(saved);
        requestAnimationFrame(() => prompt.current?.focus());
      }} />
    </>
  );
}

// Checked answers can grow below the fold. Keep the explanation in view
// without stealing keyboard focus from the next action.
function useExplanation(checked: boolean) {
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (checked) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [checked]);
  return feedback;
}

function Quiz({ config, complete, done, record }: ActivityProps<'quiz'>) {
  const { questions } = config;
  const [assessment, assess] = useState(false);
  const [usedHint, markHint] = useState(false);
  const [session, setSession] = useState(() => startQuiz(questions.length));
  const name = useId();
  const title = useRef<HTMLLegendElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const question = questions[session.questions[session.position]];
  const { correct, choice, position, round } = session;
  const feedback = useExplanation(correct !== null);

  function advance() {
    setSession(nextQuizQuestion);
    requestAnimationFrame(() => (title.current ?? summary.current)?.focus());
  }

  if (!question) {
    const reviewed = questions.length - session.firstPassCorrect;
    return (
      <>
        <div className="lg-study-summary">
          <CheckCircle2 aria-hidden="true" size={34} />
          <h3 tabIndex={-1} ref={summary}>
            Quiz complete
          </h3>
          <p>
            <strong>
              {session.firstPassCorrect} of {questions.length}
            </strong>{' '}
            correct on this round’s first pass.
          </p>
          <p>
            {assessment ? 'Review the explanations below.' : reviewed > 0
              ? 'You resolved all missed questions during review.'
              : 'You got every answer right on the first try.'}
          </p>
        </div>
        {assessment && questions.map((q,i) => <div key={i} className="my-3">
          <strong>{q.prompt}</strong><p>{q.options[q.answer]} · {q.explanation}</p>
        </div>)}
        <div className="lg-study-actions">
          {done ? (
            <p className="lg-study-saved">
              <Check size={18} aria-hidden="true" /> Stop complete
            </p>
          ) : (
            <button type="button" className="lg-study-primary" onClick={complete}>
              Finish quiz <Check size={18} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              assess(false);
              setSession(startQuiz(questions.length));
              requestAnimationFrame(() => title.current?.focus());
            }}
          >
            <RotateCcw size={16} aria-hidden="true" /> Practice again
          </button>
        </div>
      </>
    );
  }

  const checked = correct !== null;
  const total = session.questions.length;
  const last = position === total - 1;
  // Move the choices on each review pass while keeping the answer tied to its original index.
  const optionIndexes = question.options.map((_, index) => (index + round) % question.options.length);

  return (
    <>
      <StudyProgress
        icon={ClipboardCheck}
        label={round > 0 ? 'Quiz review' : 'Quiz'}
        text={(round > 0 ? 'Review ' : 'Question ') + (position + 1) + ' of ' + total}
        value={position + Number(checked)}
        total={total}
      />
      {!checked && !round && !position && !usedHint && <label className="my-3 flex items-center gap-2">
        <input type="checkbox" checked={assessment} onChange={e=>assess(e.target.checked)}/>
        Independent attempt · Show feedback at the end
      </label>}
      <fieldset className="lg-study-quiz" disabled={checked}>
        <legend tabIndex={-1} ref={title}>
          {question.prompt}
        </legend>
        {!checked && !assessment && <details key={round + '-' + position} className="learn-tool" onToggle={e=>{if(e.currentTarget.open)markHint(true);}}>
          <summary>Hint</summary>
          <p>Pick out the condition in the question. Can you rule out one choice by giving a counterexample?</p>
        </details>}
        {optionIndexes.map((number, letter) => {
          const answer = checked && number === question.answer;
          const missed = checked && number === choice && !answer;
          return (
            <label
              key={number}
              className={answer ? 'lg-study-option-correct' : missed ? 'lg-study-option-missed' : undefined}
            >
              <input
                type="radio"
                name={name}
                checked={choice === number}
                onChange={() => setSession({ ...session, choice: number })}
              />
              <span className="lg-study-letter" aria-hidden="true">
                {answer ? <Check size={18} /> : String.fromCharCode(65 + letter)}
              </span>
              <span>
                {question.options[number]}
                {answer && <small>Correct answer</small>}
                {missed && <small>Your answer</small>}
              </span>
            </label>
          );
        })}
      </fieldset>
      <div ref={feedback} aria-live="polite" className="lg-study-live">
        {checked && (
          <div className={'lg-study-feedback' + (correct ? ' lg-study-feedback-success' : '')}>
            <p>
              <strong>{correct ? 'Correct!' : 'This question will come back in review.'}</strong>
            </p>
            {!correct && (
              <p>
                The answer is <strong>{question.options[question.answer]}</strong>.
              </p>
            )}
            <p>{question.explanation}</p>
          </div>
        )}
      </div>
      <div className="lg-study-actions">
        {checked ? (
          <button type="button" className="lg-study-primary" onClick={advance}>
            {last ? (session.missed.length > 0 ? 'Review missed questions' : 'See results') : 'Next question'}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            className="lg-study-primary"
            disabled={choice === null}
            onClick={() => {
              const result = checkQuizAnswer(session, question.answer);
              // Persist the last answer at check time, even if the sheet is closed before advancing.
              if (round === 0 && last && !done)
                record?.(Math.round((result.firstPassCorrect * 100) / questions.length), assessment);
              setSession(assessment ? nextQuizQuestion({...result, missed:[]}) : result);
            }}
          >
            {assessment ? (last ? 'See results' : 'Next question') : 'Check answer'} <Check size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    </>
  );
}

function Minimax({ config, complete, done }: ActivityProps<'minimax'>) {
  const [step, move] = useState(-1);
  const [mode, setMode] = useState<'Predict' | 'Work backward' | 'Change one rule'>('Predict');
  const helper = mode === 'Change one rule';
  const reverse = mode === 'Work backward';
  const [scores, setScores] = useState<Scores>(config.scores);
  const [pick, setPick] = useState<Branch | null>(null);
  const [checked, setChecked] = useState(false);
  const feedback = useExplanation(checked);
  const name = useId();
  const secondScore = useId();
  const scoreInput = useRef<HTMLInputElement>(null);
  const leftChoice = useRef<HTMLInputElement>(null);
  const { left, right, best, winner } = compareBranches(scores, helper);
  const ties = tieInputs(scores);
  const optimal = checked && (winner === 'either' || pick === winner);

  function changeScore(value: number) {
    move(-1);
    setScores([scores[0], value, scores[2], scores[3]]);
    setPick(null);
    setChecked(false);
  }

  function act() {
    if (!checked) {
      setChecked(true);
    } else if (optimal && !done) {
      complete();
    } else {
      move(-1);
      setPick(null);
      setChecked(false);
      requestAnimationFrame(() => leftChoice.current?.focus());
    }
  }

  return (
    <>
      <div className="lg-rule-switch" role="group" aria-label="Experiment mode">
        {(['Predict', 'Work backward', 'Change one rule'] as const).map((name) => (
          <button
            type="button"
            key={name}
            onClick={() => {
              setMode(name);
              move(-1);
              setPick(null);
              setChecked(false);
            }}
            aria-pressed={mode === name}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="lg-study-intro">
        <GitFork size={18} aria-hidden="true" />
        {reverse
          ? 'Practice · Your opponent takes the lower score. Adjust the slider to make both branches tie, or show why they can’t.'
          : helper
            ? 'Practice · A helper now picks the higher score. Which branch gives you the most?'
            : 'Your opponent picks the lower score on your branch. Which branch guarantees the most?'}
      </p>
      <fieldset className="lg-study-branches">
        <legend className="sr-only">{reverse ? 'Branch outcomes' : 'Which branch would you choose?'}</legend>
        <div className="lg-study-tree">
          {(['left', 'right'] as const).map((branch) => {
            const values = branch === 'left' ? scores.slice(0, 2) : scores.slice(2);
            const guarantee = branch === 'left' ? left : right;
            return (
              <label key={branch} data-trace={checked && (step === 2 || step === (branch === 'left' ? 0 : 1))}
                className={reverse ? 'lg-branch-static' : undefined}>
                {!reverse && (
                  <input
                    type="radio"
                    name={name}
                    value={branch}
                    checked={pick === branch}
                    ref={branch === 'left' ? leftChoice : undefined}
                    onChange={() => {
                      move(-1);
                      setPick(branch);
                      setChecked(false);
                    }}
                  />
                )}
                <span className="lg-study-branch-name">{branch === 'left' ? 'Left' : 'Right'}</span>
                <span className="lg-study-leaves">
                  <span>{values[0]}</span> or <span>{values[1]}</span>
                </span>
                {checked && (
                  <span className="lg-study-guarantee">
                    {helper ? 'Helper picks' : 'Opponent picks'} <strong>{guarantee}</strong>
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="lg-study-experiment">
        <label htmlFor={secondScore}>
          Change the second score on the left <span aria-hidden="true">{scores[1]}</span>
        </label>
        <input
          id={secondScore}
          ref={scoreInput}
          type="range"
          min={-9}
          max={9}
          value={scores[1]}
          onChange={(event) => changeScore(event.currentTarget.valueAsNumber)}
        />
        {scores[1] !== config.scores[1] && (
          <button
            type="button"
            onClick={() => {
              changeScore(config.scores[1]);
              requestAnimationFrame(() => scoreInput.current?.focus());
            }}
          >
            <RotateCcw size={16} aria-hidden="true" /> Reset score
          </button>
        )}
      </div>
      <div ref={feedback} aria-live="polite" className="lg-study-live">
        {checked && reverse && (
          <div className="lg-study-feedback">
            <strong>
              {ties.includes(scores[1])
                ? 'A tie!'
                : !ties.length
                  ? 'A tie is impossible.'
                  : 'These scores do not tie.'}
            </strong>
            <p>
              The right branch guarantees {right}.{' '}
              {ties.length === 0
                ? 'The fixed score ' + scores[0] + ' caps the left branch below that.'
                : ties.length === 1
                  ? 'Only ' + ties[0] + ' makes the left minimum equal ' + right + '.'
                  : 'The fixed score is ' + scores[0] + ', so any input from ' + right + ' to 9 gives a tie.'}
            </p>
          </div>
        )}
        {checked && pick && (
          <div className={'lg-study-feedback' + (optimal ? ' lg-study-feedback-success' : '')}>
            <p>
              <strong>
                {winner === 'either'
                  ? 'Either branch works.'
                  : optimal
                    ? 'Your prediction works!'
                    : 'The ' + winner + ' branch gives a higher score.'}
              </strong>
            </p>
            <p>
              {helper ? 'Your helper' : 'Your opponent'} chooses{' '}
              <strong>{pick === 'left' ? left : right}</strong> on the {pick}. The best score under this rule
              is <strong>{best}</strong>.
            </p>
            {!helper && !optimal && <p>Who gets to choose between {pick === 'left' ? scores[0] : scores[2]} and {pick === 'left' ? scores[1] : scores[3]}? You choose the branch, then your opponent chooses the reply.</p>}
            <p className="lg-study-expression">
              max({helper ? 'max' : 'min'}({scores[0]}, {scores[1]}), {helper ? 'max' : 'min'}({scores[2]},{' '}
              {scores[3]})) = {best}
            </p>
          </div>
        )}
      </div>
      <div className="lg-study-actions">
        {mode !== 'Predict' ? (
          <>
            <button
              type="button"
              onClick={() => {
                setMode('Predict');
                setPick(null);
                setChecked(false);
              }}
            >
              Back to prediction
            </button>
            {!checked && (
              <button
                type="button"
                className="lg-study-primary"
                disabled={!reverse && !pick}
                onClick={() => setChecked(true)}
              >
                {reverse ? 'Check for a tie' : 'Check new rule'}
              </button>
            )}
          </>
        ) : (
          <button type="button" className="lg-study-primary" onClick={act} disabled={!pick}>
            {checked
              ? optimal && !done
                ? 'Finish challenge'
                : 'Make another prediction'
              : 'Check prediction'}
            {optimal && !done ? (
              <Check size={18} aria-hidden="true" />
            ) : (
              <ArrowRight size={17} aria-hidden="true" />
            )}
          </button>
        )}
        {done && (
          <p className="lg-study-saved">
            <Check size={18} aria-hidden="true" /> Challenge complete
          </p>
        )}
      </div>
      {checked && mode === 'Predict' && <TreeTrace scores={scores} step={step} move={move} />}
      <FreshTree original={config.scores} />
    </>
  );
}

function moduleActivity(
  module: ExpeditionModule,
  done: boolean,
  complete: () => void,
  record?: (score: number, independent?: boolean) => void,
  story = false,
) {
  switch (module.type) {
    case 'overview':
      return <Lesson moduleKey={module.key} title={module.title} config={module.config} done={done} complete={complete} story={story} />;
    case 'flashcards':
      return <Cards config={module.config} done={done} complete={complete} />;
    case 'quiz':
      return <Quiz record={record} config={module.config} done={done} complete={complete} />;
    case 'minimax':
      return <Minimax config={module.config} done={done} complete={complete} />;
  }
}

export default function Study({
  module,
  plan,
  modules,
  done,
  onDone,
  record,
  loreEnabled = false,
  onAsk,
  reviewAt,
}: {
  module: ExpeditionModule;
  loreEnabled?: boolean;
  onAsk?: (question: string) => void;
  reviewAt?: string;
  firstScore?: number;
  plan?: Plan;
  modules?: readonly ExpeditionModule[];
  done: boolean;
  onDone: () => void;
  record?: (score: number, independent?: boolean) => void;
}) {
  const { biome, plate, place } = instrument(module, plan);
  return (
    <div className="lg-study folio" key={module.key} data-biome={biome} data-landmark={place} data-medium={module.type}>
      <Engraving plate={plate} />
      {module.type === 'quiz' && reviewAt && Date.parse(reviewAt) <= Date.now() &&
        <p>Review suggestion · Try recalling the rule before looking at your notes. Your first score stays on record.</p>}
      {moduleActivity(module, done, onDone, record, loreEnabled)}
      {module.type === 'overview' && <SubjectPractice plan={plan} moduleKey={module.key} />}
      {module.type === 'overview' && <Lookup modules={modules ?? [module]} />}
      {module.type === 'overview' && onAsk && <details className="learn-tool">
        <summary>Ask about this lesson</summary>
        <p>Open an editable draft in Discover. Leaving this lesson clears temporary practice.</p>
        <button type="button" onClick={() => onAsk(('Can you give another example of ' + module.title + '?').slice(0,600))}>
          Open question draft
        </button>
      </details>}
    </div>
  );
}
