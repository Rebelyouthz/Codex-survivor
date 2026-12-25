import type { Enemy } from './combat.ts'
import { bodyKey, lineDistance } from './forms.ts'

export type SkyId = 'lodestar' | 'sandclock' | 'sunbee'
export const skyDamage = (id: SkyId, n: number) =>
  id === 'lodestar' ? 33 + 7 * n : id === 'sunbee' ? 12 + 4 * n : 8 + 2 * n
export const skyWait = (id: SkyId, n: number) =>
  Math.round(id === 'lodestar' ? 210 - 15 * n : id === 'sunbee' ? 139 - 9 * n : 175 - 10 * n)
export const orbitRadius = (n: number, sig: number, tune: boolean) => 1.4 + 0.16 * n + 0.38 * sig + (tune ? 0.35 : 0)
export const grains = (n: number, sig: number) => 5 + Math.floor(n) + sig * 2
export const beeTime = (tech: number) => 120 + tech * 42
export const beeRange = (sig: number, tune: boolean) => 10 + sig * 2 + (tune ? 2 : 0)
export const grainReach = (tech: number, tune: boolean) => 6 + tech * 1.25 + (tune ? 1 : 0)
type Point = { x: number; y: number }
type Strike = (id: SkyId, e: Enemy, amount: number, x: number, y: number, force: number) => void
type Pulse = (id: SkyId, x: number, y: number, r: number, cast: boolean) => void
const live = (e: Enemy | undefined, key: number) => !!e?.active && bodyKey(e) === key
const point = () => ({ x: 0, y: 0 })
const grain = () => ({ ...point(), dx: 0, dy: 0, seen: new Set<number>() })
const heavy = (e: Enemy) => e.kind === 'brute' || e.kind === 'boss' || e.temper === 'stone'
const dist2 = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2

