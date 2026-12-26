export const CHALLENGES = [
  { id: 'keeper', title: 'Play the Keeper', summary: 'Choose the reply after a gate is picked.' },
  { id: 'transfer', title: 'Find the safer route', summary: 'Try the same idea with a rescue sled.' },
  { id: 'disagree', title: 'Make them disagree', summary: 'Design a test for two rival rules.' },
  { id: 'glitch', title: 'Glitch challenge', summary: 'Check one deliberately faulty claim.' },
] as const

export type ChallengeId = (typeof CHALLENGES)[number]['id']
export type Pair = readonly [number, number]
export type Outlet = 0 | 1
export type Policy = 'lower' | 'second'
export type Route = 'ridge' | 'valley'

const keeperGates = [
  { name: 'East', pair: [4, 6] },
  { name: 'West', pair: [8, 2] },
  { name: 'West', pair: [4, 4] },
] as const

const transferRoutes = [
  { ridge: [3, 7], valley: [9, 1] },
  { ridge: [5, 3], valley: [3, 8] },
] as const

export const glitchRoutes = { ridge: [2, 9], valley: [5, 6] } as const
export const defaultPair = [8, 2] as const

export function keeperGate(round: number) {
  return keeperGates[round % keeperGates.length]
}

export function transferBoard(round: number) {
  return transferRoutes[round % transferRoutes.length]
}

export function replyValue(pair: Pair, policy: Policy) {
  return policy === 'lower' ? Math.min(...pair) : pair[1]
}

export function keeperReply(pair: Pair, outlet: Outlet) {
  const given = pair[outlet]
  const lowest = replyValue(pair, 'lower')
  return { given, lowest, correct: given === lowest, tie: pair[0] === pair[1] }
}

export function chooseRoute(routes: Record<Route, Pair>, choice: Route) {
  const ridge = replyValue(routes.ridge, 'lower')
  const valley = replyValue(routes.valley, 'lower')
  const best = Math.max(ridge, valley)
  const guarantees = { ridge, valley }
  return { guarantees, best, correct: guarantees[choice] === best, tie: ridge === valley }
}

export function lockPolicy(round: number): Policy {
  return round % 2 === 0 ? 'lower' : 'second'
}

// Only measured values are visible. Equal forecasts can't identify a hidden policy.
export function runExperiment(pair: Pair, hidden: Policy) {
  const lower = replyValue(pair, 'lower')
  const second = replyValue(pair, 'second')
  return { lower, second, observed: hidden === 'lower' ? lower : second, distinguishes: lower !== second }
}
