import type { Player } from './combat.ts'

/** After training and fitting a weapon, Liv carries the hearth's embers until
 * Stonehenge is cleared. Only real wounds refresh the window. Three staggered
 * hits can be softened before the next one has to land at full strength. */
export const WARD_SECONDS = 3
export const WARD_HITS = 3
export const HAND_HEAL = 15
export const LANDMARK_HEAL = 30
export const WARD_REDUCTION = .30
export const DUEL_STOCK = .75

export const REPLY_SECONDS = 1.5
export const REPLY_SHARE = 0.2

/** Liv can answer one real wound at low health, even before training.
 * Store only the unshielded HP lost after all reductions and damage floors. */
export class HitBack {
  private hurtAt = 0
  private recoverable = 0
  private restored = 0
  private showUntil = 0

  record(player: Player, before: number, tick: number) {
    this.hurtAt = tick
    this.recoverable = player.health > 0 && player.health <= player.maxHealth / 2
      ? Math.max(0, before - player.health) * REPLY_SHARE : 0
  }

  private pending(tick: number) {
    return this.recoverable > 0 && tick > this.hurtAt && tick - this.hurtAt <= REPLY_SECONDS * 60
  }

  /** Don't flash a new prompt if a shot is already connecting. */
  prompt(tick: number) {
    return tick - this.hurtAt >= 8 && this.pending(tick)
  }

  answer(player: Player, tick: number) {
    if (!this.pending(tick)) return
    this.mend(player, this.recoverable, tick)
    this.recoverable = 0
  }

  recovery(tick: number) {
    return tick < this.showUntil ? this.restored : 0
  }

  protected mend(player: Player, amount: number, tick: number) {
    if (player.health <= 0 || player.health >= player.maxHealth) return
    const before = Math.ceil(player.health)
    player.health = Math.min(player.maxHealth, player.health + amount)
    const gained = Math.ceil(player.health) - before
    if (!gained) return
    this.restored = gained
    this.showUntil = tick + 72
  }
}

export class HearthWard extends HitBack {
  private remaining = 0
  private until = 0
  private lastRank = 1

  charges(tick: number) {
    return tick < this.until ? this.remaining : 0
  }

  /** Shields, evasion and blocks resolve first. An absorbed hit cannot
   * spend a charge, prime the ward, or extend it for the next blow. */
  wound(damage: number, tick: number, duel: boolean) {
    if (damage <= 0) return damage
    const charges = this.charges(tick)
    this.remaining = charges ? charges - 1 : WARD_HITS
    this.until = tick + WARD_SECONDS * 60
    return charges ? damage * (duel ? .5 : .25) : damage
  }

  hand(player: Player, rank: number, tick: number) {
    if (rank <= this.lastRank) return
    this.lastRank = rank
    this.mend(player, HAND_HEAL, tick)
  }

  landmark(player: Player, tick: number) {
    this.mend(player, LANDMARK_HEAL, tick)
  }
}
