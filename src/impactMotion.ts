import type { CombatEvent } from './combat.ts'

// A gesture replaces the numbered strike. Effects, launches and airborne
// follow-ups have their own impulse even if the event also carries a step.
export function plainCutStep(e: Partial<CombatEvent>) {
  if (!e.bladeStep || e.weapon !== 'katana' || e.bladeCut || e.powerId || e.lingering ||
      (e.source && e.source !== 'katana')) return 0
  return e.bladeStep
}

export function directWeapon(e: Partial<CombatEvent>) {
  if (e.lingering) return
  // Contact effects inherit the equipped weapon for rendering. A pet bite,
  // falling meteor or chained discharge must not play that weapon's take.
  const source = e.source
  const ordnance = source === 'explosion' && (e.weapon === 'rocket' || e.weapon === 'mortar')
  const direct = !e.powerId && (ordnance || (source === 'wire' && e.weapon === 'foldbow') || !source || source === e.weapon ||
    source === 'launch' || source === 'air' || source === 'execution')
  return direct && e.weapon !== 'enemy' ? e.weapon : undefined
}

// No retained CombatEvent references: the renderer can outlive the pooled event.
// Fallback uses contact identity only, so a fatal hit and its fall always agree.
export function responseIndex(e: Partial<CombatEvent>) {
  const value = e.responseVariant ?? ((e.woundId ?? 0) + (e.targetId ?? 0) * 3 +
    (e.targetGeneration ?? 0) * 7 + Math.max(0, (e.strikeCount ?? 1) - 1))
  return (value >>> 0) % 5
}

// Traces of the same impulse: direct displacement, a check on the far foot,
// support failure, a glancing rotation, and a delayed second weight transfer.
// Yaw and roll are relative to the struck side, never the world axis.
export const transfers = [
  { drive:1,     lift:1,    turn: .18, pitch: .95, delay:.08, duration:1,    recoil:.04 },
  { drive:.66,   lift:.72,  turn:-.79, pitch:-.46, delay:.19, duration:1.13, recoil:.32 },
  { drive:.53,   lift:.29,  turn: .35, pitch:1.31, delay:.13, duration:.91,  recoil:.09 },
  { drive:.82,   lift:.87,  turn:1.22, pitch: .34, delay:.06, duration:.96,  recoil:.16 },
  { drive:1.06,  lift:.56,  turn:-.46, pitch: .72, delay:.28, duration:1.21, recoil:.53 },
] as const
export type Transfer = (typeof transfers)[number]

export function impactTransfer(e: Partial<CombatEvent>): Transfer {
  return transfers[responseIndex(e)]!
}

/** A tight volley transfers force as a group. Rank and through shots are
 * bounded influences, never enough to make a pistol read like artillery. */
export function impactWeight(e: Partial<CombatEvent>) {
  const rank = Math.min(7, Math.max(0, (e.rank ?? 1) - 1))
  const packed = Math.min(8, Math.max(0, (e.strikeCount ?? 1) - 1))
  const passed = Math.min(4, Math.max(0, e.priorPasses ?? 0))
  const radial = Math.min(1,Math.max(0,e.blastRadiusFraction ?? 0))
  const local = Math.min(1,Math.max(0,e.tissue ?? 0))
  return (1 + rank * .022 + packed * .032 + local * .075) * (1 - passed * .057) * (1 - .41 * radial)
}

// Radius, crosswind and launch speed are relative to the source weapon.
// These redistribute the same particle allowance, including at low detail.
const patterns = [
  { spread:.52, speed:1.28, lift:.71, drop:.78, fork:0, run:.86 },
  { spread:1.12, speed:.96, lift:1.03, drop:1.04, fork:.37, run:1.03 },
  { spread:1.61, speed:.71, lift:.27, drop:1.46, fork:0, run:1.49 },
  { spread:.96, speed:1.05, lift:1.46, drop:.62, fork:.14, run:.68 },
  { spread:1.26, speed:.88, lift:.65, drop:1.12, fork:.06, run:1.23 },
] as const

export function fluidTrace(e: Partial<CombatEvent>) {
  return patterns[responseIndex(e)]!
}

/** Volume follows *landed* shots. A second entry gets its own particles.
 * Reinforcing an existing channel grows area, not diameter, with load. */
export function cavityScale(e: Partial<CombatEvent>) {
  const prior = Math.max(0, (e.tissue ?? 0) - (e.trauma ?? 0))
  const extra = Math.min(5, Math.max(0, (e.strikeCount ?? 1) - 1))
  const gun = directWeapon(e)
  const fine = gun === 'smg' || gun === 'pistol' || gun === 'hornetgun'
  return Math.sqrt(1 + Math.min(fine ? .36 : 1.41, 1.45*prior + .058*extra))
}
