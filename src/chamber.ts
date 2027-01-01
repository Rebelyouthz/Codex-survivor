import type { EnemyKind, HitZone, WeaponId } from './combat.ts'

// Both the simulation and the sight above Liv use these exact bounds. Keep
// at least nine simulation ticks available even with stacked reload perks.
export const lockStart = 0.46
export function lockEnd(duration: number) {
  return Math.min(0.86, Math.max(0.73, lockStart + 0.15 / duration))
}
export const bonusDamage = 1.35

// World units per second at the centre of a target. Each pellet transfers
// momentum separately. A grazing shot rotates the body more than it pushes it.
const transfer: Record<WeaponId | 'enemy', number> = {
  pistol: 0.88,
  smg: 0.34,
  shotgun: 1.6,
  machineGun: 1.1,
  rifle: 1.32,
  cinderlock:.91, keelbolt:1.88, hornetgun:.28, saltshot:1.57, glacerifle:.64,
  sawthorn:1.15, veindrinker:.82, tidecoil:.91, wraithbell:1.39, cindermaw:1.73,
  longbow:.54, crossbow:1.85, revolver:1.15, blunderbuss:1.21, chakram:.82, railgun:1.97, repeater:.66,
  arcfork:.72, sunjaw:1.59, thornjack:1.74,
  flaregun:1.16, needler:.37, slugger:1.83,
  sunspike: 1.5,
  foldbow: 0.48,
  glassgun: 0.95,
  harpoon: 0.84,
  viper: 0.36,
  shard: 0.5,
  frost: 0.24,
  prism: 1.95,
  sun: 0.74,
  storm: 0.35,
  flame: 0,
  nailer: 0.62,
  mortar: 0,
  lantern: 0.7,
  censer: 0,
  enemy: 0,
  rocket: 0,
  katana: 0,
}
const massResponse: Record<EnemyKind, number> = {
  boss: 0.08,
  brute: 0.45,
  ram: 0.57,
  wing: 1.15,
  seer: 1,
  grunt: 1,
  shooter: 1,
}
export function shotImpulse(
  weapon: WeaponId | 'enemy',
  kind: EnemyKind,
  zone: HitZone,
  graze: number,
  charged: boolean,
) {
  const scale = zone === 'head' ? 1.23 : zone === 'leg' ? 0.82 : 1
  return transfer[weapon] * massResponse[kind] * scale * (1 - 0.55 * Math.min(1, graze)) * (charged ? 1.55 : 1)
}
