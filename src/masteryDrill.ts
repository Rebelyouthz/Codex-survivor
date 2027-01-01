import { CombatSim, type CombatOptions, type WeaponId } from './combat.ts'
import { discoveryRank, openingRank } from './etching.ts'
import { weaponBonuses } from './equipment.ts'
import { schools, type Disciplines } from './discipline.ts'
import { swordChainLength } from './swordChain.ts'

export type Specimen = 'stock' | 'techniques' | 'pair'
export type Trigger = 'burst' | 'special' | 'cycle'
export const endTick = 168
export const firingTicks = 45
// The same three seconds after the last strike on each timing comparison.
const settling = 180

// Change the weapon alone. A sandbox fighter has much higher base damage
// than a fresh survivor, which would make an upgrade look like a downgrade.
export function stripWeapon(kit: CombatOptions, id: WeaponId): CombatOptions | undefined {
  const clean = weaponBonuses([])
  const worn = kit.bonuses?.[id]
  const ammo = kit.weaponAmmo?.[id] ?? kit.ammo
  if (!(worn && (worn.specialist || worn.damage !== clean.damage || worn.speed !== clean.speed ||
      worn.precision !== clean.precision || worn.magazine)) && (!ammo || ammo === 'standard') &&
      !kit.stones?.[id] && !kit.patterns?.[id] && !kit.weaponElements?.[id] &&
      !(id === 'katana' && kit.bladeElement) && !(id === 'shotgun' && kit.shotChoke)) return
  return { ...kit, bonuses: { [id]: clean }, weaponAmmo: undefined, ammo: 'standard', patterns: undefined,
    stones: undefined, weaponElements: undefined, shotChoke: undefined, bladeElement: undefined }
}

/** Compare at the same rank even when the bench removes a fitted weapon.
 * A learned echo may require a higher demonstration rank than the opening. */
export function drillPlan(id: WeaponId, book: Disciplines, far: boolean, kit?: CombatOptions) {
  const learned = book.weapons[id]?.learned ?? []
  const modes: Specimen[] = ['stock']
  if (learned.length) modes.push('techniques')
  if (learned.includes('link')) modes.push('pair')
  const card = kit?.discoveries?.find(c => c.id === id)
  const start = card ? openingRank(id, discoveryRank(card.rarity), card.level ?? 1, kit?.skills ?? []) : 1
  const rank = Math.max(start, learned.includes('fuse') ? 8 : learned.includes('evolve') ? 3 : 1)
  const metres = id === 'katana' ? (far ? 2.45 : 1.55) : (far ? 6.6 : 2.7)
  return { modes, rank, start, metres, partner: schools[id].partner }
}

export class MasteryDrill {
  readonly sim: CombatSim
  readonly mode: Specimen
  readonly rank: number
  readonly start: number
  readonly rate: number
  readonly stock: number
  readonly reload: number
  private readonly triggerCount: number
  readonly chainLength: number
  bladeStep = 0
  private finishingAt = 0
  private dryAt = 0
  private reloadingAt = 0
  filledAt = 0
  firstShot = 0
  lastShot = 0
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

  constructor(id: WeaponId, book: Disciplines, far: boolean, mode: Specimen, trigger: Trigger,
    kit?: CombatOptions, opening = false) {
    const plan = drillPlan(id, book, far, kit)
    this.start = plan.start
    this.rank = opening ? plan.start : plan.rank
    this.metres = plan.metres
    this.mode = plan.modes.includes(mode) ? mode : 'stock'
    this.trigger = trigger
    const { sim, targets, rate, reload } = CombatSim.masteryLane(id, this.mode === 'stock' ? undefined : book,
      this.rank, this.mode === 'pair', this.metres, kit)
    this.sim = sim
    this.rate = rate()
    this.stock = sim.player.reserve
    this.reload = reload()
    this.chainLength = id === 'katana' ? swordChainLength(kit?.skills ?? []) : 0
    // Repeat the starter combo to show the return from the launcher. Longer
    // forms play once, ending on the last learned cut rather than a fixed six.
    this.triggerCount = this.chainLength === 3 ? 6 : this.chainLength ||
      Math.ceil(sim.player.maxMagazine / (sim.dualSMG ? 2 : 1))
    this.targets = targets
    this.posts = targets.map(({ x, y, id, health }) =>
      ({ x, y, id, hp: health, last: -100, force: 0, count: 0, damage: 0 }))
  }
  get done() { return this.sim.tick >= (this.trigger === 'cycle' ? this.finishingAt || 1800 : endTick) }
  get progress() {
    if (this.trigger !== 'cycle') return this.sim.tick / endTick
    if (this.done) return 1
    if (!this.dryAt) return .8 * this.volleys / this.triggerCount
    return .8 + .2 * Math.min(1, (this.sim.tick - this.dryAt) / settling)
  }

  private advanceOne() {
    const { sim, input } = this
    input.attack = this.trigger === 'cycle' ? !this.dryAt :
      this.trigger === 'burst' && (this.chainLength ? this.volleys === 0 : sim.tick < firingTicks)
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
      if (event.type === 'attack' || event.type === 'special') {
        if (this.chainLength && event.bladeStep) this.bladeStep = event.bladeStep
        this.volleys++
        this.firstShot ||= sim.tick
        this.lastShot = sim.tick
      }
      if (event.type === 'hit') this.hits++
      else sim.events[write++] = event
    }
    sim.events.length = write
    if (this.trigger === 'cycle') {
      // The glass lens can need cooling before the magazine is empty.
      // Let the real controller refill once, but never start a second volley.
      const blade = sim.currentWeapon === 'katana'
      if (!this.dryAt && (blade ? this.volleys >= this.triggerCount : !sim.player.magazine || sim.player.reloadTimer))
        this.dryAt = sim.tick
      if (sim.player.reloadTimer) this.reloadingAt ||= sim.tick
      if (this.reloadingAt && !sim.player.reloadTimer) this.filledAt ||= sim.tick
      if (!this.finishingAt && this.dryAt && (blade || this.filledAt))
        this.finishingAt = Math.max(sim.tick + 1, this.dryAt + settling)
    }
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
