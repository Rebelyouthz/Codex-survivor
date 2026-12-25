import type { EnemyKind } from './combat.ts'

/** Forward swing of the upper arm (0 hangs, -1.57 points ahead, -3 overhead), spread, elbow. */
export type Arm = readonly [pitch: number, open: number, elbow: number]

/** How one individual carries itself. Every spawn draws one from its kind's list. */
export interface Manner {
  /** Forward lean of the spine at rest, and what a full stride adds to it. */
  lean: number
  rush: number
  crouch: number
  /** Share of the leg's swing that the arms answer with. */
  swing: number
  arm: Arm
  /** Roll of the hips and the weight shifted onto the standing leg. */
  sway: number
  /** Stride length against the common one. */
  stride: number
  /** How high the free foot is carried. */
  lift: number
}

const manner = (
  lean: number,
  rush: number,
  crouch: number,
  swing: number,
  arm: Arm,
  sway: number,
  stride: number,
  lift: number,
): Manner => ({ lean, rush, crouch, swing, arm, sway, stride, lift })

export const MANNERS: Record<EnemyKind, readonly Manner[]> = {
  grunt: [
    // A long, hungry lope.
    manner(0.2, 0.28, 0.02, 0.74, [-0.12, 0.2, -0.62], 1, 1.08, 1),
    // Stalks with both hands ready.
    manner(0.34, 0.2, 0.09, 0.3, [-0.82, 0.42, -0.95], 0.7, 0.94, 0.8),
    // Lurches, arms left behind.
    manner(0.12, 0.42, 0.03, 0.44, [0.36, 0.26, -0.3], 1.7, 1, 0.65),
    // Scuttles low, talons near the ground.
    manner(0.62, 0.22, 0.17, 0.9, [-0.2, 0.36, -0.36], 0.8, 0.9, 1.25),
  ],
  shooter: [
    manner(0.05, 0.16, 0, 0.34, [-0.46, 0.24, -1.05], 0.8, 1, 0.9),
    manner(0.18, 0.12, 0.08, 0.24, [-0.2, 0.5, -0.9], 1.1, 0.88, 0.75),
    manner(-0.04, 0.24, 0, 0.6, [0.06, 0.18, -0.5], 0.9, 1.1, 1.1),
  ],
  brute: [
    // Knuckles low, the weight thrown from side to side.
    manner(0.36, 0.12, 0.09, 0.52, [-0.16, 0.3, -0.42], 1.8, 1, 0.8),
    manner(0.12, 0.14, 0.01, 0.62, [0.02, 0.44, -0.62], 2.1, 1.06, 1.15),
    manner(0.24, 0.26, 0.05, 0.4, [0.3, 0.36, -0.5], 1.5, 1, 0.8),
  ],
  boss: [manner(0.08, 0.13, 0, 0.44, [-0.05, 0.38, -0.6], 1.3, 1.08, 0.9)],
  wing: [
    manner(0.52, 0, 0, 0.1, [-0.2, 0.24, -1.05], 1, 1, 1),
    manner(0.34, 0, 0, 0.1, [-0.7, 0.36, -0.8], 1, 1, 1),
    manner(0.72, 0, 0, 0.1, [0.5, 0.16, -0.55], 1, 1, 1),
  ],
  ram: [manner(0, 0, 0, 0, [0, 0, 0], 1, 1, 1)],
  seer: [
    manner(0.06, 0, 0, 0.05, [-0.5, 0.62, -0.9], 1, 1, 1),
    manner(0.16, 0, 0, 0.05, [-0.15, 0.44, -1.35], 1, 1, 1),
  ],
}

export interface Beat {
  lead: Arm
  off: Arm
  pitch: number
  /** Turn of the shoulders, towards the striking side. */
  twist: number
  hip: number
}
export interface Blow {
  wind: Beat
  strike: Beat
  /** How far the body throws itself forward, in model units. */
  lunge: number
}
const beat = (lead: Arm, off: Arm, pitch: number, twist: number, hip: number): Beat => ({
  lead,
  off,
  pitch,
  twist,
  hip,
})

