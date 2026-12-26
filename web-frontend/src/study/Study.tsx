import { useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, Eye, RotateCcw } from 'lucide-react'
import {
  advanceRecall, checkQuizAnswer, compareBranches, nextQuizQuestion, startQuiz, startRecall,
  type Branch, type Scores,
} from '../activities/studySessions'
import InfinityBot from '../common/InfinityBot'
import type { ExpeditionModule } from '../services/expedition'
import './study.css'

type Config<T extends ExpeditionModule['type']> = Extract<ExpeditionModule, { type: T }>['config']
type ActivityProps<T extends ExpeditionModule['type']> = { config: Config<T>; complete: () => void; done: boolean }
type Mood = ComponentProps<typeof InfinityBot>['mood']

function StudyGuide({ mood, children }: { mood: Mood; children: ReactNode }) {
  return (
    <div className="lg-study-guide">
      <div aria-hidden="true"><InfinityBot mood={mood} size={48} /></div>
      <p>{children}</p>
    </div>
  )
}

function StudyProgress({ label, text, value, total }: { label: string; text: string; value: number; total: number }) {
  return (
    <div className="lg-study-progress">
      <p>{text}</p>
      <progress aria-label={label} value={value} max={total} />
    </div>
  )
}

function Lesson({ config, complete, done }: ActivityProps<'overview'>) {
  const [index, setIndex] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const { introduction, sections } = config
  const section = sections[index]
  const last = index === sections.length - 1

  function go(next: number) {
    setIndex(next)
    requestAnimationFrame(() => heading.current?.focus())
  }

  return <>
    <StudyGuide mood="curious">{introduction}</StudyGuide>
    {sections.length > 1 && (
      <StudyProgress label="Lesson progress" text={'Idea ' + (index + 1) + ' of ' + sections.length} value={index + 1} total={sections.length} />
    )}
    <section className="lg-study-lesson">
      <h3 tabIndex={-1} ref={heading} key={index}>{section.heading}</h3>
      <p>{section.body}</p>
      <div className="lg-study-example">
        <h4>Example</h4>
        <pre>{section.example}</pre>
      </div>
    </section>
    <div className="lg-study-actions">
      {index > 0 && <button type="button" onClick={() => go(index - 1)}><ArrowLeft size={17} aria-hidden="true" /> Previous idea</button>}
      {last ? done ? <p className="lg-study-saved"><Check size={18} aria-hidden="true" /> Lesson complete</p>
        : <button type="button" className="lg-study-primary" onClick={complete}>Finish lesson <Check size={18} aria-hidden="true" /></button>
        : <button type="button" className="lg-study-primary" onClick={() => go(index + 1)}>Next idea <ArrowRight size={17} aria-hidden="true" /></button>}
    </div>
  </>
}

function Cards({ config, complete, done }: ActivityProps<'flashcards'>) {
  const { cards } = config
  const [session, setSession] = useState(() => startRecall(cards.length))
  const prompt = useRef<HTMLHeadingElement>(null)
  const answer = useRef<HTMLDivElement>(null)
  const answerHeading = useId()
  const answerBody = useId()
  const next = session.pending[0]

  function recall(action: Parameters<typeof advanceRecall>[1]) {
    setSession(current => advanceRecall(current, action))
    requestAnimationFrame(() => (action === 'reveal' ? answer : prompt).current?.focus())
  }

  if (!next) return <>
    <StudyGuide mood="proud">You can revisit these cards whenever you want to practice.</StudyGuide>
    <div className="lg-study-summary">
      <h3 tabIndex={-1} ref={prompt}>Review complete</h3>
      <p><strong>{cards.length} of {cards.length}</strong> remembered.</p>
    </div>
    <div className="lg-study-actions">
      {done ? <p className="lg-study-saved"><Check size={18} aria-hidden="true" /> Stop complete</p>
        : <button type="button" className="lg-study-primary" onClick={complete}>Finish flashcards <Check size={18} aria-hidden="true" /></button>}
      <button type="button" onClick={() => {
        setSession(startRecall(cards.length))
        requestAnimationFrame(() => prompt.current?.focus())
      }}><RotateCcw size={16} aria-hidden="true" /> Practice again</button>
    </div>
  </>

  const card = cards[next.index]
  const remembered = cards.length - session.pending.length

  return <>
    <StudyGuide mood={next.returning ? 'determined' : 'thinking'}>
      {next.returning ? 'This card is back for another try. Can you recall it now?' : 'Say or think of an answer before you turn the card over.'}
    </StudyGuide>
    <StudyProgress label="Cards remembered" text={remembered + ' of ' + cards.length + ' remembered'} value={remembered} total={cards.length} />
    <section className="lg-study-card">
      <p className="lg-study-card-side">{next.returning ? 'Try again' : 'Prompt'}</p>
      <h3 tabIndex={-1} ref={prompt} key={next.index}>{card.front}</h3>
      {session.revealed && (
        <div className="lg-study-card-answer" role="group" tabIndex={-1} ref={answer} aria-labelledby={answerHeading} aria-describedby={answerBody}>
          <h4 id={answerHeading}>Answer</h4>
          <p id={answerBody}>{card.back}</p>
          {card.explanation && <p>{card.explanation}</p>}
        </div>
      )}
    </section>
    <div className="lg-study-actions">
      {session.revealed ? <>
        <button type="button" onClick={() => recall('again')}><RotateCcw size={16} aria-hidden="true" /> Practice this card again</button>
        <button type="button" className="lg-study-primary" onClick={() => recall('remembered')}><Check size={18} aria-hidden="true" /> I remembered</button>
      </> : <button type="button" className="lg-study-primary" onClick={() => recall('reveal')}><Eye size={18} aria-hidden="true" /> Reveal answer</button>}
    </div>
  </>
}

