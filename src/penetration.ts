import { isTrialManual } from './trialArms.ts'
import { isFieldWeapon } from './fieldWeapons.ts'
import { FIRST, stepOf } from './deal.ts'
import type { WeaponId } from './combat.ts'

export const MAX_PASSES = 4
export function isBullet(weapon: WeaponId | 'enemy') {
  return isTrialManual(weapon) || (isFieldWeapon(weapon) && weapon !== 'chakram') || weapon === 'pistol' || weapon === 'smg' || weapon === 'shotgun' ||
    weapon === 'rifle' || weapon === 'machineGun' || weapon === 'nailer' ||
    weapon === 'viper' || weapon === 'shard'
}

// Count complete ranks, so a rare first pick never rounds up to two bodies.
// Additional ranks and grade still improve damage once reach is saturated.
export function pierceBonus(rank: number, quality: number) {
  return 0.025 * Math.max(0, rank - 3) + 0.05 * Math.max(0, quality + stepOf('pierce', 0, rank) * (1 - FIRST))
}

export function remainingEnergy(passed: number) {
  return passed === 1 ? 0.75 : passed === 2 ? 0.85 : 0.925
}
