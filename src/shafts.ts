import type { AmmoId, CombatOptions, Enemy, HitZone, Projectile } from './combat.ts'

import { batHeight } from './shrike.ts'
import { isArchery } from './fieldWeapons.ts'
const CAP = 24
const height: Record<HitZone, number> = { leg: .4, arm: 1.14, core: 1.04, head: 1.51 }

class Pin {
  until = 0
  nextCheck = 0
  x = 0
  y = 0
  z = 0
  localX = 0
  localY = 0
  angle = 0
  born = 0
  generation = 0
  target?: Enemy
  weapon: 'longbow' | 'crossbow' = 'longbow'
  ammo: AmmoId = 'standard'
}

/** A terminal arrow is visual only. It cannot hit twice or occupy a projectile slot. */
export class Shafts {
  readonly pins: Pin[] = []
  private head = 0
  clear() {
    this.pins.length = this.head = 0
  }
  land(p: Projectile, ammo: AmmoId, tick: number, x: number, y: number, target?: Enemy, zone: HitZone = 'core') {
    if (!isArchery(p.weapon) || target && (p.hitsRemaining > 1 || !target.active || target.gilded)) return
    const a = this.pins[this.head] ??= new Pin()
    this.head = (this.head + 1) % CAP
    a.target = target
    a.born = tick
    a.until = tick + (target ? 310 : 385)
    a.nextCheck = tick
    a.weapon = p.weapon === 'longbow' ? 'longbow' : 'crossbow'
    a.ammo = ammo
    a.angle = Math.atan2(p.vx, p.vy)
    a.generation = target?.generation ?? 0
    const depth = target ? Math.min(.38, target.radius * .92) : .12
    a.x = x + Math.sin(a.angle) * depth
    a.y = y + Math.cos(a.angle) * depth
    a.localX = a.x - (target?.x ?? 0)
    a.localY = a.y - (target?.y ?? 0)
    // Pins store an offset above the combat root, which moves independently
    // of the Sable Devil's hover height when a damaged wing brings it down.
    if (target && (target.breed ?? target.guise) === 'mothman') {
      a.z = batHeight(target) - target.z
      return
    }
    a.z = target ? height[zone] * (target.bug || target.denizen === 'scarab' ? .26 :
      target.kind === 'wing' ? .48 : target.kind === 'boss' ? 1.58 : Math.min(1.3, target.radius / .4))
      : Math.max(.22, Math.min(.96,p.z))
  }
  step(tick: number, trace?: CombatOptions['traceScenery']) {
    for (const a of this.pins) {
      if (tick >= a.until) continue
      const e = a.target
      if (e) {
        if (!e.active || a.generation !== e.generation) {
          a.until = 0
          continue
        }
        a.x = e.x + a.localX
        a.y = e.y + a.localY
        if ((e.breed ?? e.guise) === 'mothman') a.z = batHeight(e) - e.z
      } else if (trace && tick >= a.nextCheck) {
        // Zero power is the same read-only contact query used for line of sight.
        a.nextCheck = tick + 15
        const u = Math.sin(a.angle) * .32, v = Math.cos(a.angle) * .32
        if (trace(a.x-u,a.y-v,a.x+u,a.y+v,0) === undefined) a.until = 0
      }
    }
  }
}
