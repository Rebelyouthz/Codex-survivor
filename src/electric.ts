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
  return !e.lingering && e.element === 'electric' && !e.powerId && e.source === e.weapon && guns.has(e.weapon)
}

export function roundStatus(e: Enemy) {
  return e.statusElement === 'electric' && !e.statusPower && !!e.statusWeapon && guns.has(e.statusWeapon)
}

/** The local discharge scales with the weapon, not the number of pellets. */
export function discharge(e: CombatEvent) {
  if (!electricRound(e)) return 0
  if (e.weapon === 'arcfork') return e.primed ? .32 : .28
  const heavy = e.weapon === 'shotgun' || e.weapon === 'blunderbuss' || e.weapon === 'saltshot' ||
    e.weapon === 'keelbolt' || e.weapon === 'harpoon' || e.weapon === 'rocket'
  const quick = e.weapon === 'smg' || e.weapon === 'nailer'
  return (heavy ? 0.26 : quick ? 0.13 : e.weapon === 'rifle' ? 0.22 : 0.18) * (e.primed ? 1.18 : 1)
}

/** Separate timers let a bullet land while a previous bolt's scorch is cooling. */
export class Conduction {
  current = 0
  scar = 0
  wound = 0
  private coil = 0

  clear() {
    this.current = this.scar = this.wound = this.coil = 0
  }

  strike(e: CombatEvent, wound = 0) {
    // A delayed burn or bleed owns no new contact. Preserve an earlier
    // discharge even when the status event carries the same weapon.
    if (e.lingering) return false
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
      this.coil = e.weapon === 'arcfork' ? time : 0
      this.wound = wound
    }
    return time > 0
  }

  // The negative half carries the four local wound slots. Add four for
  // Storm Tines so its two coils use the same material and palette cell.
  signal(shock: number) {
    if (this.current <= 0) return shock
    let strength = Math.min(.98, this.current * 5.2)
    if (!this.coil) return -(this.wound + strength)
    // Two peaks in one envelope. Resolve from remaining time so a hitch
    // cannot queue a second hit, spark emitter, or whole-body flash.
    const gap = Math.min(1, Math.abs(this.current / this.coil - .68) * 4.5)
    strength *= .16 + .84 * gap * gap * (3 - 2*gap)
    return -(4 + this.wound + strength)
  }

  step(dt: number) {
    this.current = Math.max(0, this.current - dt)
    this.scar = Math.max(0, this.scar - dt * 0.68)
  }
}