const rake: Blow = {
  wind: beat([-2.75, 0.5, -1.25], [-0.75, 0.32, -1.3], -0.26, 0.62, -0.02),
  strike: beat([-0.72, -0.12, -0.12], [0.85, 0.42, -0.5], 0.62, -0.74, -0.13),
  lunge: 0.3,
}
const sweep: Blow = {
  wind: beat([-0.62, 1.42, -0.95], [-0.95, 0.16, -1.5], 0.1, 0.98, -0.08),
  strike: beat([-1.38, -0.62, -0.2], [0.62, 0.62, -0.42], 0.4, -1.05, -0.1),
  lunge: 0.24,
}
const pounce: Blow = {
  wind: beat([0.92, 0.62, -0.95], [0.86, 0.6, -0.9], 0.5, 0.06, -0.2),
  strike: beat([-1.92, 0.1, -0.1], [-1.72, 0.14, -0.22], 0.66, -0.1, -0.03),
  lunge: 0.42,
}
const thrust: Blow = {
  wind: beat([0.7, 0.3, -2.05], [-1.35, 0.12, -0.3], -0.02, 0.86, -0.07),
  strike: beat([-1.6, -0.06, -0.04], [0.5, 0.34, -1.1], 0.44, -0.82, -0.09),
  lunge: 0.36,
}
const smash: Blow = {
  wind: beat([-2.95, 0.3, -0.75], [-2.8, 0.34, -0.85], -0.36, 0.08, 0.05),
  strike: beat([-0.78, -0.02, -0.08], [-0.7, 0.02, -0.12], 0.92, -0.1, -0.24),
  lunge: 0.16,
}
const hook: Blow = {
  wind: beat([0.35, 1.18, -0.85], [-0.85, 0.2, -1.4], 0.08, 1.1, -0.1),
  strike: beat([-1.5, -0.5, -0.4], [0.7, 0.55, -0.4], 0.34, -1.12, -0.09),
  lunge: 0.26,
}
const upper: Blow = {
  wind: beat([0.95, 0.42, -1.2], [-0.9, 0.3, -1.3], 0.52, 0.8, -0.24),
  strike: beat([-2.62, 0.1, -0.75], [0.62, 0.42, -0.5], -0.18, -0.72, 0.06),
  lunge: 0.2,
}
// Ranged kinds throw, push and call down.
const pitch: Blow = {
  wind: beat([-1.5, 1.05, -2.0], [-1.5, 0.02, -0.12], -0.2, 0.72, -0.03),
  strike: beat([-1.5, -0.1, -0.04], [0.55, 0.45, -0.85], 0.36, -0.7, -0.07),
  lunge: 0.14,
}
const push: Blow = {
  wind: beat([-0.75, 0.06, -2.05], [-0.72, 0.06, -2.05], -0.16, 0.12, -0.1),
  strike: beat([-1.6, 0.2, -0.06], [-1.56, 0.2, -0.08], 0.32, -0.06, -0.03),
  lunge: 0.12,
}
const summon: Blow = {
  wind: beat([-2.7, 0.72, -0.5], [-2.55, 0.76, -0.55], -0.3, 0.1, 0.04),
  strike: beat([-1.15, 0.42, -0.14], [-1.1, 0.44, -0.18], 0.38, -0.08, -0.1),
  lunge: 0.08,
}
export const BLOWS: Record<EnemyKind, readonly Blow[]> = {
  grunt: [rake, sweep, pounce, thrust],
  shooter: [pitch, push, summon],
  brute: [smash, hook, upper],
  boss: [summon, pitch, push],
  wing: [pounce, summon, push],
  ram: [rake],
  seer: [summon, pitch, push],
}

/** Where a foot is within its step. Shared scratch: read it before the next call. */
export const step = { reach: 0, rise: 0, roll: 0 }

/** Share of a cycle that one foot spends on the ground. */
export function stance(run: number) {
  return 0.57 - 0.17 * run
}
function ease(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/**
 * Heel, flat, toe, swing. `reach` runs from 1 ahead of the hip to -1 behind it
 * and is linear while the foot is planted, so that it never slides.
 */
export function footfall(phase: number, run: number, out = step) {
  const ground = stance(run)
  const u = phase - Math.floor(phase)
  if (u < ground) {
    const t = u / ground
    const peel = ease(0.58, 1, t)
    out.reach = 1 - 2 * t
    out.rise = 0.35 * peel
    out.roll = 0.72 * peel - 0.3 * (1 - ease(0, 0.24, t))
  } else {
    const t = (u - ground) / (1 - ground)
    out.reach = -Math.cos(t * Math.PI)
    // The knee folds early and the foot reaches out late.
    const s = Math.sin(Math.PI * Math.pow(t, 0.82))
    out.rise = 0.35 * (1 - ease(0, 0.4, t)) + s
    out.roll = 0.72 - 1.02 * ease(0.08, 0.8, t)
  }
  return out
}
