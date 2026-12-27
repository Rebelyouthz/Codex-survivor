import { approach } from './bodyLanguage.ts'
import type { Skeleton } from './motion.ts'
import type { CombatEvent } from './combat.ts'
import { bladeContact, reaction } from './reaction.ts'
import type { Breed } from './bestiary.ts'
import type { Demise } from './demise.ts'
import { swing, type Pose, type ClipName } from './motion.ts'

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
  ashmaw: actor(-0.09, 0.18, -0.19, -0.21, 0.25, -0.53, -0.56, -0.37, 2.12),
  vampire: actor(0.06, 0.1, 0.41, 0.12, -0.07, -0.42, 0.28, 0.55, -2.25),
  goatman: actor(-0.15, 0.19, -0.22, -0.16, 0.12, 0.28, -0.61, -0.11, 0.91),
  devil: actor(0.02, 0.14, 0.34, -0.24, 0.27, -0.2, 0.39, -0.41, -1.08),
  ashguard: actor(0.03, 0.05, 0.19, 0.27, 0.09, 0.34, -0.38, 0.24, 1.53),
  rimejaw: actor(-0.11, 0.12, -0.12, -0.2, -0.17, 0.51, -0.31, 0.6, 2.45),
  frostseer: actor(0.09, 0.03, 0.46, 0.03, -0.06, -0.34, 0.51, 0.04, -0.66),
  veil: actor(-0.18, 0.16, 0.1, -0.29, -0.18, 0.45, -0.62, -0.32, 2.63),
  cantor: actor(0.11, 0.05, 0.29, 0.35, 0.13, -0.31, 0.24, -0.62, -1.8),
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
  skeleton?: Skeleton,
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

  if (skeleton) approach(pose,breed,skeleton,walk,strike,strength)
  if (breed === 'acolyte' || breed === 'cantor' || breed === 'veil') {
    // The scarf and split cassock clear the planted leg. Let the captured
    // foot placement take over on the first step or the wind-up.
    const ready = hold * (1 - walk)
    const spread = (breed === 'cantor' ? .19 : breed === 'veil' ? .24 : .16) * ready
    swing(pose, 16, 17, 1, 0, 0, spread)
    swing(pose, 20, 21, 1, 0, 0, -spread)
    if (breed !== 'cantor') {
      swing(pose, 7, 10, 1, 0, 0, .13 * ready)
      swing(pose, 12, 15, 1, 0, 0, -.16 * ready)
      swing(pose, 13, 15, 0, 0, 1, (breed === 'veil' ? .61 : .4) * ready)
    }
  }
  if (breed === 'ashmaw') {
    // Open the hips to keep the retargeted gait clear of the skirt.
    const spread = .16 * strength
    swing(pose, 16, 17, 1, 0, 0, spread)
    swing(pose, 20, 21, 1, 0, 0, -spread)
    const ready = hold * (1 - walk)
    // Weight over flexed knees. The low, outside elbow trails the shoulder.
    swing(pose, 16, 16, 0, 0, 1, .32 * ready)
    swing(pose, 20, 20, 0, 0, 1, .26 * ready)
    swing(pose, 17, 17, 0, 0, 1, -.21 * ready)
    swing(pose, 21, 21, 0, 0, 1, -.23 * ready)
    swing(pose, 7, 10, 1, 0, 0, (.38 + .08 * wave) * hold)
    swing(pose, 12, 15, 1, 0, 0, (-.38 + .08 * wave) * hold)
    swing(pose, 8, 10, 0, 0, 1, .93 * ready + .15 * hold)
    swing(pose, 13, 15, 0, 0, 1, .77 * ready + .16 * hold)
    swing(pose, 4, 5, 0, 1, 0, -.13 * wave * hold)
  }
}
export function collapsePose(pose: Pose, breed: Breed, weight: number) {
  const a = accents[breed]
  swing(pose, 1, 15, 0, 0, 1, a.fold * weight)
  swing(pose, 3, 15, 0, 1, 0, a.twist * weight)
  swing(pose, 4, 5, 1, 0, 0, -a.twist * 0.76 * weight)
  swing(pose, 7, 10, 0, 0, 1, (a.reach - a.fold) * weight)
  swing(pose, 12, 15, 0, 0, 1, (a.guard + a.fold) * weight)
  if (breed === 'ashmaw') {
    swing(pose, 8, 10, 0, 1, 0, -.58 * weight)
    swing(pose, 13, 15, 0, 1, 0, .58 * weight)
    swing(pose, 4, 5, 0, 0, 1, -.31 * weight)
  }
}
export function releaseAccent(plan: Demise, breed: Breed) {
  // A rigid freeze or supernatural implosion overrides normal muscle response.
  if (plan.frost > 0.5 || plan.implode || plan.crush || plan.burst) return
  const a = accents[breed]
  plan.spin += a.release
  plan.tumble += a.fold * 1.35
  if (plan.hold > 0) plan.hold *= 1 + Math.abs(a.twist) * 0.38
}

