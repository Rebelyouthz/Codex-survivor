import type { Breed } from './bestiary.ts'
import type { Demise } from './demise.ts'
import { swing, type Pose } from './motion.ts'

// For creatures sharing a retargeted capture. Offsets are relative to the
// captured guard, in radians. Lower body stays on the locomotion solver.
type Accent = {
  lean: number
  roll: number
  reach: number
  guard: number
  lead: number
  recoil: number
  fold: number
  twist: number
  release: number
}
// Lean and shoulder roll, free arm and guard, attack lead, recoil, then
// the fold, turn and release spin of an unrestrained collapse.
function actor(
  lean: number,
  roll: number,
  reach: number,
  guard: number,
  lead: number,
  recoil: number,
  fold: number,
  twist: number,
  release: number,
): Accent {
  return { lean, roll, reach, guard, lead, recoil, fold, twist, release }
}
export const accents: Record<Breed, Accent> = {
  hollow: actor(-0.15, 0.14, 0.42, -0.19, -0.1, 0.37, -0.31, -0.48, -1.7),
  skeleton: actor(0.04, 0.04, 0.08, 0.28, 0.09, -0.28, -0.43, 0.07, 0.45),
  dogman: actor(-0.14, 0.11, -0.19, 0.18, 0.19, 0.26, -0.49, 0.22, 1.43),
  rake: actor(-0.21, 0.17, 0.23, 0.27, -0.23, -0.33, 0.16, -0.51, -2.16),
  mantid: actor(0.02, 0.06, 0.49, 0.48, 0.12, 0.19, 0.35, 0.08, -0.92),
  grey: actor(0.08, 0.02, -0.16, -0.15, -0.07, -0.38, 0.26, -0.32, -1.4),
  mothman: actor(-0.1, 0.07, -0.24, -0.26, 0.11, 0.32, -0.57, 0.41, 2.4),
  werewolf: actor(-0.04, 0.21, -0.24, -0.29, -0.16, 0.41, 0.48, 0.28, 1.76),
  wendigo: actor(-0.22, 0.13, 0.18, -0.34, 0.16, -0.45, -0.58, -0.12, -0.74),
  king: actor(0.04, 0.046, 0.09, 0.19, -0.1, 0.18, -0.24, 0.19, 0.38),
  troll: actor(-0.18, 0.19, -0.4, -0.17, 0.23, -0.25, -0.63, 0.32, 0.71),
  jotun: actor(0.03, 0.07, -0.02, 0.22, -0.13, 0.14, 0.31, -0.17, -0.41),
  reptile: actor(-0.09, 0.15, 0.13, 0.26, 0.24, 0.31, -0.48, 0.57, 2.32),
  acolyte: actor(-0.11, 0.07, 0.28, 0.18, -0.07, -0.37, -0.49, -0.16, -0.83),
  hexer: actor(0.06, 0.03, 0.38, 0.45, 0.09, 0.32, 0.46, 0.12, 0.9),
  goblin: actor(-0.2, 0.23, 0.36, -0.19, 0.22, -0.46, 0.12, 0.55, 2.89),
  quiet: actor(0.02, 0.02, -0.09, 0.06, -0.06, 0.22, -0.26, 0.32, 1.32),
  draugr: actor(-0.08, 0.12, 0.24, 0.11, -0.12, -0.31, -0.36, -0.29, -0.95),
  visitor: actor(-0.16, 0.16, 0.29, -0.1, 0.18, 0.4, 0.38, 0.51, 2.18),
  bockfot: actor(0.09, 0.05, 0.22, 0.24, 0.14, -0.27, 0.23, -0.38, -1.15),
  bones: actor(-0.06, 0.1, -0.12, 0.03, -0.21, 0.36, -0.52, -0.37, -2.44),
}
export function characterPose(
  pose: Pose,
  breed: Breed,
  step: number,
  walk: number,
  strike: number,
  hit: number,
  strength: number,
) {
  const a = accents[breed]
  const wave = Math.sin(step * 2 * Math.PI) * walk
  const hold = (1 - strike) * strength
  swing(pose, 1, 15, 0, 0, 1, (a.lean * (0.35 + 0.65 * walk) - 0.05 * strike) * strength)
  swing(pose, 3, 15, 1, 0, 0, (wave * a.roll + hit * a.recoil) * strength)
  swing(pose, 3, 15, 0, 1, 0, (a.lead * strike + wave * a.roll * 0.45) * strength)
  swing(pose, 4, 5, 0, 0, 1, -a.lean * hold * 0.66)
  swing(pose, 7, 10, 0, 0, 1, (a.reach + wave * a.guard * 0.48) * hold)
  swing(pose, 12, 15, 0, 0, 1, (a.guard - wave * a.reach * 0.48) * hold)
}
export function collapsePose(pose: Pose, breed: Breed, weight: number) {
  const a = accents[breed]
  swing(pose, 1, 15, 0, 0, 1, a.fold * weight)
  swing(pose, 3, 15, 0, 1, 0, a.twist * weight)
  swing(pose, 4, 5, 1, 0, 0, -a.twist * 0.76 * weight)
  swing(pose, 7, 10, 0, 0, 1, (a.reach - a.fold) * weight)
  swing(pose, 12, 15, 0, 0, 1, (a.guard + a.fold) * weight)
}
export function releaseAccent(plan: Demise, breed: Breed) {
  // A rigid freeze or supernatural implosion overrides normal muscle response.
  if (plan.frost > 0.5 || plan.implode || plan.crush || plan.burst) return
  const a = accents[breed]
  plan.spin += a.release
  plan.tumble += a.fold * 1.35
  if (plan.hold > 0) plan.hold *= 1 + Math.abs(a.twist) * 0.38
}
