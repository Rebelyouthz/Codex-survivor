import { approach } from './bodyLanguage.ts'
import type { Skeleton } from './motion.ts'
import type { CombatEvent } from './combat.ts'
import { bladeContact, reaction } from './reaction.ts'
import type { Breed } from './bestiary.ts'
import type { Demise } from './demise.ts'
import { blend, swing, Pose, type ClipName } from './motion.ts'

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
  lizard: actor(-.12, .09, .27, -.14, .12, -.46, -.39, -.54, -2.31),
  draconian: actor(-.06, .13, -.09, -.12, .04, .2, .28, .34, .68),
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

// The guard's khopesh sits at 0.70 radians across his palm. The captured
// sword frame holds a vertical guard. Lead with the elbow, turn the grip
// edge down, and extend through the marked lane before withdrawing it.
// Stored in pre-drive model space, authored once for the right-handed rig.
const point = new Pose()
swing(point,12,12,0,1,0,.98)
swing(point,12,12,0,0,1,-.13)
swing(point,13,13,0,1,0,1.04)
swing(point,13,13,0,0,1,.57)
swing(point,14,15,0,0,1,-.7)
swing(point,14,15,1,0,0,-1.09)
swing(point,14,15,0,1,0,-.43)
swing(point,14,15,0,0,1,.16)

// Retain each warning, impact tick and recovery. A heavy swing needs more
// of the warning for its final arc, otherwise a wrist can travel 80° in 1/60s.
export function strikeClock(clip: ClipName, t: number, windup: number, contact: number) {
  const u = t / windup
  if (u >= 1) return contact + (t - windup)
  // The crossing slash has two very fast turns, on raising the blade
  // and at release. The capture already contains its own anticipation.
  if (clip === 'slash') return contact * Math.max(0, u + .46*u*u*u*(1-u))
  if (u < .34) {
    const v = Math.max(0, u/.34)
    return contact * .6*v*v*(3-2*v)
  }
  const heavy = clip === 'chop' || clip === 'swing'
  const launch = heavy ? .645 : .8
  if (u < launch) return contact*(.6 + .08*(u-.34)/(launch-.34))
  return contact*(.68 + .32*((u-launch)/(1-launch))**(heavy ? 1.11 : 1.6))
}

// Author both sides of the Devil's rake in model space. His folded wings
// and broad chest need clearance beyond the two-handed scythe capture.
function reach(p: Pose, arm: number, yaw: number, pitch: number, elbow: number, hook: number) {
  const side = arm === 12 ? 1 : -1
  swing(p,arm,arm,0,1,0,side*yaw)
  swing(p,arm,arm,0,0,1,pitch)
  swing(p,arm+1,arm+3,0,1,0,side*(yaw+hook))
  swing(p,arm+1,arm+3,0,0,1,pitch+elbow)
}
function rake(arm: number) {
  const p = new Pose()
  reach(p,arm,1.35,-.32,.42,.49)
  reach(p,arm === 12 ? 7 : 12,.36,-1.23,.9,.42)
  return p
}
const leftRake = rake(7), rightRake = rake(12)
const hammer = new Pose()
reach(hammer,7,1.32,-1.14,.28,.34)
reach(hammer,12,1.32,-1.14,.28,.34)

// Model-space targets keep the hook in front of the runner and split the
// two-handed swing into a long claw and a tucked counterweight.
function reptileStrike(arm: number, attack: 'hook' | 'dart' | 'sweep') {
  const p = new Pose()
  if (attack === 'sweep') reach(p,arm,1.29,-.46,.21,.6)
  else if (attack === 'dart') reach(p,arm,1.05,.14,.07,.45)
  else reach(p,arm,.96,.53,.42,.49)
  reach(p,19-arm,.23,-1.03,attack === 'sweep' ? .74 : .39,.33)
  return p
}
const hooks = [reptileStrike(12,'hook'),reptileStrike(7,'hook')]
const darts = [reptileStrike(12,'dart'),reptileStrike(7,'dart')]
const sweeps = [reptileStrike(12,'sweep'),reptileStrike(7,'sweep')]