// The capture is retimed by the simulation. Use that same contact frame for
// anticipation, impact and follow-through, even if the actor is slowed.
export function strikePose(pose: Pose, breed: Breed, clip: ClipName, at: number, contact: number, mirror: boolean, weight: number) {
  if (at >= contact + .44 || weight <= 0) return
  const phase = Math.max(0, Math.min(1, at / Math.max(.001, contact)))
  // Ease in and out at each boundary, including the first recovery frame.
  const pull = phase < 1 ? Math.sin(Math.PI * phase) ** 2 * weight : 0
  const delta = at - contact
  const hit = Math.abs(delta) < .16 ? (.5 + .5*Math.cos(Math.PI * delta / .16)) * weight : 0
  const follow = delta > 0 ? Math.sin(Math.PI * delta / .44) ** 2 * weight : 0
  // Contact arrests the weapon first. The chest absorbs the load a few
  // frames later and the smaller joints return last, with no resting offset.
  const sink = delta > 0 && delta < .24 ? Math.sin(Math.PI * delta / .24) ** 2 * weight : 0
  const settle = delta > .15 ? Math.sin(Math.PI * (delta-.15) / .29) ** 2 * weight : 0
  const side = mirror ? -1 : 1
  const arm = mirror ? 7 : 12
  const free = mirror ? 12 : 7
  switch (breed) {
    case 'bones':
      // An uneven, low sweep. Its empty shoulder hangs back as the wrist falls.
      swing(pose, 2, 15, 1, 0, 0, side * (.24*pull - .18*hit - .11*follow))
      swing(pose, free, free+3, 0, 0, 1, -.32*pull + .16*follow)
      swing(pose, arm+1, arm+3, 0, 1, 0, side * (-.23*pull + .17*hit))
      swing(pose, 4, 5, 1, 0, 0, side * (-.19*pull + .1*follow))
      break
    case 'rake':
      // Lift the elbow first, then snag and pull back with the wrist.
      swing(pose, 3, 15, 0, 0, 1, -.23*pull - .09*hit + .14*follow)
      swing(pose, arm, arm+3, 1, 0, 0, side * (-.48*pull + .19*hit))
      swing(pose, arm+1, arm+3, 0, 0, 1, .34*pull - .21*hit + .22*follow)
      swing(pose, 4, 5, 0, 0, 1, .18*pull - .2*follow)
      break
    case 'skeleton':
      // Keep the buckler side forward even during the overhead blow.
      swing(pose, free-1, free+3, 0, 1, 0, side * (-.21*pull + .09*follow))
      if (clip === 'slam') {
        swing(pose, 2, 15, 0, 0, 1, .19*pull - .13*hit)
        swing(pose, arm, arm+3, 0, 0, 1, .34*pull - .13*follow)
      } else {
        swing(pose, 2, 15, 0, 1, 0, side * (-.28*pull + .22*hit + .24*follow))
        swing(pose, 4, 5, 0, 1, 0, side * (.24*pull - .14*hit - .18*follow))
      }
      break
    case 'dogman':
      // Tuck the chin for the bite. On a standing rake the other paw braces.
      swing(pose, 4, 5, 0, 0, 1, -.29*pull + .14*hit - .25*follow)
      if (clip === 'pounce') {
        swing(pose, 1, 15, 0, 0, 1, -.16*pull + .12*hit - .15*follow)
        swing(pose, 8, 10, 0, 0, 1, .37*pull - .21*hit)
        swing(pose, 13, 15, 0, 0, 1, .37*pull - .21*hit)
      } else {
        swing(pose, free, free+3, 0, 0, 1, -.37*pull + .16*hit)
        swing(pose, arm-1, arm+3, 0, 1, 0, side * (-.24*pull + .27*hit))
      }
      break
    case 'mantid':
      // Fold both hooks toward the chest and spring the cutting edges apart.
      swing(pose, 2, 15, 0, 0, 1, .14*pull - .2*hit + .06*follow)
      swing(pose, 8, 10, 0, 1, 0, -.37*pull + .24*hit + .15*follow)
      swing(pose, 13, 15, 0, 1, 0, .37*pull - .24*hit - .15*follow)
      swing(pose, 4, 5, 1, 0, 0, side * (.26*pull - .09*follow))
      break
    case 'grey':
      // The head remains locked to its target as the hands part.
      swing(pose, 2, 15, 0, 0, 1, -.13*pull + .19*follow)
      swing(pose, 4, 5, 0, 0, 1, .13*pull - .19*follow)
      swing(pose, 8, 10, 1, 0, 0, -.22*pull + .26*hit)
      swing(pose, 13, 15, 1, 0, 0, .22*pull - .26*hit)
      break
    case 'mothman':
      // Bank on one wing, or flare both wing roots to brake a dive.
      swing(pose, 1, 15, 1, 0, 0, side * (.24*pull - .11*hit - .22*follow))
      if (clip === 'pounce') {
        swing(pose, 6, 10, 1, 0, 0, -.16*pull + .32*hit + .2*follow)
        swing(pose, 11, 15, 1, 0, 0, .16*pull - .32*hit - .2*follow)
        swing(pose, 4, 5, 0, 0, 1, .21*pull - .19*hit)
      } else {
        swing(pose, arm, arm+3, 0, 0, 1, .27*pull - .21*hit)
        swing(pose, free, free+3, 1, 0, 0, side * (.39*pull + .13*follow))
      }
      break
    case 'werewolf':
      // Scapulae lead a wide two-paw catch or a short cross-body hook.
      if (clip === 'pounce') {
        swing(pose, 6, 10, 0, 1, 0, .31*pull - .26*hit - .14*follow)
        swing(pose, 11, 15, 0, 1, 0, -.31*pull + .26*hit + .14*follow)
        swing(pose, 4, 5, 0, 0, 1, .19*pull - .23*hit)
      } else {
        swing(pose, 2, 15, 0, 1, 0, side * (-.32*pull + .14*hit + .2*follow))
        swing(pose, arm, arm+3, 0, 0, 1, .31*pull - .15*hit)
        swing(pose, free+1, free+3, 0, 0, 1, .28*pull + .18*follow)
      }
      break
    case 'wendigo':
      // Dip the antlers as a counterweight, lifting the muzzle out of the blow.
      swing(pose, 4, 5, 0, 0, 1, -.36*pull + .27*hit - .14*follow)
      if (clip === 'slam') {
        swing(pose, 1, 15, 0, 0, 1, .26*pull - .1*hit - .13*follow)
        swing(pose, 7, 10, 1, 0, 0, .32*pull - .17*hit)
        swing(pose, 12, 15, 1, 0, 0, -.32*pull + .17*hit)
      } else {
        swing(pose, 3, 15, 1, 0, 0, side * (-.2*pull + .19*hit))
        swing(pose, arm+1, arm+3, 0, 0, 1, -.32*pull + .22*follow)
      }
      break
    case 'king':
      swing(pose, 2, 15, 0, 0, 1, -.14*sink + .09*settle)
      swing(pose, 4, 5, 0, 0, 1, .14*pull - .18*sink + .1*settle)
      // A commanding lift of one hand precedes the full-body drop.
      swing(pose, 4, 5, 0, 1, 0, side * (.18*pull - .14*follow))
      swing(pose, free+1, free+3, 0, 0, 1, .39*pull - .15*hit)
      if (clip === 'slam') {
        swing(pose, 2, 15, 0, 0, 1, .18*pull - .18*hit - .1*follow)
        swing(pose, arm, arm+3, 0, 0, 1, .21*pull - .19*hit)
      } else {
        swing(pose, 2, 15, 0, 1, 0, side * (-.24*pull + .19*hit + .15*follow))
        swing(pose, arm, arm+3, 1, 0, 0, side * (-.35*pull + .18*follow))
      }
      break
    case 'troll':
      // The head lags the heavy shoulders. Keep both hands on the haft.
      swing(pose, 4, 5, 0, 0, 1, .23*pull - .18*hit + .15*follow)
      if (clip === 'swing') {
        swing(pose, 2, 15, 1, 0, 0, side * (.23*pull - .14*hit - .19*follow))
        swing(pose, 3, 15, 0, 0, 1, -.14*pull + .12*hit)
      } else {
        swing(pose, 1, 15, 0, 0, 1, -.17*pull - .16*hit - .12*follow)
        swing(pose, 3, 15, 0, 1, 0, side * (.19*pull - .13*follow))
      }
      break
    case 'jotun':
      swing(pose, 3, 15, 0, 0, 1, -.18*sink + .07*settle)
      swing(pose, 4, 5, 0, 1, 0, side * (.14*hit - .19*settle))
      // Upright, high guard. Continue carrying the mass past contact.
      swing(pose, 1, 15, 0, 0, 1, .14*pull - .08*hit - .14*follow)
      if (clip === 'chop') {
        swing(pose, 4, 5, 0, 0, 1, -.27*pull + .17*follow)
        swing(pose, 3, 15, 1, 0, 0, side * (-.13*pull + .09*hit))
      } else {
        swing(pose, 3, 15, 0, 1, 0, side * (-.2*pull + .23*follow))
        swing(pose, 4, 5, 0, 1, 0, side * (.27*pull - .28*follow))
      }
      break
    case 'hollow':
      // Lurch into the chop, then pull the chin away from the handle.
      swing(pose, 2, 15, 1, 0, 0, side * (.18*pull - .17*hit - .11*follow))
      swing(pose, 4, 5, 0, 0, 1, -.25*pull + .19*hit)
      swing(pose, 4, 5, 1, 0, 0, side * (-.29*pull + .23*follow))
      break
    case 'acolyte':
      swing(pose, free, free+3, 0, 0, 1, .35*pull - .25*hit)
      swing(pose, 3, 15, 0, 0, 1, -.18*pull + .13*follow)
      swing(pose, arm+1, arm+3, 0, 1, 0, side * (-.19*pull + .24*hit + .19*follow))
      break
    case 'hexer':
      // Gather under the staff with the free hand, then open out.
      swing(pose, free, free+3, 0, 1, 0, side * (-.34*pull + .23*hit + .12*follow))
      swing(pose, free+1, free+3, 0, 0, 1, .42*pull - .18*follow)
      swing(pose, 4, 5, 0, 0, 1, -.23*pull + .29*hit)
      break
    case 'goblin':
      swing(pose, 1, 15, 0, 0, 1, -.21*pull + .16*hit - .11*follow)
      swing(pose, 3, 15, 1, 0, 0, side * (-.26*pull + .17*hit))
      swing(pose, 4, 5, 1, 0, 0, side * (.29*pull - .22*follow))
      break
    case 'quiet':
      // Sight down the barrel. Recoil begins only after the shot.
      swing(pose, 4, 5, 1, 0, 0, side * (.16*pull + .1*hit))
      swing(pose, 2, 15, 0, 0, 1, -.09*pull + .08*follow)
      swing(pose, arm+1, arm+3, 0, 0, 1, .23*follow)
      break
    case 'reptile':
      swing(pose, arm-1, arm+3, 0, 1, 0, side * (-.22*pull + .19*hit + .21*sink))
      swing(pose, 4, 5, 1, 0, 0, side * (.23*sink - .14*settle))
      swing(pose, 2, 15, 1, 0, 0, side * (-.21*pull + .18*hit + .09*follow))
      swing(pose, 4, 5, 0, 1, 0, side * (.34*pull - .18*hit))
      swing(pose, free, free+3, 1, 0, 0, side * (.32*pull + .19*follow))
      break
    case 'draugr':
      swing(pose, 3, 15, 0, 1, 0, side * (-.15*pull + .13*hit + .16*follow))
      swing(pose, free-1, free+3, 0, 0, 1, .27*pull + .19*hit)
      swing(pose, 4, 5, 0, 0, 1, -.17*pull + .13*follow)
      break
    case 'visitor':
      swing(pose, 4, 5, 1, 0, 0, side * (-.36*pull + .26*hit))
      swing(pose, arm+1, arm+3, 0, 1, 0, side * (.31*pull - .3*follow))
      swing(pose, 2, 15, 0, 0, 1, .16*pull - .19*hit)
      break
    case 'bockfot':
      // The Host also uses the battle rig to conduct his scripted rites.
      // Keep his authored beat and leave the vulnerable kneel alone.
      if (clip === 'howl') {
        swing(pose, 4, 5, 0, 0, 1, .23*pull + .19*hit - .12*follow)
        swing(pose, free, free+3, 1, 0, 0, side * (.38*pull + .26*hit))
        break
      }
      if (clip === 'cast') {
        swing(pose, 2, 15, 0, 1, 0, side * (-.27*pull + .23*hit))
        swing(pose, free+1, free+3, 0, 0, 1, .37*pull - .26*sink)
        swing(pose, 4, 5, 0, 1, 0, side * (.19*pull - .16*settle))
        break
      }
      if (clip === 'pounce') {
        swing(pose, 2, 15, 0, 0, 1, -.24*pull + .19*follow)
        swing(pose, 4, 5, 0, 0, 1, -.33*pull + .13*settle)
        break
      }
      if (clip !== 'chop') break
      swing(pose, 3, 15, 1, 0, 0, side * (.17*pull - .23*sink + .09*settle))
      swing(pose, 3, 15, 0, 1, 0, side * (-.23*pull + .14*hit + .09*follow))
      swing(pose, 4, 5, 0, 0, 1, .28*pull - .21*hit)
      swing(pose, 1, 15, 0, 0, 1, .11*pull - .17*follow)
      break
    case 'ashmaw':
      if (clip === 'pounce') {
        swing(pose, 4, 5, 0, 0, 1, -.27*pull - .34*hit + .29*follow)
        swing(pose, 8, 10, 0, 0, 1, .53*pull - .18*hit)
        swing(pose, 13, 15, 0, 0, 1, .41*pull - .25*hit)
        swing(pose, 1, 15, 0, 0, 1, -.16*pull + .24*follow)
      } else if (clip === 'scythe') {
        swing(pose, 2, 15, 0, 1, 0, side * (.54*pull - .26*hit - .35*follow))
        swing(pose, arm, arm+3, 1, 0, 0, side * (-.45*pull - .17*hit))
        swing(pose, 4, 5, 0, 1, 0, side * (-.36*pull + .3*follow))
      } else {
        swing(pose, arm+1, arm+3, 0, 0, 1, .46*pull - .21*hit)
        swing(pose, 1, 15, 0, 0, 1, .19*pull - .28*hit)
        swing(pose, 3, 15, 1, 0, 0, side * (.14*pull - .21*follow))
      }
      break
    case 'vampire':
      if (clip === 'pounce') swing(pose, free, free+3, 0, 0, 1, .3*pull - .15*hit)
      swing(pose, 4, 5, 0, 1, 0, side * (-.27*pull + .18*sink - .11*settle))
      swing(pose, free+1, free+3, 0, 0, 1, .22*hit + .29*sink - .16*settle)
      // Coil one shoulder behind the other, then snap the jaws forward.
      swing(pose, 2, 15, 0, 1, 0, side * (.48*pull - .18*hit))
      swing(pose, 4, 5, 0, 0, 1, .16*pull - .43*hit + .19*follow)
      swing(pose, arm, arm+3, 0, 1, 0, side * (.38*pull - .31*follow))
      break
    case 'goatman':
      swing(pose, 4, 5, 0, 0, 1, -.62*pull - .44*hit + .26*follow)
      if (clip === 'slam') {
        swing(pose, 1, 15, 0, 0, 1, .17*pull - .22*hit)
        // Hoof lifts on the striking side. Opposite leg retains the weight.
        const thigh = mirror ? 20 : 16
        swing(pose, thigh, thigh+1, 0, 0, 1, .43*pull)
        swing(pose, thigh+1, thigh+1, 0, 0, 1, -.64*pull)
        swing(pose, 2, 15, 1, 0, 0, side * (.16*pull - .12*sink))
        swing(pose, 4, 5, 0, 0, 1, -.22*sink + .17*settle)
      } else swing(pose, 2, 15, 0, 1, 0, side * (.34*pull - .28*follow))
      break
    case 'devil':
      swing(pose, 2, 15, 0, 0, 1, clip === 'slam' ? .19*pull - .19*sink : -.12*pull + .14*settle)
      swing(pose, arm+1, arm+3, 0, 0, 1, clip === 'slam' ? .24*pull - .12*settle : .29*hit + .18*sink)
      swing(pose, 7, 10, 1, 0, 0, .52*pull - .16*hit)
      swing(pose, 12, 15, 1, 0, 0, -.52*pull + .16*hit)
      swing(pose, 1, 15, 0, 1, 0, side * (clip === 'slam' ? .14*pull : .36*pull - .44*follow))
      swing(pose, 4, 5, 0, 0, 1, .28*pull - .23*follow)
      break
    case 'ashguard':
      swing(pose, 7, 10, 0, 0, 1, .39*pull - .31*hit)
      swing(pose, 13, 15, 0, 1, 0, .28*pull - .12*follow)
      // Thrust from the shoulder. Translating the root would slide both feet.
      if (clip === 'sword') {
        swing(pose, arm-1, arm+3, 0, 1, 0, side * (-.19*pull + .28*hit + .19*sink))
        swing(pose, 1, 15, 0, 0, 1, -.16*hit + .11*settle)
      } else swing(pose, 2, 15, 0, 0, 1, .13*pull - .11*follow)
      break
    case 'rimejaw':
      if (clip === 'claw') swing(pose, arm, arm+3, 1, 0, 0, side * (-.23*pull + .18*follow))
      else {
        // Spread the elbows clear of the antlers. Both paws reach past
        // the muzzle before the shoulders compress on landing.
        swing(pose, 7, 10, 0, 1, 0, .34*pull - .21*hit)
        swing(pose, 12, 15, 0, 1, 0, -.34*pull + .21*hit)
        swing(pose, 8, 10, 0, 0, 1, -.61*pull - .13*hit)
        swing(pose, 13, 15, 0, 0, 1, -.61*pull - .13*hit)
        swing(pose, 8, 10, 0, 1, 0, .34*pull)
        swing(pose, 13, 15, 0, 1, 0, -.34*pull)
      }
      swing(pose, 3, 15, 0, 0, 1, -.21*pull + .18*hit - .19*sink + .08*settle)
      swing(pose, 4, 5, 1, 0, 0, side*(.41*pull - .31*follow))
      swing(pose, arm, arm+3, 0, 0, 1, -.32*pull + .43*hit)
      break
    case 'frostseer':
      swing(pose, 3, 15, 0, 1, 0, side * (.2*pull - .18*hit + .1*settle))
      swing(pose, 9, 10, 1, 0, 0, -.32*pull + .36*sink - .14*settle)
      // Lift the ice in the empty hand, then open the palm along the fan.
      swing(pose, 7, 10, 0, 0, 1, .56*pull + .24*hit)
      swing(pose, 8, 10, 0, 1, 0, -.47*pull + .4*follow)
      swing(pose, 4, 5, 0, 0, 1, .18*pull - .14*hit)
      break
    case 'veil':
      if (clip === 'slash') swing(pose, 1, 15, 0, 1, 0, side * (-.17*pull + .16*follow))
      else {
        swing(pose, 2, 15, 0, 1, 0, side * (.28*pull - .18*follow))
        swing(pose, free+1, free+3, 0, 0, 1, .34*pull - .21*hit)
      }
      swing(pose, 3, 15, 1, 0, 0, side * (.34*pull - .26*follow))
      swing(pose, 7, 10, 0, 1, 0, .32*pull - .2*follow)
      swing(pose, 4, 5, 0, 0, 1, -.19*pull + .12*hit)
      break
    case 'cantor': {
      const open = .6*pull + .28*hit - .11*follow
      swing(pose, 7, 10, 1, 0, 0, open)
      swing(pose, 12, 15, 1, 0, 0, -open)
      swing(pose, 4, 5, 0, 0, 1, (clip === 'howl' ? .49 : .24)*pull - .26*hit)
      swing(pose, 1, 15, 0, 0, 1, .15*pull - .18*follow)
      break
    }
  }
}

