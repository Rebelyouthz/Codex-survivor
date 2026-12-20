/** The warning, simulation and folding animation share one committed flight path. */
export const dive = { warning: 0.8, duration: 0.6, reach: 9.6, approach: 7.6, recovery: 0.8, cooldown: 2.45 } as const
export const diveSpeed = dive.reach / dive.duration
export function altitude(remaining: number) {
  const phase = 1 - remaining / dive.duration
  // Fold rapidly, skim the ground, then climb out after passing the original target.
  return 0.18 + 1.65 * Math.max(0, 1 - phase * 3.2) ** 2 + 0.9 * Math.max(0, (phase - 0.77) / 0.23) ** 2
}
