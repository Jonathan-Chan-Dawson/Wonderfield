export type JobId = 'A' | 'B' | 'C'
export type Job = { id: JobId; arrival: number; work: number }
export type Policy = 'fcfs' | 'round-robin'
export type Slice = { id: JobId | null; start: number; end: number }

export const orders = [
  { id: 'A', arrival: 0, work: 6 },
  { id: 'B', arrival: 0, work: 1 },
  { id: 'C', arrival: 0, work: 2 },
] as const satisfies readonly Job[]

export function schedule(jobs: readonly Job[], policy: Policy, quantum = 2) {
  if (policy === 'round-robin' && (!Number.isSafeInteger(quantum) || quantum < 1)) {
    throw new RangeError('A time slice must be a positive integer')
  }

  // Stable sorting preserves ticket order for simultaneous arrivals.
  const pending = [...jobs].sort((a, b) => a.arrival - b.arrival)
  const ready: Job[] = []
  const remaining = new Map(jobs.map(job => [job.id, job.work]))
  const first = new Map<JobId, number>()
  const finish = new Map<JobId, number>()
  const slices: Slice[] = []
  let clock = 0

  function admitArrivals() {
    while (pending.length && pending[0].arrival <= clock) ready.push(pending.shift()!)
  }

  admitArrivals()
  while (pending.length || ready.length) {
    const job = ready.shift()
    if (!job) {
      const next = pending[0].arrival
      slices.push({ id: null, start: clock, end: next })
      clock = next
      admitArrivals()
      continue
    }

    const work = remaining.get(job.id)!
    const duration = policy === 'fcfs' ? work : Math.min(work, quantum)
    if (!first.has(job.id)) first.set(job.id, clock)
    slices.push({ id: job.id, start: clock, end: clock + duration })
    clock += duration
    remaining.set(job.id, work - duration)

    // Arrivals during a turn, including its endpoint, join before an unfinished job requeues.
    admitArrivals()
    if (duration === work) finish.set(job.id, clock)
    else ready.push(job)
  }

  const timings = jobs.map(job => ({
    id: job.id,
    firstWait: first.get(job.id)! - job.arrival,
    wait: finish.get(job.id)! - job.arrival - job.work,
    finish: finish.get(job.id)!,
  }))
  return { slices, timings, length: clock, totalWait: timings.reduce((total, job) => total + job.wait, 0) }
}

export type Schedule = ReturnType<typeof schedule>
