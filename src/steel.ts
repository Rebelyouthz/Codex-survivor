/**
 * The two powers of drawn steel: blades that circle Liv, and a scythe that reaps around her.
 * Both cut whatever their edge passes in a tick, so a foe is hit once per pass, exactly when the edge
 * is seen to reach it, and no list of who was hit has to be kept.
 */
const TURN = Math.PI * 2
/** Radians a circling blade travels each tick: a little under one lap a second. */
export const BLADE_STEP = 0.098
/** Ticks one reaping sweep takes. */
export const REAP_TICKS = 20
/** Ticks between a sweep and its return. */
export const REAP_REST = 7

export type Blades = { count: number; radius: number; angle: number; until: number }
export type Scythe = { twin?: boolean; began: number; from: number; span: number; radius: number; back: boolean }

export const bladeCount = (rank: number, extra = 0) =>
  Math.min(8, 2 + Number(rank >= 3) + Number(rank >= 6) + Number(rank >= 8) + extra)

const wrap = (angle: number) => ((angle % TURN) + TURN) % TURN

/** Did one of `count` evenly spaced blades pass `bearing` while the ring turned from `angle` by `step`? */
export function bladePassed(bearing: number, angle: number, step: number, count: number) {
  const gap = TURN / count
  return wrap(bearing - angle) % gap < step
}

/** Where the scythe's edge is, 0 to 1 along its sweep: a drawn-back start, a fast middle, a heavy finish. */
export function reapProgress(ticks: number) {
  const t = Math.max(0, Math.min(1, ticks / REAP_TICKS))
  return t * t * (3 - 2 * t)
}

/** Did the edge pass `bearing` between two points of its sweep? */
export function reapPassed(bearing: number, from: number, span: number, before: number, now: number) {
  const along = wrap(span > 0 ? bearing - from : from - bearing) / Math.abs(span)
  return along >= before && along < now
}
