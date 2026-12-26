import { useEffect, useId, useRef, useState } from 'react'
import { ArrowDownUp, ArrowLeft, ArrowRight, Check, Compass, FlaskConical, Repeat2, Shield, Zap } from 'lucide-react'
import {
  CHALLENGES, chooseRoute, defaultPair, glitchRoutes, keeperGate, keeperReply, lockPolicy, runExperiment, transferBoard,
} from './challengesModel'
import type { ChallengeId, Outlet, Pair, Route } from './challengesModel'
import './challenges.css'

export { CHALLENGES } from './challengesModel'

type ChallengesProps = {
  nickname: string
  completed: string[]
  onComplete: (id: string) => void
}

const icons = { keeper: Shield, transfer: Compass, disagree: FlaskConical, glitch: Zap }
const routeNames = { ridge: 'Ridge trail', valley: 'Valley trail' }
const gateNames = { ridge: 'West gate', valley: 'East gate' }

export default function Challenges({ nickname, completed, onComplete }: ChallengesProps) {
  const [active, setActive] = useState<ChallengeId | null>(null)
  const [round, setRound] = useState(0)
  const titleId = useId()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const lastSection = useRef<ChallengeId | null>(null)
  const menu = useRef<HTMLDivElement>(null)
  const earned = useRef(new Set<string>())
  const current = CHALLENGES.find(challenge => challenge.id === active)

  useEffect(() => {
    if (active) titleRef.current?.focus()
    else if (lastSection.current) {
      menu.current?.querySelector<HTMLButtonElement>(`[data-practice="${lastSection.current}"]`)?.focus()
    }
  }, [active, round])

  function open(id: ChallengeId) {
    lastSection.current = id
    setRound(0)
    setActive(id)
  }

  function award(id: ChallengeId) {
    if (completed.includes(id) || earned.current.has(id)) return
    earned.current.add(id)
    onComplete(id)
  }

  if (!current) return (
    <div className="lgc-menu" ref={menu}>
      {CHALLENGES.map(({ id, title, summary }) => {
        const Icon = icons[id]
        const done = completed.includes(id)
        return (
          <button type="button" className="lgc-menu-card" data-practice={id} key={id} onClick={() => open(id)}>
            <span className="lgc-icon"><Icon size={19} aria-hidden="true" /></span>
            <span className="lgc-menu-copy"><strong>{title}</strong><span>{summary}</span></span>
            {done ? <span className="lgc-stamp" role="img" aria-label="Completed"><Check size={17} aria-hidden="true" /></span>
              : <ArrowRight className="lgc-menu-arrow" size={16} aria-hidden="true" />}
          </button>
        )
      })}
    </div>
  )

  const replay = () => setRound(value => value + 1)
  return (
    <section className="lgc-challenge" aria-labelledby={titleId}>
      <button className="lgc-back" type="button" onClick={() => setActive(null)}>
        <ArrowLeft size={15} aria-hidden="true" /> All challenges
      </button>
      <h3 id={titleId} ref={titleRef} tabIndex={-1}>{current.title}</h3>
      {active === 'keeper' && <Keeper key={round} round={round} nickname={nickname} onWin={() => award('keeper')} replay={replay} />}
      {(active === 'transfer' || active === 'glitch') && <RouteChallenge key={`${active}-${round}`} round={round} glitch={active === 'glitch'} nickname={nickname} onWin={() => award(active)} replay={replay} />}
      {active === 'disagree' && <Experiment key={round} round={round} onWin={() => award('disagree')} replay={replay} />}
    </section>
  )
}

type RoundProps = { round: number; onWin: () => void; replay: () => void }

function Replay({ replay, label = 'Play again' }: { replay: () => void; label?: string }) {
  return <button className="lgc-quiet" type="button" onClick={replay}><Repeat2 size={16} aria-hidden="true" /> {label}</button>
}

function Keeper({ round, nickname, onWin, replay }: RoundProps & { nickname: string }) {
  const { name, pair } = keeperGate(round)
  const [pick, setPick] = useState<Outlet | null>(null)
  const reply = pick === null ? null : keeperReply(pair, pick)

  function choose(outlet: Outlet) {
    if (reply?.correct) return
    setPick(outlet)
    if (keeperReply(pair, outlet).correct) onWin()
  }

  return (
    <>
      <p><strong>{nickname} chose {name}.</strong> You’re the Keeper. Send the reply that leaves the traveler with as little light as possible.</p>
      <div className="lgc-options" role="group" aria-label={`${name} gate replies`}>
        {pair.map((value, index) => (
          <button className="lgc-choice" type="button" key={index} aria-pressed={pick === index}
            aria-disabled={reply?.correct || undefined} onClick={() => choose(index === 0 ? 0 : 1)}>
            <span>{index === 0 ? 'First reply' : 'Second reply'}</span>
            <strong>{value}</strong>
          </button>
        ))}
      </div>
      <div role="status" className="lgc-status">
        {reply && <div className="lgc-note" data-success={reply.correct}>
          {reply.tie ? `Both replies give ${reply.given}. Either meets the Keeper’s goal.` : reply.correct
            ? `You sent ${reply.given}, the least light this gate can give.`
            : `You sent ${reply.given}. Look for a reply that leaves the traveler with less.`}
        </div>}
      </div>
      {reply?.correct && <Replay replay={replay} label="Try another gate" />}
    </>
  )
}