// The capture is retimed by the simulation. Use that same contact frame for
// anticipation, impact and follow-through, even if the actor is slowed.
export function strikePose(pose: Pose, breed: Breed, clip: ClipName, at: number, contact: number, mirror: boolean, weight: number, alternate = false) {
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
    case 'draconian':
    case 'lizard': {
      if (clip === 'howl') {
        // Fill the chest, then drive the snout down into the marked fan.
        // Hold the breath through recoil, with a much slower return.
        swing(pose,1,15,0,0,1,.13*pull-.52*hit-.44*sink-.19*follow)
        swing(pose,4,5,0,0,1,.1*pull-.47*hit-.3*sink-.17*follow)
        swing(pose,7,10,1,0,0,.32*pull-.14*hit)
        swing(pose,12,15,1,0,0,-.32*pull+.14*hit)
        swing(pose,8,10,0,0,1,.27*pull+.18*settle)
        swing(pose,13,15,0,0,1,.27*pull+.18*settle)
        break
      }
      const sweep = breed === 'draconian', dart = clip === 'pounce'
      const target = (sweep ? sweeps : dart ? darts : hooks)[mirror ? 1 : 0]
      // The scout can clip a target along the lane before the landing.
      // Set its blade on line before takeoff and hold it through the dash.
      // A large forearm rotation accelerates through the centre of a
      // normalized quaternion blend. Ease just the ends, so the blade
      // covers its arc without snapping through the middle of recovery.
      const span = sweep ? .43 : dart ? .35 : .37
      const u = dart && delta < 0 ? Math.min(1,phase/.64) : Math.max(0,1-Math.abs(delta)/span)
      const edge = Math.min(u,1-u)
      const travel = (edge < .125 ? 4*edge*edge : edge-.0625)/.875
      const carry = weight*(u < .5 ? travel : 1-travel)
      const turn = sweep ? .47*pull-.36*follow : dart ? -.12*pull+.21*sink : .21*pull-.18*follow
      swing(pose,2,15,0,1,0,side*turn)
      swing(pose,4,5,0,1,0,-side*turn*.83)
      swing(pose,1,15,0,0,1,dart ? -.19*pull+.16*hit-.11*sink : -.12*hit+.12*settle)
      blend(pose,target,carry,7,11)
      blend(pose,target,carry,12,16)
      swing(pose,arm,arm+3,0,1,0,side*carry*(dart ? Math.max(-.11,delta)*2.8 : delta*(sweep ? 5.2 : 6.7)))
      swing(pose,arm+2,arm+3,0,0,1,(dart ? .22 : -.33)*sink)
      break
    }
    case 'bones':
      if (clip === 'cut') {
        // Scrape the hook forward from the hip. The elbow returns first.
        swing(pose,1,15,0,0,1,-.2*pull+.1*hit)
        swing(pose,arm,arm+3,1,0,0,side*(-.32*pull-.14*hit))
        swing(pose,arm+1,arm+3,0,0,1,-.23*pull+.28*hit+.42*sink)
        swing(pose,arm+2,arm+3,0,1,0,side*(.29*hit-.2*settle))
        break
      }
      // An uneven, low sweep. Its empty shoulder hangs back as the wrist falls.
      swing(pose, 2, 15, 1, 0, 0, side * (.24*pull - .18*hit - .11*follow))
      swing(pose, free, free+3, 0, 0, 1, -.32*pull + .16*follow)
      swing(pose, arm+1, arm+3, 0, 1, 0, side * (-.23*pull + .17*hit))
      swing(pose, 4, 5, 1, 0, 0, side * (-.19*pull + .1*follow))
      break
    case 'rake':
      if (clip === 'slash') {
        // A two-handed snare. Open the elbows, close the wrists, pull in.
        swing(pose,2,15,0,0,1,.12*pull-.23*hit+.12*follow)
        swing(pose,free,free+3,0,0,1,.59*pull+.77*hit+.2*follow)
        swing(pose,free,free+3,1,0,0,side*(.39*pull-.32*hit))
        swing(pose,arm,arm+3,1,0,0,side*(-.47*pull+.29*hit))
        swing(pose,free+1,free+3,0,0,1,.46*sink)
        swing(pose,arm+1,arm+3,0,0,1,.39*sink)
        break
      }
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
      if (clip === 'cut') {
        // A short hatchet backhand after the full overhead chop.
        swing(pose,2,15,0,1,0,side*(.35*pull-.21*hit-.35*follow))
        swing(pose,arm,arm+3,0,0,1,-.38*pull+.12*hit)
        swing(pose,arm+2,arm+3,1,0,0,side*(.37*hit+.21*sink))
        break
      }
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
      if (alternate) {
        // The second spell is directed over the free palm.
        swing(pose,2,15,1,0,0,side*(-.15*pull+.1*follow))
        swing(pose,arm+1,arm+3,0,0,1,.48*pull+.19*hit-.19*follow)
        swing(pose,free,free+3,0,0,1,.33*pull+.8*hit+.46*sink)
        swing(pose,4,5,0,1,0,side*(.19*hit-.08*settle))
        break
      }
      // Gather under the staff with the free hand, then open out.
      swing(pose, free, free+3, 0, 1, 0, side * (-.34*pull + .23*hit + .12*follow))
      swing(pose, free+1, free+3, 0, 0, 1, .42*pull - .18*follow)
      swing(pose, 4, 5, 0, 0, 1, -.23*pull + .29*hit)
      break
    case 'goblin':
      if (clip === 'slash') {
        swing(pose,1,15,1,0,0,side*(.26*pull-.29*hit))
        swing(pose,arm+1,arm+3,0,0,1,-.29*pull+.38*hit+.18*sink)
        swing(pose,free,free+3,1,0,0,side*(.42*hit+.31*follow))
        break
      }
      swing(pose, 1, 15, 0, 0, 1, -.21*pull + .16*hit - .11*follow)
      swing(pose, 3, 15, 1, 0, 0, side * (-.26*pull + .17*hit))
      swing(pose, 4, 5, 1, 0, 0, side * (.29*pull - .22*follow))
      break
    case 'quiet':
      if (alternate) {
        // Shoot one-handed. Keep barrel alignment through the release.
        swing(pose,free,free+3,0,0,1,-.64*pull-.92*hit-.57*sink)
        swing(pose,free+1,free+3,0,0,1,-.47*hit-.24*sink)
        swing(pose,arm+1,arm+3,0,0,1,.31*sink-.08*settle)
        swing(pose,3,15,1,0,0,side*(.12*pull-.1*follow))
        break
      }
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
      if (clip === 'swing') {
        swing(pose,1,15,0,1,0,side*(-.26*pull+.18*hit+.31*follow))
        swing(pose,arm,arm+3,0,0,1,.17*pull-.32*hit-.12*sink)
        swing(pose,free+1,free+3,0,0,1,.47*pull-.33*follow)
        break
      }
      swing(pose, 3, 15, 0, 1, 0, side * (-.15*pull + .13*hit + .16*follow))
      swing(pose, free-1, free+3, 0, 0, 1, .27*pull + .19*hit)
      swing(pose, 4, 5, 0, 0, 1, -.17*pull + .13*follow)
      break
    case 'visitor':
      if (clip === 'slash') {
        swing(pose,2,15,0,0,1,-.24*pull+.13*hit)
        swing(pose,4,5,1,0,0,side*(.41*pull-.12*hit))
        swing(pose,free,free+3,0,0,1,.53*pull+.25*hit)
        swing(pose,arm+2,arm+3,0,1,0,side*(-.46*hit+.35*follow))
        break
      }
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
    case 'devil': {
      swing(pose, 2, 15, 0, 0, 1, clip === 'slam' ? .19*pull - .19*sink : -.12*pull + .14*settle)
      swing(pose, arm+1, arm+3, 0, 0, 1, clip === 'slam' ? .24*pull - .12*settle : .29*hit + .18*sink)
      swing(pose, 7, 10, 1, 0, 0, .52*pull - .16*hit)
      swing(pose, 12, 15, 1, 0, 0, -.52*pull + .16*hit)
      swing(pose, 1, 15, 0, 1, 0, side * (clip === 'slam' ? .14*pull : .36*pull - .44*follow))
      swing(pose, 4, 5, 0, 0, 1, .28*pull - .23*follow)
      const slam = clip === 'slam'
      const draw = Math.max(0, 1 - Math.abs(delta-.014) / .38)
      const trail = weight * draw * (.7 + .3*draw*(3-2*draw))
      const contactPose = slam ? hammer : mirror ? leftRake : rightRake
      blend(pose,contactPose,trail,7,11)
      blend(pose,contactPose,trail,12,16)
      if (!slam) swing(pose,arm,arm+3,0,1,0,side*trail*delta*5.6)
      break
    }
    case 'ashguard':
      swing(pose, 7, 10, 0, 0, 1, .39*pull - .31*hit)
      swing(pose, 13, 15, 0, 1, 0, .28*pull - .12*follow)
      // Thrust from the shoulder. Translating the root would slide both feet.
      if (clip === 'sword') {
        swing(pose, arm-1, arm+3, 0, 1, 0, side * (-.19*pull + .28*hit + .19*sink))
        swing(pose, 1, 15, 0, 0, 1, -.16*hit + .11*settle)
        if (!mirror) {
          const u = Math.max(0, 1 - Math.abs(delta-.022) / .31)
          const extension = weight*u*u*(3 - 2*u)
          blend(pose,point,extension,12,16)
        }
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
      if (clip === 'scythe') {
        // The hips turn first. Open the elbow through contact so the
        // bracer leads, then brake the suit with the opposite shoulder.
        const drive = Math.abs(delta)<.3 ? (.5 + .5*Math.cos(Math.PI*delta/.3))*weight : 0
        swing(pose, 1, 15, 0, 1, 0, side * (-.41*pull + .37*drive + .17*sink))
        swing(pose, 4, 5, 0, 1, 0, side * (.31*pull - .23*drive - .19*sink))
        swing(pose, free, free+3, 0, 1, 0, side * (.21*pull + .44*drive))
        swing(pose, free+1, free+3, 0, 0, 1, .32*pull - .16*hit)
        swing(pose, arm, arm+3, 0, 1, 0, side * (-.81*pull + .29*follow))
        swing(pose, arm, arm+3, 1, 0, 0, side * (-.38*pull + .14*settle))
        swing(pose, arm+1, arm+3, 0, 1, 0, side * (-1.24*drive + .17*settle))
        swing(pose, 2, 15, 0, 0, 1, -.24*drive - .12*sink + .08*settle)
        swing(pose, arm, arm+3, 0, 0, 1, .36*drive - .13*follow)
        break
      }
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

// Integrate the rigid fall once. Sampling by age keeps contact at the same
// instant during hit-stop, variable frame rates and the distant rig cadence.
const tilt = new Float32Array(181)
for (let i=1, speed=0; i<tilt.length; i++) {
  speed += (.8 + Math.sin(tilt[i-1])*9)/120
  tilt[i] = Math.min(1.5, tilt[i-1] + speed/120)
}
export function frozenTilt(elapsed: number) {
  const phase = Math.max(0,elapsed*120)
  if (phase>=tilt.length-1) return 1.5
  const i = Math.floor(phase)
  return tilt[i]+(tilt[i+1]-tilt[i])*(phase-i)
}
