import type { Campaign } from './campaign.ts'

export const SOCOTRA = 18, DANAKIL = 19, TIANMEN = 20
export const eyries = [SOCOTRA, DANAKIL, TIANMEN] as const
export type AerieIndex = (typeof eyries)[number]

export function isAerie(index?: number): index is AerieIndex {
  return index === SOCOTRA || index === DANAKIL || index === TIANMEN
}

// The flight log has exactly three places. A memory or high score does not
// substitute for a complete crossing in sequence.
export function flightLog(c: Campaign) {
  let wins = 0
  for (const page of c.log?.aerie ?? []) {
    if (!page?.time || page.signals !== 3 || wins === 3) break
    wins++
  }
  return wins
}

export const bondActions = ['Line the nest', 'Answer nine knocks', 'Offer the saddle'] as const
export const bondMessages = [
  'Tuck Liv’s coat under the egg. Each new chapter earns one act of care.',
  'Hold out your hand. Kindle knows the rhythm Sera tapped on the glass.',
  'Set the saddle down and let Kindle decide when to come to you.',
  'Dash to fly for 4s. Steer as usual. Kindle breathes fire three times. Ready again after 36s.',
] as const
export function nestLevel(c: Campaign) {
  return c.cleared.liv === 4 ? flightLog(c) : 0
}
export const watchPrizes = {
  1: { scrap: 5, essence: 2 },
  2: { ore: 6, essence: 4 },
  3: { ore: 8, essence: 8 },
}
export function watchLimit(bonds: number) {
  return bonds < 2 ? 0 : bonds < 3 ? 1 : 3
}
/** The hatchling keeps one watch. The grown dragon unlocks a second,
 * then the final watch once both previous nights are in the log. */
export function nestWatches(c: Campaign) {
  const bonds = Math.min(nestLevel(c), c.log?.care ?? 0)
  const limit = watchLimit(bonds)
  return limit === 3 && (c.log?.firewatch ?? 0) < 2 ? 2 : limit
}
export function readyToFly(c: Campaign) {
  return nestLevel(c) === 3 && c.log?.care === 3
}

export const SKY_TICKS = 240
export const SKY_WAIT = 2160
/** The takeoff and landing blend both the saddle and the rider's knees. */
export function lift(age: number) {
  if (age < 0 || age >= SKY_TICKS) return 0
  const t = Math.min(1, age / 30, (SKY_TICKS - age) / 42)
  return t*t*(3-2*t)
}