/** All movement and contact share one fixed clock, including when a frame is skipped. */
export class Sky {
  readonly fall = {
    age: -1,
    x: 0,
    y: 0,
    dx: 0,
    dy: 0,
    r: 0,
    damage: 0,
    force: 0,
    core: 0,
    pendulum: false,
    eclipse: false,
    slow: false,
  }
  readonly cloud = {
    age: -1,
    x: 0,
    y: 0,
    count: 0,
    damage: 0,
    reach: 0,
    width: 0,
    pause: 0,
    hits: new Map<number, number>(),
    grains: Array.from({ length: 16 }, grain),
  }
  readonly bee = {
    age: -1,
    x: 0,
    y: 0,
    from: point(),
    key: -1,
    target: undefined as Enemy | undefined,
    damage: 0,
    twin: false,
    duration: 0,
  }
  readonly mark = { target: undefined as Enemy | undefined, key: -1, left: 0, strength: 0 }
  merged = false
  private readonly strike: Strike
  private readonly pulse: Pulse
  constructor(strike: Strike, pulse: Pulse) {
    this.strike = strike
    this.pulse = pulse
  }
  clear() {
    this.fall.age = this.cloud.age = this.bee.age = -1
    this.mark.left = 0
    this.bee.target = this.mark.target = undefined
    this.merged = false
  }
  merge() {
    if (this.merged) return
    this.merged = true
    this.bee.age = this.fall.age = -1
    this.bee.target = undefined
  }
  marked() {
    const m = this.mark
    return m.left > 0 && live(m.target, m.key) ? m.target : undefined
  }
  armorBonus(e: Enemy) {
    return this.mark.left && heavy(e) && this.marked() === e ? this.mark.strength : 0
  }
  // Read each body's coordinates once per cast. The scratch buffer grows only beyond the regular pool.
  private positions = new Float64Array(256 * 2)
  /** Only scored on cast. Break density ties by distance and stable body slot. */
  target(origin: Point, enemies: readonly Enemy[], reach: number, radius: number, preferArmor: boolean) {
    let best: Enemy | undefined,
      score = -1,
      near = Infinity
    let end = 0
    if (radius > 0) {
      if (this.positions.length < enemies.length * 2) this.positions = new Float64Array(enemies.length * 2)
      for (const e of enemies) {
        if (!e.active) continue
        this.positions[end++] = e.x
        this.positions[end++] = e.y
      }
    }
    const coords = this.positions,
      r2 = radius * radius
    for (const e of enemies) {
      if (!e.active) continue
      const d = dist2(origin, e)
      if (d > reach * reach) continue
      let value = preferArmor && heavy(e) ? 2 : 0
      const x = e.x,
        y = e.y
      for (let i = 0; i < end; i += 2) {
        const dx = x - coords[i],
          dy = y - coords[i + 1]
        value += Number(dx * dx + dy * dy <= r2)
      }
      if (value > score || (value === score && (d < near || (d === near && e.id < best!.id)))) {
        best = e
        near = d
        score = value
      }
    }
    return best
  }
  castBee(p: Point, e: Enemy, damage: number, twin: boolean, duration: number, extra: boolean) {
    const b = this.bee
    b.from.x = b.x = p.x
    b.from.y = b.y = p.y
    b.age = 0
    b.target = e
    b.key = bodyKey(e)
    b.damage = damage
    b.twin = twin
    b.duration = duration
    this.nextStrength = (twin ? 0.15 : 0.1) + (extra ? 0.05 : 0)
    this.pulse('sunbee', p.x, p.y, 0.3, true)
  }
  private nextStrength = 0
  castFall(
    p: Point,
    e: Enemy,
    damage: number,
    r: number,
    pendulum: boolean,
    force: number,
    core: number,
    slow: boolean,
  ) {
    const f = this.fall,
      d = Math.sqrt(dist2(e, p)) || 1
    f.age = 0
    f.x = e.x
    f.y = e.y
    f.dx = (e.y - p.y) / d
    f.dy = (p.x - e.x) / d
    if (!f.dx && !f.dy) f.dx = 1
    f.r = r
    f.damage = damage
    f.pendulum = pendulum && !this.merged
    f.force = force
    f.eclipse = this.merged
    f.core = core
    f.slow = slow
    if (this.merged) {
      this.mark.target = e
      this.mark.key = bodyKey(e)
      this.mark.strength = 0
      this.mark.left = 25
    }
    this.pulse('lodestar', e.x, e.y, r, true)
  }
  castSand(p: Point, target: Point, damage: number, count: number, reach: number, pause: boolean, width: number) {
    const c = this.cloud
    c.hits.clear()
    c.age = 0
    c.x = p.x
    c.y = p.y
    c.count = Math.min(c.grains.length, count)
    c.reach = reach
    c.damage = damage
    c.pause = pause ? 18 : 0
    c.width = width
    const aim = Math.atan2(target.y - p.y, target.x - p.x)
    for (let i = 0; i < c.count; i++) {
      const g = c.grains[i],
        a = aim + (i * 2 * Math.PI) / c.count
      g.x = p.x
      g.y = p.y
      g.dx = Math.cos(a)
      g.dy = Math.sin(a)
      g.seen.clear()
    }
    this.pulse('sandclock', p.x, p.y, reach, true)
  }
  step(enemies: readonly Enemy[]) {
    if (this.mark.left > 0) this.mark.left--
    const b = this.bee,
      e = b.target
    if (b.age >= 0) {
      if (!e || !live(e, b.key)) b.age = -1
      else {
        const t = ++b.age / 18,
          ax = e.x - b.from.x,
          ay = e.y - b.from.y,
          bow = Math.sin(Math.PI * t) * 0.21
        b.x = b.from.x + t * ax - bow * ay
        b.y = b.from.y + t * ay + bow * ax
        if (b.age >= 18) {
          b.age = -1
          this.strike('sunbee', e, b.damage, ax, ay, 0)
          if (live(e, b.key)) {
            this.mark.target = e
            this.mark.left = b.duration
            this.mark.strength = this.nextStrength
            this.mark.key = b.key
          }
          this.pulse('sunbee', b.x, b.y, 0.48, false)
        }
      }
    }
    const f = this.fall
    if (f.age >= 0) {
      const age = ++f.age
      if (f.eclipse && age <= 24) {
        const lock = this.marked()
        if (lock) {
          f.x = lock.x
          f.y = lock.y
        }
      }
      if (age === 24 || (age === 48 && f.pendulum)) {
        const back = age === 48
        this.pulse('lodestar', f.x, f.y, f.r, false)
        for (let i = enemies.length - 1; i >= 0; i--) {
          const victim = enemies[i]
          if (!victim?.active) continue
          const d2 = dist2(victim, f)
          if (d2 > f.r * f.r) continue
          const scale = f.eclipse ? (d2 <= f.core * f.core ? 1 : 0.35) : f.pendulum ? (back ? 0.4 : 0.75) : 1
          if (f.slow) victim.chill = Math.max(victim.chill || 0, 0.6)
          this.strike('lodestar', victim, f.damage * scale, victim.x - f.x, victim.y - f.y, back ? 0 : f.force)
        }
        if (!f.pendulum || back) f.age = -1
      }
    }
    const c = this.cloud
    if (c.age < 0) return
    const age = ++c.age
    if (age > 36 && age <= 36 + c.pause) return
    const back = age > 36,
      turn = age === 37 + c.pause
    if (turn) {
      c.hits.clear()
      this.pulse('sandclock', c.x, c.y, c.reach, false)
    }
    const r = (c.reach * (back ? 72 + c.pause - age : age)) / 36
    for (let k = 0; k < c.count; k++) {
      const g = c.grains[k],
        ax = g.x,
        ay = g.y
      if (turn) g.seen.clear()
      g.x = c.x + r * g.dx
      g.y = c.y + r * g.dy
      for (let i = enemies.length - 1; i >= 0; i--) {
        const victim = enemies[i]
        if (!victim?.active) continue
        const gap = c.width + victim.radius
        if (
          Math.abs(victim.x - g.x) > gap + 0.35 ||
          Math.abs(victim.y - g.y) > gap + 0.35 ||
          g.seen.has(bodyKey(victim))
        )
          continue
        if (lineDistance(victim.x, victim.y, ax, ay, g.x, g.y) > gap) continue
        const key = bodyKey(victim),
          seen = c.hits.get(key) ?? 0
        if (seen >= 2) continue
        c.hits.set(key, seen + 1)
        g.seen.add(key)
        this.strike('sandclock', victim, c.damage, g.x - ax, g.y - ay, 0)
      }
    }
    if (age >= 72 + c.pause) c.age = -1
  }
}
