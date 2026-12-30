import { Companion, type Pack } from './companion.ts'
import type { ElementId } from './combat.ts'
import { FEATS, playFeat, quietFeat, aimCall, type FeatTools, type FeatId } from './feats.ts'
import { PETS, petMight, type PetBuild } from './pets.ts'

// The gate uses x/z for the floor. All shared companion rules use x/y.
type Point = { x: number; z: number }
export type GateTarget = {
  hp: number
  max: number
  actor: { role: string; root: { position: Point } }
}
type Mark = ReturnType<Pack['foes']>[number] & { maxHealth: number; spent: number }
type Cue = Parameters<Pack['tell']>[0]
type Effects = {
  hit(index: number, damage: number, element: ElementId, angle: number): void
  stop(index: number, seconds: number): void
  flash(x: number, y: number, h: number, toX: number, toY: number): void
  tell(cue: Cue, dx: number, dy: number): void
  sign(id: FeatId, x: number, y: number, radius: number, beat: number): void
}
const tick = 1 / 60
export class SunPack implements Pack, FeatTools {
  readonly pet: Companion
  readonly call = quietFeat()
  readonly skill
  readonly player = this
  readonly random = Math.random
  x = 0
  y = 0
  vx = 0
  vy = 0
  aimX = 0
  aimY = -1
  calm = true
  charge = 0.35
  private held = false
  private queued = false
  private casting = false
  private debt = 0
  private elapsed = 0
  private time = 0
  private readonly pool: Mark[] = []
  private readonly live: Mark[] = []
  private readonly effects: Effects
  private readonly targets: GateTarget[]
  constructor(build: PetBuild, targets: GateTarget[], effects: Effects) {
    this.targets = targets
    this.effects = effects
    this.pet = new Companion(build)
    this.skill = PETS[build.species].call
  }
  // Start with a fresh movement state in each room. Guard and call timers belong
  // to the entire expedition and only advance during live combat.
  enter(pos: Point, restart = false) {
    if (restart) {
      this.charge = 0.35
      this.elapsed = 0
      this.pet.guardReady = this.pet.strikes = 0
    }
    const p = this.pet
    this.call.id = ''
    this.held = this.queued = false
    this.debt = 0
    this.calm = true
    this.x = pos.x
    this.y = pos.z
    this.aimX = 0
    this.aimY = -1
    this.vx = this.vy = 0
    p.arrive(pos.x - 0.95, pos.z + 0.64, Math.PI)
    this.live.length = 0
    for (const mark of this.pool) mark.spent = 0
  }
  guard() {
    return !this.calm && this.pet.guard(this, this.elapsed, -this.aimX, -this.aimY)
  }
  foes() {
    return this.live
  }
  private refresh() {
    this.live.length = 0
    for (let i = 0; i < this.targets.length; i++) {
      const target = this.targets[i]
      const mark = (this.pool[i] ??= {
        id: i,
        x: 0,
        y: 0,
        z: 0,
        kind: '',
        active: false,
        health: 0,
        maxHealth: 0,
        radius: 0,
        chill: 0,
        spent: 0,
      })
      mark.active = target.hp > 0
      if (!mark.active) continue
      mark.x = target.actor.root.position.x
      mark.y = target.actor.root.position.z
      mark.kind = target.actor.role === 'king' ? 'boss' : target.actor.role
      mark.radius = mark.kind === 'boss' ? 0.96 : 0.44
      mark.maxHealth = target.max
      mark.health = target.hp
      this.live.push(mark)
    }
    this.calm = this.live.length === 0
  }
  step(dt: number, pos: Point, yaw: number, pressed: boolean) {
    this.vx = (pos.x - this.x) / dt
    this.vy = (pos.z - this.y) / dt
    this.x = pos.x
    this.y = pos.z
    this.aimX = Math.sin(yaw)
    this.aimY = Math.cos(yaw)
    this.refresh()
    if (pressed && !this.held && !this.calm && this.charge >= 1 && !this.call.id) this.queued = true
    this.held = pressed
    this.debt += dt
    while (this.debt + 1e-10 >= tick) {
      this.debt -= tick
      this.time += tick
      this.pet.step(this, this.time)
      if (!this.calm) {
        this.elapsed += tick
        if (this.queued) {
          this.charge = 0
          const c = this.call
          c.id = this.skill
          c.t = 0
          c.x = this.x
          c.y = this.y
          c.mark = -1
          c.area = 1 + 0.03 * this.pet.build.grade
          c.might = Math.sqrt(petMight(this.pet.build)) * 0.54
          for (const mark of this.live) mark.spent = 0
          aimCall(c, this.pet.build.form, this.aimX, this.aimY)
          this.pet.call(this)
        }
        if (!this.call.id) this.charge = Math.min(1, this.charge + (tick * this.pet.haste) / FEATS[this.skill].recharge)
        else {
          this.casting = true
          playFeat(this.call, this)
          this.casting = false
        }
      } else this.call.id = ''
      this.queued = false
    }
  }
  kill() {
    if (!this.call.id) this.charge = Math.min(1, this.charge + 0.045 * this.pet.haste)
  }
  hit(target: { id: number }, damage: number, element: ElementId, dx: number, dy: number) {
    const mark = this.pool[target.id]
    const foe = this.targets[target.id]
    if (!mark?.active || !foe?.hp) return
    // A long multi-hit call must not skip the keeper's counter phases.
    const boss = mark.kind === 'boss'
    let amount = (damage * 0.72) / (1 + damage / 85)
    if (this.casting) {
      amount = Math.min(amount, mark.maxHealth * (boss ? 0.16 : 0.86) - mark.spent)
      mark.spent += amount
    } else if (boss) amount = Math.min(amount, 32)
    if (amount <= 0) return
    this.effects.hit(target.id, amount, element, Math.atan2(dx, dy))
    mark.health = foe.hp
    mark.active = foe.hp > 0
  }
  tell(cue: Cue, dx: number, dy: number) {
    this.effects.tell(cue, dx, dy)
  }
  chill(foe: { id: number }) {
    if (this.pool[foe.id].kind !== 'boss') this.effects.stop(foe.id, 0.38)
  }
  arc(x: number, y: number, damage: number, jumps: number) {
    let fromX = this.pet.x,
      fromY = this.pet.y,
      visited = 0
    for (let j = 0; j < jumps; j++) {
      let nearest: Mark | undefined,
        distance = j === 0 ? 0.01 : 3.2 ** 2
      for (const m of this.live) {
        if (!m.active || visited & (1 << m.id)) continue
        const d = (x - m.x) ** 2 + (y - m.y) ** 2
        if (d <= distance) {
          nearest = m
          distance = d
        }
      }
      if (!nearest) break
      visited |= 1 << nearest.id
      x = nearest.x
      y = nearest.y
      this.effects.flash(fromX, fromY, j ? 1.12 : this.casting ? 6 : this.pet.z + 0.3, x, y)
      this.hit(nearest, damage, 'electric', x - fromX, y - fromY)
      fromX = x
      fromY = y
      damage *= 0.78
    }
  }
  bolt(foe: { x: number; y: number }, damage: number, jumps: number) {
    this.arc(foe.x, foe.y, damage, jumps + 1)
  }
  strike(x: number, y: number, radius: number, damage: number, element: ElementId) {
    let count = 0
    for (const m of this.live)
      if (m.active && (x - m.x) ** 2 + (y - m.y) ** 2 <= (radius + m.radius) ** 2) {
        this.hit(m, damage, element, m.x - x, m.y - y)
        count++
      }
    return count
  }
  hold(x: number, y: number, radius: number, seconds: number) {
    for (const m of this.live)
      if (m.active && m.kind !== 'boss' && (x - m.x) ** 2 + (y - m.y) ** 2 <= radius ** 2)
        this.effects.stop(m.id, seconds)
  }
  sign(id: FeatId, x: number, y: number, radius: number, beat: number) {
    this.effects.sign(id, x, y, radius, beat)
  }
  // Only relics and rites fire free projectiles. Calls use ghostAt or area impacts.
  spirit() {}
}
