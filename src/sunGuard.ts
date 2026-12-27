import type { SunEnemy } from './sunBody.ts'

/** One profile per guardian. The painted axes and the hit test share these metres.
 * The clock is the imported clip, so slowing a wind-up delays contact as well. */
export type GuardAttack = {
  seconds: number
  at: number
  width: number
  depth: number
  power: number
  step: number
  angle: number
  eye?: boolean
}

type Guard = {
  title: string
  tint: number
  reach: number
  sweepReach: number
  rest: number
  walk: number
  run: number
  flank: number
  stun: number
  fall: number
  strike: GuardAttack
  sweep: GuardAttack
}

export const court = {
  warden: {
    title: 'Gate Warden', tint: 0xffcb76, reach: 2.45, sweepReach: 1.78, rest: .66,
    walk: 1.64, run: 3.64, flank: 0, stun: .21, fall: 1.72,
    // A long thrust then a rising cut across the front.
    strike: { seconds: 2.05, at: .27, width: .56, depth: 1.36, power: 14, step: .22, angle: 0 },
    sweep: { seconds: 1.95, at: .33, width: 2.04, depth: .99, power: 12, step: 0, angle: 0 },
  },
  sobek: {
    title: 'Sobek', tint: 0x7ae2af, reach: 3.1, sweepReach: 1.74, rest: 1.13,
    walk: 2.03, run: 4.12, flank: 0, stun: .17, fall: 1.66,
    // Sink, spring towards the locked target, then make room with a twisting backhand.
    strike: { seconds: 1.4, at: .58, width: .93, depth: 1.15, power: 15, step: .62, angle: 0 },
    sweep: { seconds: 1.72, at: .38, width: 1.82, depth: 1.64, power: 11, step: 0, angle: 0 },
  },
  scribe: {
    title: 'Star Scribe', tint: 0xcbb4ff, reach: 7.3, sweepReach: 7.3, rest: 1.32,
    walk: 1.14, run: 2.82, flank: .86, stun: .43, fall: 2.12,
    // A meridian, then an eclipse with a safe central opening.
    strike: { seconds: 2, at: .42, width: .68, depth: 2.78, power: 13, step: 0, angle: 0 },
    sweep: { seconds: 2.2, at: .46, width: 2.43, depth: 1.81, power: 16, step: 0, angle: 0, eye: true },
  },
  ibis: {
    title: 'Moon Ibis', tint: 0x79dfff, reach: 6.62, sweepReach: 6.62, rest: 1.04,
    walk: 1.42, run: 3.12, flank: 1.86, stun: .47, fall: 1.89,
    // The ink stroke leads a moving target, then cuts across its retreat.
    strike: { seconds: 1.66, at: .48, width: .79, depth: 1.43, power: 11, step: 0, angle: .56 },
    sweep: { seconds: 1.57, at: .68, width: 2.42, depth: .72, power: 13, step: 0, angle: -.28 },
  },
} as const satisfies Record<string, Guard>
export type CourtGuard = keyof typeof court
export function guardFor(unit: SunEnemy): Guard | undefined {
  return Object.hasOwn(court, unit) ? court[unit as CourtGuard] : undefined
}

export const SUN_FOOT = .13

/** Convert the offset from the committed strike to the same rotated plane
 * the ring was painted in. Only the outside edge includes Liv's foot radius. */
export function guardContact(dx: number, dz: number, heading: number, attack: GuardAttack, eye: number) {
  const c = Math.cos(heading), s = Math.sin(heading)
  const across = dx * c - dz * s, along = dx * s + dz * c
  if (attack.eye && Math.hypot(across / attack.width, along / attack.depth) <= eye) return false
  return Math.hypot(across / (attack.width + SUN_FOOT), along / (attack.depth + SUN_FOOT)) < 1
}
