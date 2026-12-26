import { useEffect, useId, useRef, useState } from 'react'
import { ArrowLeft, Coffee, Compass, Cpu, PanelsTopLeft, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { orders, schedule } from './model'
import type { JobId, Schedule } from './model'
import './counter.css'

const names = { A: 'House coffee', B: 'Espresso', C: 'Cocoa' }
const fcfs = schedule(orders, 'fcfs')
const predictions = [
  { id: 'fcfs', label: 'Arrival order' },
  { id: 'rr', label: 'Round robin' },
  { id: 'tie', label: 'Same time' },
] as const
type Prediction = (typeof predictions)[number]['id']

export default function Counter() {
  const [cpu, setCpu] = useState(false)
  const [job, setJob] = useState<JobId>('B')
  const [prediction, setPrediction] = useState<Prediction | 'skip' | null>(null)
  const [quantum, setQuantum] = useState(2)
  const formTitle = useId()
  const verdict = useRef<HTMLDivElement>(null)
  const prompt = useRef<HTMLHeadingElement>(null)
  const answered = useRef(false)
  const view = cpu ? 'CPU timeline' : 'Café counter'
  const unit = cpu ? 'units' : 'min'
  const kind = cpu ? 'job' : 'order'
  const rules = {
    fcfs: `Finish each ${kind} before starting the next.`,
    rr: `Give each ${kind} a turn of up to 2 ${cpu ? 'units' : 'minutes'}.`,
    tie: 'B finishes at the same time under either rule.',
  }
  const rr = schedule(orders, 'round-robin', quantum)
  const first = fcfs.timings.find(entry => entry.id === job)!
  const sameJob = rr.timings.find(entry => entry.id === job)!
  const averageWait = (run: Schedule) => (run.totalWait / orders.length).toFixed(2)

  useEffect(() => {
    if (prediction) {
      answered.current = true
      verdict.current?.focus()
    } else if (answered.current) {
      prompt.current?.focus()
    }
  }, [prediction])

  function reset() {
    setPrediction(null)
    setQuantum(2)
  }

  return (
    <main className="mc-world">
      <nav className="mc-nav" aria-label="Expedition navigation">
        <Link to="/" className="mc-brand"><Compass size={25} aria-hidden="true" /> Wonderfield</Link>
        <Link to="/library"><PanelsTopLeft size={17} aria-hidden="true" /> My worlds</Link>
      </nav>

      <div className="mc-content">
        <header className="mc-arrival">
          <Link className="mc-return" to="/"><ArrowLeft size={16} aria-hidden="true" /> Back to exploration</Link>
          <div className="mc-place"><Coffee size={16} aria-hidden="true" /> Reviewed example</div>
          <h1>The Midnight Counter</h1>
          <p>Three orders land before the night train. There’s one barista and a choice about whose cup gets filled first.</p>
        </header>

        <section className="mc-board" aria-labelledby={formTitle}>
          <header className="mc-board-head">
            <h2 id={formTitle}>{view}</h2>
            <button type="button" className="mc-lens" aria-pressed={cpu} onClick={() => setCpu(value => !value)}>
              <Cpu size={17} aria-hidden="true" /> CPU lens
            </button>
          </header>
          <p className="mc-assumptions">{cpu
            ? 'One processor. All jobs are ready at time 0 in ticket order. Switching takes zero time.'
            : 'One barista. All orders arrive at minute 0 in ticket order. Switching takes zero time.'}</p>
          <div className="mc-tickets" role="group" aria-label={cpu ? 'Inspect a job' : 'Inspect an order'}>
            {orders.map(({ id, work }) => (
              <button type="button" key={id} className={`mc-ticket mc-color-${id}`} aria-pressed={job === id} onClick={() => setJob(id)}>
                <span className="mc-ticket-letter" aria-hidden="true">{id}</span>
                <span><strong>{cpu ? `Job ${id}` : `${id} · ${names[id]}`}</strong><span>{work} {unit} of work</span></span>
              </button>
            ))}
          </div>

          {!prediction ? (
            <div className="mc-prediction">
              <h3 ref={prompt} tabIndex={-1}>Which rule gets {kind} B done sooner?</h3>
              <div className="mc-choices" role="group" aria-label="Predict the result">
                {predictions.map(({ id, label }) => (
                  <button type="button" key={id} onClick={() => setPrediction(id)}>
                    <strong>{label}</strong>
                    <span>{rules[id]}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="mc-text-button" onClick={() => setPrediction('skip')}>Show schedules</button>
            </div>
          ) : (
            <div className="mc-results">
              <div className="mc-verdict" ref={verdict} tabIndex={-1}>
                <strong>{prediction === 'rr' ? 'You called it. ' : ''}Round robin gets B done sooner with the original 2-{cpu ? 'unit' : 'minute'} turns.</strong>
                <span>B finishes at {cpu ? 'time' : 'minute'} 3 under round robin and 7 under arrival order.</span>
              </div>
              <fieldset className="mc-quantum">
                <legend>Change round-robin turn length</legend>
                <div>
                  <label>
                    <span>Maximum per turn</span>
                    <select value={quantum} onChange={event => setQuantum(Number(event.currentTarget.value))}>
                      {[1, 2, 3, 4, 6].map(value => <option key={value} value={value}>{value} {unit}</option>)}
                    </select>
                  </label>
                  <span>Unfinished {cpu ? 'jobs' : 'orders'} rejoin the back of the line.</span>
                </div>
              </fieldset>
              <div className="mc-traces" aria-live="polite">
                <Timeline title="Arrival order (FCFS)" run={fcfs} unit={unit} selected={job} />
                <Timeline title="Round robin" run={rr} unit={unit} selected={job} />
              </div>
              <table className="mc-metrics">
                <caption>{cpu ? `Job ${job}` : `Order ${job}`} · {unit}</caption>
                <thead><tr><th scope="col"><span className="sr-only">Measure</span></th><th scope="col">Arrival order</th><th scope="col">Round robin</th></tr></thead>
                <tbody>
                  <tr><th scope="row">First wait</th><td>{first.firstWait}</td><td>{sameJob.firstWait}</td></tr>
                  <tr><th scope="row">Total wait</th><td>{first.wait}</td><td>{sameJob.wait}</td></tr>
                  <tr><th scope="row">Finishes at</th><td>{first.finish}</td><td>{sameJob.finish}</td></tr>
                  <tr><th scope="row">Average wait, all</th><td>{averageWait(fcfs)}</td><td>{averageWait(rr)}</td></tr>
                </tbody>
              </table>
              <p className="mc-reflection">Both schedules finish at {cpu ? 'time' : 'minute'} {fcfs.length}. Shorter turns can start short jobs sooner and delay the first long job. Total wait includes pauses between turns.</p>
              <button type="button" className="mc-text-button" onClick={reset}><RotateCcw size={15} aria-hidden="true" /> Reset exercise</button>
            </div>
          )}
          <details className="mc-details">
            <summary>What maps to a CPU?</summary>
            <p>The barista is the processor, drinks are jobs and a café minute is one CPU time unit. This model gives the processor one job at a time. A real barista can overlap tasks, and a real CPU can spend time switching jobs.</p>
          </details>
        </section>
      </div>
    </main>
  )
}

function Timeline({ title, run, unit, selected }: { title: string; run: Schedule; unit: string; selected: JobId }) {
  const ticks = Array.from({ length: run.length + 1 }, (_, index) => index)
  return (
    <figure className="mc-trace">
      <figcaption>{title}<span>{unit}</span></figcaption>
      <ol>
        {run.slices.map(({ id, start, end }) => (
          <li key={start} className={`mc-color-${id ?? 'idle'}`} data-selected={id === selected}
            style={{ width: `${(end - start) / run.length * 100}%` }}>
            <span aria-hidden="true">{id ?? 'Idle'}</span>
            <span className="sr-only">{id ? `Ticket ${id}` : 'Idle'}, from {start} to {end} {unit}.</span>
          </li>
        ))}
      </ol>
      <div className="mc-ticks" aria-hidden="true">
        {ticks.map(tick => <span key={tick} style={{ left: `${tick / run.length * 100}%` }}>{tick}</span>)}
      </div>
    </figure>
  )
}
