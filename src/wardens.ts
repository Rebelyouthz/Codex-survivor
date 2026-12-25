import type { ElementId } from './combat.ts'

// Both ground markers and simulation read the same locked volley, even
// when a hit changes the boss phase halfway through a wind-up.
export type Volley = {
  offsets: readonly number[]
  element: ElementId
  speed: number
  windup: number
  delay: number
  inward?: boolean
}
export const BOSS_FAN = [-0.82, -0.59, -0.39, -0.17, 0, 0.17, 0.39, 0.59, 0.82] as const
const wheel = (turn: number) => Array.from({ length: 12 }, (_, i) => ((i + turn) * Math.PI) / 6)
const ring: Volley = { offsets: BOSS_FAN, element: 'electric', speed: 9.3, windup: 0.69, delay: 0.85 }
const prism = (turn: number, delay: number): Volley => ({
  offsets: [-0.36, -0.18, 0, 0.18, 0.36].map((offset) => offset + turn),
  element: 'fire',
  speed: 8.8,
  windup: 0.52,
  delay,
})
const snow = (turn: number, inward = false): Volley => ({
  offsets: wheel(turn),
  element: 'ice',
  speed: inward ? 6 : 7,
  windup: inward ? 0.94 : 0.62,
  delay: inward ? 0.55 : 0.68,
  inward,
})
export const convergenceRadius = 13
const prismOpening = [prism(-0.2, 0.72), prism(0.2, 1.3)]
const prismEcho = [prism(-0.36, 0.18), prism(0, 0.18), prism(0.36, 1.1)]
const curatorOpening = [snow(0), snow(0.5)]
const curatorCollapse = [snow(0), snow(0.5, true), snow(0.25), snow(0.75, true)]
export function lockedVolley(stage: number, late: boolean, index: number): Volley | undefined {
  // The host of the last map fights by rules of his own (host.ts).
  if (stage === 4) return undefined
  if (stage === 1) return late ? ring : undefined
  const sequence = stage === 2 ? (late ? prismEcho : prismOpening) : late ? curatorCollapse : curatorOpening
  return sequence[index % sequence.length]
}
export const wardenHints = [
  ['Watch the gaps in the ring.', 'Phase II · Step between the bolts.'],
  ['Fire sweeps left, then right.', 'Phase II · Three sweeps, then strike.'],
  ['Step between the ice spokes.', 'Phase II · Watch the ice close inward.'],
  ['Count his knocks.', 'Four knocks · Stand in the open door.', 'The last guests · Two doors will close.'],
]
