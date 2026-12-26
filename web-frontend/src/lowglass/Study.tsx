import { useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ExpeditionModule } from '../services/expedition'
import { evaluate, type Scores, type Side } from './model'
import './study.css'

type Config<T extends ExpeditionModule['type']> = Extract<ExpeditionModule, { type: T }>['config']
type ActivityProps<T extends ExpeditionModule['type']> = { config: Config<T>; complete: () => void; done: boolean }

function Lesson({ config, complete, done }: ActivityProps<'overview'>) {
  return <>
    <p>{config.introduction}</p>
    {config.sections.map((section, index) => (
      <section className="lg-study-lesson" key={index}>
        <h3>{section.heading}</h3>
        <p>{section.body}</p>
        <pre>{section.example}</pre>
      </section>
    ))}
    <button type="button" className="lg-study-primary" onClick={complete} disabled={done}>
      {done ? 'Read' : 'Mark as read'}
    </button>
  </>
}

function Cards({ config, complete, done }: ActivityProps<'flashcards'>) {
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const card = config.cards[index]
  const last = index === config.cards.length - 1
  const go = (next: number) => {
    setIndex(next)
    setRevealed(false)
  }

  return <>
    <p className="lg-study-count">Card {index + 1} of {config.cards.length}</p>
    <div className="lg-study-feedback">
      <h3 aria-live="polite">{card.front}</h3>
      <div aria-live="polite">
        {revealed && <><p>{card.back}</p>{card.explanation && <p>{card.explanation}</p>}</>}
      </div>
    </div>
    <div className="lg-study-actions">
      {index > 0 && <button type="button" onClick={() => go(index - 1)}>Previous</button>}
      {revealed
        ? <button type="button" className="lg-study-primary" onClick={last ? complete : () => go(index + 1)} disabled={last && done}>
            {last ? done ? 'Reviewed' : 'Finish review' : 'Next card'}
          </button>
        : <button type="button" className="lg-study-primary" onClick={() => setRevealed(true)}>Reveal answer</button>}
    </div>
  </>
}

function Quiz({ config, complete, done }: ActivityProps<'quiz'>) {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const question = config.questions[index]
  const correct = choice === question.answer
  const last = index === config.questions.length - 1
  const name = useId()
  const answers = useRef<HTMLFieldSetElement>(null)

  function advance() {
    if (correct && last) {
      complete()
      return
    }
    if (correct) setIndex(index + 1)
    setChoice(null)
    setChecked(false)
    requestAnimationFrame(() => answers.current?.querySelector('input')?.focus())
  }

  return <>
    <p className="lg-study-count">Question {index + 1} of {config.questions.length}</p>
    <fieldset className="lg-study-quiz" ref={answers}>
      <legend>{question.prompt}</legend>
      {question.options.map((option, number) => (
        <label key={option}>
          <input type="radio" name={name} checked={choice === number} disabled={checked} onChange={() => setChoice(number)} />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
    <div aria-live="polite">
      {checked && <p className="lg-study-feedback"><strong>{correct ? 'Correct.' : 'Try that again.'}</strong> {question.explanation}</p>}
    </div>
    {checked
      ? <button type="button" className="lg-study-primary" onClick={advance} disabled={correct && last && done}>
          {correct ? last ? done ? 'Quiz complete' : 'Finish quiz' : 'Next question' : 'Try again'}
        </button>
      : <button type="button" className="lg-study-primary" onClick={() => setChecked(true)} disabled={choice === null}>Check answer</button>}
  </>
}

function Minimax({ config, complete, done }: ActivityProps<'minimax'>) {
  const [scores, setScores] = useState<Scores>(config.scores)
  const [pick, setPick] = useState<Side | null>(null)
  const { West: left, East: right, winner, best } = evaluate(scores)
  const secondScore = useId()
  const optimal = pick !== null && (winner === 'Either' || pick === winner)

  return <>
    <p>You choose a branch. Your opponent then picks its smaller score. Which branch gives you the best guarantee?</p>
    <div className="lg-study-tree">
      <button type="button" onClick={() => setPick('West')} aria-pressed={pick === 'West'}>
        <strong>Left</strong><span>{scores[0]} or {scores[1]}</span>
      </button>
      <button type="button" onClick={() => setPick('East')} aria-pressed={pick === 'East'}>
        <strong>Right</strong><span>{scores[2]} or {scores[3]}</span>
      </button>
    </div>
    <label className="lg-study-dial" htmlFor={secondScore}>Second score on the left <output>{scores[1]}</output></label>
    <input className="lg-study-range" id={secondScore} type="range" min={-9} max={9} value={scores[1]} onChange={event => {
      setScores([scores[0], event.currentTarget.valueAsNumber, scores[2], scores[3]])
      setPick(null)
    }} />
    <div aria-live="polite">
      {pick && <div className="lg-study-feedback">
        <p>The opponent chooses <strong>{pick === 'West' ? left : right}</strong> on your branch.</p>
        <p>Left guarantees <strong>{left}</strong>. Right guarantees <strong>{right}</strong>.</p>
        <p>{winner === 'Either' ? 'The branches tie. Either choice is optimal.'
          : 'The ' + (winner === 'West' ? 'left' : 'right') + ' branch guarantees more.'}</p>
        <p className="lg-study-expression">max(min({scores[0]}, {scores[1]}), min({scores[2]}, {scores[3]})) = {best}</p>
      </div>}
    </div>
    <button type="button" className="lg-study-primary" onClick={complete} disabled={!optimal || done}>
      {done ? 'Result recorded' : 'Record result'}
    </button>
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

export default function Study({ module, worldId, done, onDone }: {
  module: ExpeditionModule
  worldId: string
  done: boolean
  onDone: () => void
}) {
  return (
    <div className="lg-study">
      {moduleActivity(module, done, onDone)}
      {module.type === 'minimax' && (
        <Link className="lg-study-link" to={'/lowglass?from=' + encodeURIComponent(worldId)}>
          Try minimax in Lowglass
        </Link>
      )}
    </div>
  )
}
