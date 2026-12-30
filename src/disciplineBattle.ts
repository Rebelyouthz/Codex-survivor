import type { Enemy, WeaponId, SurvivorPowerId } from './combat.ts'
import { schools, schoolIds, practiceLimit, type Disciplines, type Technique, type Practice, type SealBook } from './discipline.ts'

// Resolve node names once at departure. The combat hot path only reads flags.
// Time gates are per weapon, including when a projectile lands after a switch.
export type Abilities = Partial<Record<Technique | 'link' | 'evolve' | 'fuse', true>>
export class WeaponStudy {
  readonly skills: Partial<Record<WeaponId, Abilities>> = {}
  readonly partners: Partial<Record<SurvivorPowerId, WeaponId>> = {}
  readonly practice: Practice = {}
  readonly seals: SealBook = {}
  readonly caps: WeaponId[] = []
  readonly echoAt: Practice = {}
  private readonly assists = { guard: {}, spark: {}, dodge: {}, push: {} } as const
  ready(kind: keyof WeaponStudy['assists'], id: WeaponId, tick: number, period: number) {
    const due: Practice = this.assists[kind]
    if ((due[id] ?? 0) > tick) return false
    due[id] = tick + period
    return true
  }
  private readonly practiceAt: Practice = {}
  private readonly mendAt: Practice = {}

  constructor(book: Disciplines) {
    for (const id of schoolIds) {
      const row = book.weapons[id]
      if (!row?.learned.length) continue
      const flags: Abilities = {}
      for (const mark of row.learned) {
        if (mark === 'evolve' || mark === 'link' || mark === 'fuse') flags[mark] = true
        else flags[schools[id][mark]] = true
      }
      this.skills[id] = flags
      if (flags.link) this.partners[schools[id].partner] = id
      if (flags.fuse) this.caps.push(id)
    }
  }

  contact(id: WeaponId, tick: number) {
    if ((this.practice[id] ?? 0) >= practiceLimit || (this.practiceAt[id] ?? 0) > tick) return
    this.practice[id] = (this.practice[id] ?? 0) + 1
    this.practiceAt[id] = tick + 30
  }

  canMend(id: WeaponId, tick: number) {
    if ((this.mendAt[id] ?? 0) > tick) return false
    this.mendAt[id] = tick + 300
    return true
  }

  // The vault has a local clock. Returning from it must not reset a
  // cooldown or give free practice by crossing its threshold.
  transfer(to: WeaponStudy, fromTick: number, toTick: number) {
    Object.assign(to.practice, this.practice)
    Object.assign(to.seals, this.seals)
    const carry = (from: Practice, into: Practice) => {
      for (const id of schoolIds) if (from[id] !== undefined) into[id] = toTick + Math.max(0, from[id]! - fromTick)
    }
    carry(this.practiceAt, to.practiceAt)
    carry(this.echoAt, to.echoAt)
    for (const kind of ['guard','spark','dodge','push'] as const) carry(this.assists[kind], to.assists[kind])
    carry(this.mendAt, to.mendAt)
  }
}

export function targetBonus(
  skill: Abilities, enemy: Enemy, px: number, py: number, moving: boolean, head: boolean, linked: boolean,
) {
  let gain = linked ? .06 : 0
  if (skill.steps && moving) gain += .07
  if (skill.brace && !moving) gain += .09
  if (skill.head && head) gain += .15
  if (skill.fresh && enemy.health >= .75 * enemy.maxHealth) gain += .1
  if (skill.mercy && enemy.health <= .35 * enemy.maxHealth) gain += .14
  if (skill.heavy && (enemy.kind === 'brute' || enemy.kind === 'boss' || enemy.temper)) gain += .1
  if (skill.close || skill.far) {
    const d2 = (enemy.x - px) ** 2 + (enemy.y - py) ** 2
    if (skill.close && d2 <= 16) gain += .1
    if (skill.far && d2 >= 36) gain += .12
  }
  return 1 + gain
}
