import { CHEST_COINS } from './champions.ts'
import type { Enemy } from './combat.ts'
import { bankedOnLoss, carries, GOODS, LOOT_CHANCE, POCKET, type Good } from './goods.ts'

type Carrier = Pick<Enemy, 'kind' | 'swarm' | 'breed' | 'guise' | 'hunter' | 'temper' | 'practiceDummy'>
type Drop = { kind: Good; amount: number; extra?: boolean }

// Credit in thousandths. At current odds eight ordinary foes, or 28 from
// a swarm, cover an early pair of scrap. One survives the usual lost half.
const UNIT = 1000
const PAIR = 2
const FIRST_PAIR = Math.round(UNIT * 8 * LOOT_CHANCE.single * (1 - POCKET) * PAIR)
// Once the player has had a bankable drop, allow at most a 10% advance
// on a pair. Always charge its full price against subsequent kills.
const NEXT_PAIR = .9 * UNIT * PAIR

/** One ledger per expedition. It measures scrap offered on real kills,
 * independently of time, collecting loot or the persistent profile. */
export class FieldYield {
  private scrap = 0
  private opening = true

  pocket(foe: Carrier, roll: number, pockets: () => number, balance: boolean): Drop | undefined {
    const chance = foe.swarm ? LOOT_CHANCE.swarm : LOOT_CHANCE.single
    const natural = roll < chance
    const brute = foe.kind === 'brute'
    const bundle = brute ? 5 : PAIR
    const ordinary = balance && foe.kind !== 'boss' && !foe.hunter && !foe.temper && !foe.practiceDummy &&
      foe.breed !== 'king' && foe.breed !== 'cantor'
    if (ordinary) this.scrap += Math.round(UNIT * chance * (1 - POCKET) * bundle)

    // Preserve the exact pocket draws, especially gold ore and essence.
    if (natural && pockets() < POCKET) {
      const kind = carries(foe.breed ?? foe.guise, foe.kind, foe.hunter)
      const amount = brute ? 3 : 1
      if (ordinary && this.opening && bankedOnLoss(kind, amount)) this.opening = false
      return { kind, amount }
    }
    if (!ordinary) return natural ? { kind: 'scrap', amount: bundle } : undefined
    if (!natural && this.scrap < (this.opening ? FIRST_PAIR : NEXT_PAIR)) return

    // A streak of lucky rolls makes subsequent loose scrap piles smaller
    // before they appear. Every existing hit still drops something.
    let amount = natural ? bundle : PAIR
    if (natural && !this.opening)
      amount = Math.max(Math.ceil(bundle / 2), Math.min(bundle, Math.ceil(this.scrap / UNIT)))
    this.opening = false
    this.scrap -= UNIT * amount
    return { kind: 'scrap', amount, extra: !natural }
  }
}

/** A field cache already includes scrap. If the second sack also rolled
 * scrap, pick the least gathered basic material, breaking ties on the
 * residual of the same roll. Keep the chance and amount of essence. */
export function cacheStock(roll: number, grade: number, stock: Readonly<Record<Good, number>>, route: boolean): Drop {
  const slot = roll * 5
  let kind = GOODS[Math.floor(slot)]!
  if (route && kind === 'scrap') {
    const least = Math.min(stock.wood, stock.stone, stock.ore)
    const choices = (['wood', 'stone', 'ore'] as const).filter(g => stock[g] === least)
    kind = choices[Math.floor((slot % 1) * choices.length)]!
  }
  // Round the smallest building sack from three to four so two survive
  // a defeat. Both amounts still fit in two pickups.
  const paired = route && grade === 0 && kind !== 'essence'
  return { kind, amount: 3 + 2 * grade + Number(paired) }
}

export function chestCoins(grade: number, roll: number, route: boolean) {
  const narrow = route && grade < 2
  return Math.round(CHEST_COINS[grade]! * (narrow ? .94 + .12 * roll : .85 + .3 * roll))
}