function Quiz({ config, complete, done }: ActivityProps<'quiz'>) {
  const { questions } = config
  const [session, setSession] = useState(() => startQuiz(questions.length))
  const name = useId()
  const title = useRef<HTMLLegendElement>(null)
  const summary = useRef<HTMLHeadingElement>(null)
  const question = questions[session.questions[session.position]]
  const { correct, choice, position, round } = session

  function advance() {
    setSession(nextQuizQuestion)
    requestAnimationFrame(() => (title.current ?? summary.current)?.focus())
  }

  if (!question) {
    const reviewed = questions.length - session.firstPassCorrect
    return <>
      <StudyGuide mood="proud">{reviewed > 0 ? 'You worked through every question you missed.' : 'You got every answer on your first pass.'}</StudyGuide>
      <div className="lg-study-summary">
        <h3 tabIndex={-1} ref={summary}>Quiz complete</h3>
        <p><strong>{session.firstPassCorrect} of {questions.length}</strong> correct on the first pass.</p>
      </div>
      <div className="lg-study-actions">
        {done ? <p className="lg-study-saved"><Check size={18} aria-hidden="true" /> Stop complete</p>
          : <button type="button" className="lg-study-primary" onClick={complete}>Finish quiz <Check size={18} aria-hidden="true" /></button>}
        <button type="button" onClick={() => {
          setSession(startQuiz(questions.length))
          requestAnimationFrame(() => title.current?.focus())
        }}><RotateCcw size={16} aria-hidden="true" /> Practice again</button>
      </div>
    </>
  }

  const checked = correct !== null
  const total = session.questions.length
  const last = position === total - 1
  // Move the choices on each review pass while keeping the answer tied to its original index.
  const optionIndexes = question.options.map((_, index) => (index + round) % question.options.length)

  return <>
    <StudyGuide mood={round > 0 ? 'determined' : 'curious'}>
      {round > 0 ? 'Take another look at the questions you missed.' : 'Check your answer to see the reasoning.'}
    </StudyGuide>
    <StudyProgress label={round > 0 ? 'Quiz review progress' : 'Quiz progress'}
      text={(round > 0 ? 'Review ' : 'Question ') + (position + 1) + ' of ' + total} value={position + Number(checked)} total={total} />
    <fieldset className="lg-study-quiz" disabled={checked}>
      <legend tabIndex={-1} ref={title}>{question.prompt}</legend>
      {optionIndexes.map(number => {
        const answer = checked && number === question.answer
        const missed = checked && number === choice && !answer
        return (
          <label key={number} className={answer ? 'lg-study-option-correct' : missed ? 'lg-study-option-missed' : undefined}>
            <input type="radio" name={name} checked={choice === number} onChange={() => setSession({ ...session, choice: number })} />
            <span>
              {question.options[number]}
              {answer && <small>Correct answer</small>}
              {missed && <small>Your answer</small>}
            </span>
          </label>
        )
      })}
    </fieldset>
    <div aria-live="polite" className="lg-study-live">
      {checked && (
        <div className={'lg-study-feedback' + (correct ? ' lg-study-feedback-success' : '')}>
          <p><strong>{correct ? 'Correct!' : 'This question will come back in review.'}</strong></p>
          {!correct && <p>The answer is <strong>{question.options[question.answer]}</strong>.</p>}
          <p>{question.explanation}</p>
        </div>
      )}
    </div>
    <div className="lg-study-actions">
      {checked
        ? <button type="button" className="lg-study-primary" onClick={advance}>
            {last ? session.missed.length > 0 ? 'Review missed questions' : 'See results' : 'Next question'}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        : <button type="button" className="lg-study-primary" disabled={choice === null}
            onClick={() => setSession(current => checkQuizAnswer(current, question.answer))}>Check answer <Check size={18} aria-hidden="true" /></button>}
    </div>
  </>
}