function RouteChallenge({ round, glitch, nickname, onWin, replay }: RoundProps & { glitch: boolean; nickname: string }) {
  const [optedIn, setOptedIn] = useState(!glitch)
  const [pick, setPick] = useState<Route | null>(null)
  const claimRef = useRef<HTMLDivElement>(null)
  const routes = glitch ? glitchRoutes : transferBoard(round)
  const names = glitch ? gateNames : routeNames
  const result = pick ? chooseRoute(routes, pick) : null

  useEffect(() => {
    if (optedIn && glitch) claimRef.current?.focus()
  }, [optedIn, glitch])

  function choose(route: Route) {
    if (result?.correct) return
    setPick(route)
    if (chooseRoute(routes, route).correct) onWin()
  }

  if (!optedIn) return (
    <div className="lgc-glitch-start">
      <p>{nickname} will make one deliberately faulty claim. Test it against the Keeper’s real rule.</p>
      <button className="lgc-primary" type="button" onClick={() => setOptedIn(true)}>
        <Zap size={16} aria-hidden="true" /> Start Glitch challenge
      </button>
    </div>
  )

  return (
    <>
      {glitch ? <>
        <div className="lgc-glitch-claim" ref={claimRef} tabIndex={-1}>
          <strong><Zap size={14} aria-hidden="true" /> Glitch claim to test</strong>
          <p>“West has a 9, so West guarantees 9.”</p>
        </div>
        <p>Which gate actually guarantees more light when the Keeper sends the lower reply?</p>
      </> : <p>A rescue sled needs battery charge. You choose the trail, then a rival picks one of its two batteries for you. Which trail guarantees more charge?</p>}
      <div className="lgc-options" role="group" aria-label={glitch ? 'Gates' : 'Rescue trails'}>
        {(['ridge', 'valley'] as const).map(route => (
          <button className="lgc-choice" type="button" key={route} aria-pressed={pick === route}
            aria-disabled={result?.correct || undefined} onClick={() => choose(route)}>
            <span>{names[route]}</span>
            <strong>{routes[route][0]} <small>or</small> {routes[route][1]}</strong>
          </button>
        ))}
      </div>
      <div role="status" className="lgc-status">
        {result && <div className="lgc-note" data-success={result.correct}>
          <strong>{glitch ? 'Correction' : result.tie ? 'Either trail works.' : result.correct ? 'Safer route found.' : 'Try the other trail.'}</strong>
          <div>{names.ridge} guarantees {result.guarantees.ridge}. {names.valley} guarantees {result.guarantees.valley}.</div>
          {glitch && <div>The Keeper can send 2 at West. East guarantees 5 and wins.</div>}
        </div>}
      </div>
      {result?.correct && <Replay replay={replay} label={glitch ? 'Replay Glitch' : 'Try another route'} />}
    </>
  )
}

function Experiment({ round, onWin, replay }: RoundProps) {
  const [hidden] = useState(() => lockPolicy(round))
  const [pair, setPair] = useState<Pair>(defaultPair)
  const [tested, setTested] = useState<Pair | null>(null)
  const trial = tested && runExperiment(tested, hidden)
  const [solved, setSolved] = useState(false)

  function measure() {
    setTested(pair)
    if (runExperiment(pair, hidden).distinguishes) {
      setSolved(true)
      onWin()
    }
  }

  return (
    <>
      <p>A test instrument has one hidden rule. Set two scores to make its two possible rules predict different results, then measure.</p>
      <div className="lgc-rules">
        <span><strong>Lower</strong> returns the smaller score.</span>
        <span><strong>Second</strong> returns the second score.</span>
      </div>
      <div className="lgc-options" role="group" aria-label="Set test scores">
        {pair.map((value, index) => (
          <label className="lgc-dial" key={index}>
            <span>{index === 0 ? 'First score' : 'Second score'} <strong aria-hidden="true">{value}</strong></span>
            <input type="range" min={0} max={9} step={1} value={value}
              onChange={event => {
                const score = event.currentTarget.valueAsNumber
                setPair(current => index === 0 ? [score, current[1]] : [current[0], score])
              }} />
          </label>
        ))}
      </div>
      <div className="lgc-actions">
        <button className="lgc-primary" type="button" onClick={measure}><FlaskConical size={16} aria-hidden="true" /> Run test</button>
        <button className="lgc-quiet" type="button" onClick={() => setPair(([first, second]) => [second, first])}>
          <ArrowDownUp size={16} aria-hidden="true" /> Swap scores
        </button>
      </div>
      <div className="lgc-status" role="status">
        {trial && tested && <div className="lgc-note" data-success={trial.distinguishes}>
          <strong>Tested {tested[0]}, {tested[1]}</strong>
          <dl className="lgc-readout">
            <div><dt>Lower predicts</dt><dd>{trial.lower}</dd></div>
            <div><dt>Second predicts</dt><dd>{trial.second}</dd></div>
            <div><dt>Measured</dt><dd>{trial.observed}</dd></div>
          </dl>
          <div>{trial.distinguishes ? `Your test separated the forecasts. This instrument uses ${hidden === 'lower' ? 'Lower' : 'Second'}.`
            : 'Both rules predict the same score. Change the test to tell them apart.'}</div>
        </div>}
      </div>
      {solved && <Replay replay={replay} label="New mystery" />}
    </>
  )
}
