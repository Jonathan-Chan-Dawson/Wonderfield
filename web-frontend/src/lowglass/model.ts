export type Side = 'West' | 'East'
export type Scores = [number, number, number, number]

export type Survey = {
  scores: Scores
  pick: Side | null
  lens: boolean
  solved: boolean
  reversed: boolean
  tied: boolean
  seed: number
  nickname: string
  reducedMotion: boolean
  quiet: boolean
  attempts: number
}

const original: Scores = [8, 2, 4, 6]

export function initialSurvey(seed: number): Survey {
  return {
    scores: [...original],
    pick: null,
    lens: false,
    solved: false,
    reversed: false,
    tied: false,
    seed,
    nickname: 'Infinity',
    reducedMotion: false,
    quiet: false,
    attempts: 0,
  }
}

export function evaluate([a, b, c, d]: Scores) {
  // The Keeper chooses the lower reply within each gate, even for negative scores.
  const West = Math.min(a, b)
  const East = Math.min(c, d)
  const winner: Side | 'Either' = West === East ? 'Either' : West > East ? 'West' : 'East'
  return { West, East, best: Math.max(West, East), winner }
}

export function choose(s: Survey, side: Side): Survey {
  const { winner } = evaluate(s.scores)
  const startingCase = original.every((value, index) => s.scores[index] === value)
  return {
    ...s,
    pick: side,
    attempts: Math.min(s.attempts + 1, Number.MAX_SAFE_INTEGER),
    solved: s.solved || (startingCase && side === winner),
    reversed: s.reversed || (s.scores[1] !== original[1] && winner === 'West' && side === 'West'),
    tied: s.tied || winner === 'Either',
  }
}

export function tune(s: Survey, value: number): Survey {
  if (!Number.isFinite(value)) return s
  const scores: Scores = [...s.scores]
  scores[1] = Math.max(0, Math.min(9, Math.round(value)))
  // Retain the pick for comparison. Only an explicit crossing earns a discovery.
  return { ...s, scores }
}

const fields = Object.keys(initialSurvey(0))

/** Validate parsed local JSON. Only the second score can vary on this island. */
export function isSurvey(value: unknown): value is Survey {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  if (Object.keys(value).length !== fields.length ||
      !fields.every(key => Object.prototype.hasOwnProperty.call(value, key))) return false

  const s = value as Record<string, unknown>
  const scores = s.scores
  if (!Array.isArray(scores) || scores.length !== 4 ||
      scores[0] !== original[0] || scores[2] !== original[2] || scores[3] !== original[3] ||
      !Number.isInteger(scores[1]) || scores[1] < 0 || scores[1] > 9) return false

  if (typeof s.nickname !== 'string' || !s.nickname.trim() || s.nickname.length > 32 ||
      /[\x00-\x1f\x7f]/.test(s.nickname)) return false
  if (typeof s.seed !== 'number' || !Number.isSafeInteger(s.seed) || s.seed < 0 ||
      typeof s.attempts !== 'number' || !Number.isSafeInteger(s.attempts) || s.attempts < 0) return false
  if (![s.lens, s.solved, s.reversed, s.tied, s.reducedMotion, s.quiet]
      .every(flag => typeof flag === 'boolean')) return false

  // Past discoveries survive tuning, so the current scores cannot prove them.
  // Each requires a separate choice and every choice leaves a selected gate.
  const discoveries = [s.solved, s.reversed, s.tied].filter(Boolean).length
  return s.attempts >= discoveries &&
    (s.attempts === 0 ? s.pick === null : s.pick === 'West' || s.pick === 'East')
}
