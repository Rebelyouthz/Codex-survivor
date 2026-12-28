import { FIELD_WEAPONS } from './fieldWeapons.ts'
import type { CombatEvent, Enemy } from './combat.ts'

// Only convertible projectiles. Storm's own bolts, beams, pets and powers
// keep their reactions even when a gun happens to be in the player's hand.
const guns = new Set<CombatEvent['weapon']>([
  ...FIELD_WEAPONS, 'keelbolt', 'saltshot',
  'pistol', 'smg', 'machineGun', 'rifle', 'shotgun', 'nailer', 'harpoon', 'foldbow', 'rocket',
])

// Only the first contact discharges a cartridge. The explosion of a rocket,
// powers and the Storm Thrower's own chain have independent damage budgets.
export const JUMP_METRES = 4.2
export const JUMP_CARRY = .9
export function roundJumps(rank: number) {
  return 1 + Number(rank >= 3) + Number(rank >= 5) + Number(rank >= 7)
}
export function canJump(weapon: CombatEvent['weapon']) {
  return weapon !== 'rocket' && guns.has(weapon)
}

export function electricRound(e: CombatEvent) {
  return e.element === 'electric' && !e.powerId && e.source === e.weapon && guns.has(e.weapon)
}

export function roundStatus(e: Enemy) {
  return e.statusElement === 'electric' && !e.statusPower && !!e.statusWeapon && guns.has(e.statusWeapon)
}

/** The local discharge scales with the weapon, not the number of pellets. */
export function discharge(e: CombatEvent) {
  if (!electricRound(e)) return 0
  const heavy = e.weapon === 'shotgun' || e.weapon === 'saltshot' || e.weapon === 'keelbolt' || e.weapon === 'harpoon' || e.weapon === 'rocket'
  const quick = e.weapon === 'smg' || e.weapon === 'nailer'
  return (heavy ? 0.26 : quick ? 0.13 : e.weapon === 'rifle' ? 0.22 : 0.18) * (e.primed ? 1.18 : 1)
}

/** Separate timers let a bullet land while a previous bolt's scorch is cooling. */
export class Conduction {
  current = 0
  scar = 0
  wound = 0

  clear() {
    this.current = this.scar = this.wound = 0
  }

  strike(e: CombatEvent, wound = 0) {
    // The wound ring wraps on rapid fire. Never move an old arc onto a new hit.
    if (this.wound === wound) this.current = 0
    if (e.element !== 'electric') return false
    if (e.powerId === 'lightning') {
      this.scar = 1
      this.current = 0
    }
    const time = discharge(e)
    if (time) {
      this.current = time
      this.wound = wound
    }
    return time > 0
  }

  /** The negative half of the shock channel carries a wound slot and its intensity. */
  signal(shock: number) {
    return this.current > 0 ? -(this.wound + Math.min(0.98, this.current * 5.2)) : shock
  }

  step(dt: number) {
    this.current = Math.max(0, this.current - dt)
    this.scar = Math.max(0, this.scar - dt * 0.68)
  }
}