function Minimax({ config, complete, done }: ActivityProps<'minimax'>) {
  const [scores, setScores] = useState<Scores>(config.scores)
  const [pick, setPick] = useState<Branch | null>(null)
  const [checked, setChecked] = useState(false)
  const name = useId()
  const secondScore = useId()
  const scoreInput = useRef<HTMLInputElement>(null)
  const leftChoice = useRef<HTMLInputElement>(null)
  const { left, right, best, winner } = compareBranches(scores)
  const optimal = checked && (winner === 'either' || pick === winner)

  function changeScore(value: number) {
    setScores([scores[0], value, scores[2], scores[3]])
    setPick(null)
    setChecked(false)
  }

  function act() {
    if (!checked) {
      setChecked(true)
    } else if (optimal && !done) {
      complete()
    } else {
      setPick(null)
      setChecked(false)
      requestAnimationFrame(() => leftChoice.current?.focus())
    }
  }

  return <>
    <StudyGuide mood="thinking">Your opponent will choose the lower score on your branch. Predict which branch gives you the highest guaranteed score.</StudyGuide>
    <fieldset className="lg-study-branches">
      <legend>Which branch would you choose?</legend>
      <div className="lg-study-tree">
        {(['left', 'right'] as const).map(branch => {
          const values = branch === 'left' ? scores.slice(0, 2) : scores.slice(2)
          const guarantee = branch === 'left' ? left : right
          return (
            <label key={branch}>
              <input type="radio" name={name} value={branch} checked={pick === branch} ref={branch === 'left' ? leftChoice : undefined}
                onChange={() => { setPick(branch); setChecked(false) }} />
              <span className="lg-study-branch-name">{branch === 'left' ? 'Left' : 'Right'}</span>
              <span className="lg-study-leaves"><span>{values[0]}</span> or <span>{values[1]}</span></span>
              {checked && <span className="lg-study-guarantee">Guarantees <strong>{guarantee}</strong></span>}
            </label>
          )
        })}
      </div>
    </fieldset>
    <div className="lg-study-experiment">
      <label htmlFor={secondScore}>Change the second score on the left <span aria-hidden="true">{scores[1]}</span></label>
      <input id={secondScore} ref={scoreInput} type="range" min={-9} max={9} value={scores[1]} onChange={event => changeScore(event.currentTarget.valueAsNumber)} />
      {scores[1] !== config.scores[1] && <button type="button" onClick={() => {
        changeScore(config.scores[1])
        requestAnimationFrame(() => scoreInput.current?.focus())
      }}><RotateCcw size={16} aria-hidden="true" /> Reset score</button>}
    </div>
    <div aria-live="polite" className="lg-study-live">
      {checked && pick && (
        <div className={'lg-study-feedback' + (optimal ? ' lg-study-feedback-success' : '')}>
          <p><strong>{winner === 'either' ? 'Either branch works.' : optimal ? 'Your prediction works!' : 'The ' + winner + ' branch guarantees a higher score.'}</strong></p>
          <p>Your opponent chooses <strong>{pick === 'left' ? left : right}</strong> on the {pick}. The best guaranteed score is <strong>{best}</strong>.</p>
          <p className="lg-study-expression">max(min({scores[0]}, {scores[1]}), min({scores[2]}, {scores[3]})) = {best}</p>
        </div>
      )}
    </div>
    <div className="lg-study-actions">
      <button type="button" className="lg-study-primary" onClick={act} disabled={!pick}>
        {checked ? optimal && !done ? 'Finish challenge' : 'Make another prediction' : 'Check prediction'}
        {optimal && !done ? <Check size={18} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
      </button>
      {done && <p className="lg-study-saved"><Check size={18} aria-hidden="true" /> Challenge complete</p>}
    </div>
  </>
}

function moduleActivity(module: ExpeditionModule, done: boolean, complete: () => void) {
  switch (module.type) {
    case 'overview':
      return <Lesson config={module.config} done={done} complete={complete} />
    case 'flashcards':
      return <Cards config={module.config} done={done} complete={complete} />
    case 'quiz':
      return <Quiz config={module.config} done={done} complete={complete} />
    case 'minimax':
      return <Minimax config={module.config} done={done} complete={complete} />
  }
}

export default function Study({ module, done, onDone }: { module: ExpeditionModule; done: boolean; onDone: () => void }) {
  return <div className="lg-study" key={module.key}>{moduleActivity(module, done, onDone)}</div>
}
