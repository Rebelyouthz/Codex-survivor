import type { Enemy } from './combat.ts'

/** The combat root follows the dive path. Ease a wounded bat onto its
 * feet instead of dropping the entire hover offset on the final tick. */
export function batHeight(e: Enemy, z = e.z) {
  const offset = e.breed ? 1.18 : .86
  if (!e.crippled && !e.lostArm) return z + offset
  return z + .17 + (offset - .17) * Math.min(1, z / .6)
}

/** The warning, simulation and folding animation share one committed flight path. */
export const dive = { warning: 0.8, duration: 0.6, reach: 9.6, approach: 7.6, recovery: 0.8, cooldown: 2.45 } as const
export const diveSpeed = dive.reach / dive.duration
export function altitude(remaining: number) {
  const phase = 1 - remaining / dive.duration
  // Fold rapidly, skim the ground, then climb out after passing the original target.
  return 0.18 + 1.65 * Math.max(0, 1 - phase * 3.2) ** 2 + 0.9 * Math.max(0, (phase - 0.77) / 0.23) ** 2
}
