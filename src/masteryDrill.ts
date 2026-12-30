import { CombatSim, type WeaponId } from './combat.ts'
import { schools, type Disciplines } from './discipline.ts'

export type Specimen = 'stock' | 'techniques' | 'pair'
export type Trigger = 'burst' | 'special'
export const endTick = 168
export const firingTicks = 45

/** Compare like ranks. All three stations use the same weapon rank and trigger
 * schedule. Nothing learns, spends or loads a profile in this sandbox. */
export function drillPlan(id: WeaponId, book: Disciplines, far: boolean) {
  const learned = book.weapons[id]?.learned ?? []
  const modes: Specimen[] = ['stock']
  if (learned.length) modes.push('techniques')
  if (learned.includes('link')) modes.push('pair')
  const rank = learned.includes('fuse') ? 8 as const : learned.includes('evolve') ? 3 as const : 1 as const
  const metres = id === 'katana' ? (far ? 2.45 : 1.55) : (far ? 6.6 : 2.7)
  return { modes, rank, metres, partner: schools[id].partner }
}

export class MasteryDrill {
  readonly sim: CombatSim
  readonly mode: Specimen
  readonly rank: 1 | 3 | 8
  readonly metres: number
  readonly trigger: Trigger
  readonly posts: {
    x: number; y: number; hp: number; id: number; last: number; force: number; count: number; damage: number
  }[]
  private readonly targets: ReturnType<typeof CombatSim.masteryLane>['targets']
  private readonly input = { aimX: 1, aimY: 0, moveX: 0, moveY: 0, attack: false, special: false }
  private remainder = 0
  volleys = 0
  hits = 0
  total = 0
  evolution = -1
  fusion = -1
  impact = 0

  constructor(id: WeaponId, book: Disciplines, far: boolean, mode: Specimen, trigger: Trigger) {
    const plan = drillPlan(id, book, far)
    this.rank = plan.rank
    this.metres = plan.metres
    this.mode = plan.modes.includes(mode) ? mode : 'stock'
    this.trigger = trigger
    const { sim, targets } = CombatSim.masteryLane(id, this.mode === 'stock' ? undefined : book,
      this.rank, this.mode === 'pair', this.metres)
    this.sim = sim
    this.targets = targets
    this.posts = targets.map(({ x, y, id, health }) =>
      ({ x, y, id, hp: health, last: -100, force: 0, count: 0, damage: 0 }))
  }
  get done() { return this.sim.tick >= endTick }

  private advanceOne() {
    const { sim, input } = this
    input.attack = this.trigger === 'burst' && sim.tick < firingTicks
    input.special = this.trigger === 'special' && !sim.tick
    sim.step(input)
    if (sim.study?.seals[sim.currentWeapon] && this.evolution < 0) this.evolution = sim.tick
    if (sim.study?.seals[sim.currentWeapon] === 2 && this.fusion < 0) this.fusion = sim.tick
    this.total = this.impact = 0
    // Each heavy post is bolted down. Let the usual damage, penetration and
    // statuses run but never let knockback move a target before the next shot.
    for (let i = 0; i < this.targets.length; i++) {
      const t = this.targets[i], post = this.posts[i]
      t.x = post.x
      t.y = post.y
      t.knockX = t.knockY = 0
      const damage = post.hp - t.health
      if (damage > post.damage + .00001) {
        post.last = sim.tick
        post.force = damage - post.damage
        post.count++
        this.impact += post.force
      }
      post.damage = damage
      this.total += damage
    }
    // Consume contact events here, before flesh sounds and wound effects reach
    // the actor renderer. The original cast, arc, casing and area effects stay.
    let write = 0
    for (const event of sim.events) {
      if (event.type === 'attack' || event.type === 'special') this.volleys++
      if (event.type === 'hit') this.hits++
      else sim.events[write++] = event
    }
    sim.events.length = write
  }
  /** Independent of display frequency. Each consumed step is 1/60 s of play. */
  advance(seconds: number, slow: boolean, consume?: (sample: MasteryDrill) => void) {
    if (this.done || !Number.isFinite(seconds)) return 0
    this.remainder += Math.min(.1, Math.max(0, seconds)) * (slow ? 24 : 60)
    const start = this.sim.tick
    while (this.remainder >= 1 - 1e-8 && !this.done) {
      this.remainder--
      this.advanceOne()
      consume?.(this)
      if (this.sim.status !== 'active') break
    }
    return (this.sim.tick - start) / 60
  }
}