/** One envelope per pooled body. Never retain a pooled CombatEvent after this tick.
 * A cutting blow turns the shoulders, a heavy round opens both arms, and a
 * chain strike contracts them together. The underlying feet stay planted. */
export class Recoil {
  seconds = 0
  yaw = 0
  bend = 0
  reach = 0
  side = 1
  lock = 0
  jolt = 0
  guard = 0
  lag = 0

  read(e: CombatEvent, breed: Breed) {
    const a = accents[breed]
    const p = reaction(e)
    const pull = p.velocity < 0 ? -1 : 1
    const blade = bladeContact(e) || e.powerId === 'scythe' || e.powerId === 'blades'
    const chain = e.powerId === 'lightning'
    const cold = e.element === 'ice'
    const pierce = e.exitX !== undefined
    const flank = e.eccentricity ?? 0
    // A round that leaves the body carries some of its impulse with it.
    // Follow the initial impact with a smaller, delayed shoulder reaction.
    const impact = Math.min(1.25, .66 + (e.power || 0) * .012)
    this.jolt = (cold ? .15 : pierce ? .64 : 1) * impact * p.force
    this.guard = e.zone === 'arm' ? .34 : e.zone === 'head' ? .2 : e.zone === 'leg' ? -.16 : .09
    this.lag = .09 + .055 * Math.abs(a.recoil) + .04 * Math.abs(flank)
    this.side = flank ? Math.sign(flank) : a.recoil < 0 ? -1 : 1
    this.seconds = (0.18 + p.recovery * 1.13 + (cold ? 0.12 : 0)) * (1 + a.fold * 0.18)
    this.yaw = this.side * Math.min(.62, p.turn * .12 + (blade ? .26 : .04) + Math.abs(flank) * .17)
      * (cold ? .3 : pierce ? .68 : 1) + a.twist * .08
    this.bend = (e.element === 'poison' ? .29 : e.zone === 'leg' ? .24 : -.054 * (p.lift + p.force) * pull)
      + a.fold * .15
    this.reach = (chain ? -.46 : cold ? -.19 : e.element === 'fire' ? .44 : .07 * p.lift + .025 * p.velocity)
      * (1 + a.recoil * .4)
    this.lock = chain ? 1 : e.element === 'electric' ? .34 : 0
  }

  pose(pose: Pose, u: number, weight: number) {
    const w = weight * Math.sin(Math.PI * Math.sqrt(u))
    const turn = this.yaw * w
    const twitch = this.lock * w * Math.sin(u * 25)
    const release = Math.max(0, (u - this.lag) / (1 - this.lag))
    const follow = this.jolt * weight * Math.sin(Math.PI * release) * (1 - release)
    const shoulder = this.side > 0 ? 7 : 12
    swing(pose, shoulder, shoulder + 3, 0, 0, 1, this.side * this.guard * follow)
    swing(pose, 4, 5, 1, 0, 0, .13 * (follow - this.jolt * w))
    swing(pose, 2, 15, 0, 1, 0, turn)
    swing(pose, 3, 15, 0, 0, 1, this.bend * w + .1 * twitch)
    swing(pose, 4, 5, 0, 1, 0, -.54 * turn)
    const brace = this.reach * w + .14 * twitch
    swing(pose, 7, 10, 1, 0, 0, brace * (this.side > 0 ? .55 : 1))
    swing(pose, 12, 15, 1, 0, 0, -brace * (this.side < 0 ? .55 : 1))
  }
}
