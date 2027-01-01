import { directWeapon } from './impactMotion.ts'
import { reaction } from './reaction.ts'
import type { CombatEvent } from './combat.ts'

// Both the painted warning and the fixed tick hit test use this same sector.
export const claw = { reach: 2.24, halfAngle: 1.04, windup: 0.54, recovery: 0.42 }
export function inClaw(dx: number, dy: number, x: number, y: number) {
  const d2 = dx * dx + dy * dy
  return d2 <= claw.reach ** 2 && dx * x + dy * y >= Math.cos(claw.halfAngle) * Math.sqrt(d2)
}

export function hunterFall(e: CombatEvent) {
  if (e.lingering) return e.source === 'bleed' ? 'kneel' : 'wither'
  const weapon = directWeapon(e)
  if (e.powerId === 'meteor' || e.powerId === 'twinfall' || e.source === 'rockfall') return 'crush'
  if (e.element === 'electric') return 'shock'
  if (e.element === 'ice' || e.source === 'shatter') return 'freeze'
  if (weapon === 'rocket' || weapon === 'mortar') return 'blast'
  if (e.element === 'fire' || e.element === 'poison') return 'wither'
  if (e.edge || weapon === 'katana' || weapon === 'sun' || weapon === 'chakram') return 'slice'
  if (weapon === 'shotgun' || weapon === 'machineGun' || weapon === 'blunderbuss' || weapon === 'saltshot' ||
      weapon === 'cindermaw' || e.powerId === 'quake' || e.powerId === 'floodgate') return 'blast'
  return e.zone === 'head' ? 'snap' : e.zone === 'leg' ? 'kneel' : 'fold'
}

/** Seconds to settle, impulse, shoulder rotation, travel after the fatal hit, spin.
 * Visual only. Reactions never steal time from a telegraph or change collision. */
type Response = readonly [number, number, number, number, number]
const recoil = {
  cinderlock:[.26,1.14,.89,3.9,2.3], keelbolt:[.42,1.49,.53,7.9,1.38],
  hornetgun:[.12,.64,.81,1.71,1.33], saltshot:[.48,1.66,1.22,9.12,4.9], glacerifle:[.24,.93,.53,3.4,1.27],
  sawthorn:[.31,1.27,1.38,4.47,-3.3], veindrinker:[.23,1.02,.64,3.85,1.64],
  tidecoil:[.19,.88,.68,4.79,1.28], wraithbell:[.35,1.14,1.24,2.46,3.76], cindermaw:[.45,1.55,1.33,8.95,4.81],
  longbow:[.17,.71,.62,1.7,.8], crossbow:[.34,1.35,.49,-2.8,-1.7],
  revolver:[.27,1.13,1.11,4.4,2.1], blunderbuss:[.44,1.59,1.03,8.8,4.2],
  chakram:[.25,.84,1.52,3.1,-4.8], railgun:[.37,1.5,.62,7.3,1.5], repeater:[.21,1.06,.7,3.6,1.9],
  arcfork:[.19,.67,.39,2.1,-1.7], sunjaw:[.32,1.28,.94,6.1,3.58], thornjack:[.36,1.33,1.06,5.6,-2.14],
  flaregun:[.28,1.2,.89,4.1,-3.3], needler:[.16,.71,.34,1.9,1.23], slugger:[.34,1.37,1.12,6.9,-2.8],
  katana: [0.31, 1, 1.52, 3.8, 4.4],
  sun: [0.22, 0.81, 1.7, 3.3, 6],
  pistol: [0.22, 0.94, 0.85, 2.4, 1.7],
  smg: [0.13, 0.77, 1.09, 2.1, 2.8],
  shotgun: [0.38, 1.48, 0.9, 8.4, 4.1],
  machineGun: [0.19, 1.21, 1.18, 6.6, 6.5],
  rifle: [0.28, 1.35, 0.67, 5.1, 2.4],
  rocket: [0.41, 1.56, 1.2, 9.3, 7],
  flame: [0.32, 0.44, 0.53, 1.5, 1.8],
  mortar: [0.45, 1.47, 1.2, 7.3, 6.3],
  sunspike: [0.41, 1.34, 0.42, -3.6, -2.2],
  foldbow: [0.16, 0.81, 0.65, 1.4, 1.1],
  glassgun: [0.28, 1.2, 0.55, -2.1, 1.9],
  harpoon: [0.36, 1.23, 0.32, -3.2, -2.1],
  nailer: [0.18, 0.92, 0.49, 3.5, 1.4],
  lantern: [0.34, 0.69, 0.65, 1.8, 1.1],
  censer: [0.42, 0.84, 0.88, 2.1, 3.2],
  frost: [0.31, 0.64, 0.41, 1.1, 0.64],
  storm: [0.14, 0.91, 0.72, 1.9, 1.5],
  prism: [0.16, 0.85, 0.67, 2.7, 1.8],
  shard: [0.2, 0.98, 1.38, 3.6, 2.7],
  viper: [0.23, 0.75, 1.11, 1.6, 1.9],
} as const satisfies Record<Exclude<CombatEvent['weapon'], 'enemy'>, Response>
// The combat profiles are stable objects. Reuse an adapted quadruped
// take on the paired kill and future hits without retaining a pooled event.
const indirect = new WeakMap<ReturnType<typeof reaction>, Response>()
const collapse: Response = [.3, 0, 0, 0, 0]
export function hunterImpulse(e: CombatEvent): Response {
  if (e.lingering) return collapse
  const weapon = directWeapon(e)
  if (weapon) return recoil[weapon]
  const profile = reaction(e)
  const cached = indirect.get(profile)
  if (cached) return cached
  const impulse: Response = [
    profile.recovery, profile.force, .42 + .33 * profile.turn,
    .82 * profile.velocity, 1.64 * profile.turn,
  ]
  indirect.set(profile, impulse)
  return impulse
}
